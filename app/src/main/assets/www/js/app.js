/* App Bootstrap, Global Events, and Android Native Bridge Callbacks */
(function () {
  const Store = window.WxStore;
  const UI = window.WxUI;

  function readFileAsDataUrl(file, maxDim = 900) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (!file.type.startsWith('image/') || file.type === 'image/png') {
          resolve(reader.result);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const ratio = Math.min(maxDim / img.width, maxDim / img.height, 1);
          const w = Math.round(img.width * ratio);
          const h = Math.round(img.height * ratio);
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => resolve(reader.result);
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function bindGlobalEvents() {
    // Bottom tab navigation
    document.querySelectorAll('.wx-tab-item').forEach((btn) => {
      btn.addEventListener('click', () => UI.switchTab(btn.dataset.tab));
    });

    // Backdrops
    document.getElementById('plus-dropdown-backdrop').addEventListener('click', UI.closePlusDropdown);
    document.getElementById('ctx-backdrop').addEventListener('click', UI.closeContextMenu);
    document.getElementById('image-viewer').addEventListener('click', () => {
      document.getElementById('image-viewer').classList.add('hidden');
    });

    // Web file inputs
    document.getElementById('file-input-image').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const url = await readFileAsDataUrl(f, 800);
      UI.handlePickedDataUrl(url);
    });

    document.getElementById('file-input-ocr').addEventListener('change', () => {
      UI.setLoading(false);
    });

    document.getElementById('file-input-verify').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const resEl = document.getElementById('vf-result');
        if (resEl) UI.verifyPngDataUrl(reader.result, resEl);
      };
      reader.readAsDataURL(f);
    });

    document.getElementById('file-input-json').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJson(String(reader.result));
          UI.refreshAll();
          UI.showToast('成功导入 JSON 备份');
        } catch (err) {
          UI.showToast('JSON 格式错误：' + err.message);
        }
      };
      reader.readAsText(f);
    });
  }

  // Android Native -> JS Hooks
  window.__onBackPressed = function () {
    return UI.handleBackPressed();
  };

  window.__onImagePicked = function (dataUrl) {
    UI.handlePickedDataUrl(dataUrl);
  };

  window.__onPickerCancelled = function () {
    UI.setLoading(false);
  };

  window.__onOcrResult = function (jsonStr) {
    UI.setLoading(false);
    try {
      const data = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
      if (data && data.error) {
        UI.showToast('识别提示：' + data.error, 3000);
        return;
      }
      UI.openOcrReviewModal(data);
    } catch (e) {
      UI.showToast('识别结果解析失败');
    }
  };

  window.__onVerifyResult = function (jsonStr) {
    UI.setLoading(false);
    try {
      const data = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
      const resEl = document.getElementById('vf-result');
      if (!resEl) return;
      if (data.error) {
        UI.showToast(data.error);
        return;
      }
      if (data.dataUrl) {
        UI.verifyPngDataUrl(data.dataUrl, resEl, data);
      } else {
        const hit = !!data.metaFound;
        resEl.innerHTML = `<div class="verify-report ${hit ? 'hit' : 'miss'}">
          <div style="font-size:15.5px;font-weight:600;margin-bottom:6px;">${hit ? '✅ 检测到 PNG 隐形元数据水印（伪造模拟记录）' : '⚠️ 未检测到水印标识'}</div>
          <div>${hit ? (data.metaPayload || '') : '请确认选择的是应用导出的原图 PNG'}</div>
        </div>`;
      }
    } catch (e) {
      UI.showToast('检测失败');
    }
  };

  // Boot
  document.addEventListener('DOMContentLoaded', () => {
    Store.init();
    Store.subscribe(() => UI.refreshAll());
    bindGlobalEvents();
    UI.refreshAll();
    UI.showDisclaimerGate(false);
  });
})();
