# 隐私与安全说明 (Security & Privacy)

## 1. 纯离线运行架构
- 本软件 Android 清单 (`AndroidManifest.xml`) **不申请 `INTERNET` 网络权限**。
- 所有聊天记录、联系人资料、群聊成员、公众号推送文章与设置仅保存在应用私有目录（`getFilesDir()`）及本地 WebView 存储中，卸载应用即彻底清除。
- 截图一键识别导入功能采用设备端本地 **Google ML Kit 中文文字识别模型**，图像分析全程在手机本地完成，绝不上传至任何云端服务器。

## 2. 最小权限原则
- **选择图片/头像/截图**：调用系统标准文件/相册选择器（Photo Picker / `ACTION_GET_CONTENT`），Android 13+ 下无需申请广泛存储读取权限。
- **保存截图到相册**：使用 `MediaStore` 写入 `Pictures/WeChatFakeChat/`（仅在 Android 9 及以下旧系统申请 `WRITE_EXTERNAL_STORAGE`）。
- **震动反馈**：长按消息菜单时使用轻触震动反馈 (`VIBRATE`)。

## 3. 强制水印与完整性
- **可见水印**：在渲染层强制覆盖半透明斜向水印，用户仅可在合法下限以上调整透明度（最低 10%）与辅助标识，不可关闭。
- **隐形数字水印**：应用内导出 PNG 图片时，除像素级烘焙可见水印外，同时写入：
  - RGB 最低有效位（LSB）CRC32 校验载荷：`WCFC1|FAKE_CHAT_SIMULATION|...`
  - PNG `tEXt` 元数据区块（`Software`、`Disclaimer`、`WeChatFakeChat-Watermark`）
- 任何人都可以通过应用内 **我 → 设置 → 水印检测** 对导出的 PNG 文件进行离线核验。

## 4. 问题反馈
如发现安全隐患、合规风险或知识产权争议，请在仓库提交 Issue 说明详情。
