/* Rich Presets & Foolproof One-Click Bulk Generator Templates */
window.WxPresets = (function () {
  const I = window.WxIcons;
  const uid = () => 'id_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  const randomFriends = [
    '林小北', '陈思远', '王嘉宁', '李雨桐', '张子轩', '赵明月', '周俊杰', '吴佳怡',
    '郑宇航', '孙晓雪', '马志强', '朱琳琳', '胡天宇', '郭小美', '何浩然', '罗思琪',
    '阿杰', '大壮', '小圆子', '老王', '表姐', '室友阿明', '房东阿姨', '快递小哥'
  ];

  const randomGroups = [
    '项目冲刺群', '周末露营小队', '小区业主交流群', '全家福一家人', '干饭研究所',
    '羽毛球约球群', '设计评审讨论组', '同学十年聚会群', '早起打卡小分队', '团购拼单群',
    '读书会分享群', '数码发烧友', '行业交流群', '物业通知群'
  ];

  const randomOas = [
    { name: '极客晨报', desc: '每日精选科技与数码动态', c1: '#1E3C72', c2: '#2A5298', ac: '#56CCF2' },
    { name: '城市漫游指南', desc: '周末去哪儿玩与美食探店', c1: '#0F9B8E', c2: '#287D7D', ac: '#FFE082' },
    { name: '视觉设计笔记', desc: '移动端 UI 与排版案例拆解', c1: '#6A3093', c2: '#A044FF', ac: '#FFD54F' },
    { name: '早安财经观察', desc: '轻松看懂每周消费与趋势', c1: '#B71C1C', c2: '#D32F2F', ac: '#FFCA28' },
    { name: '健康生活周刊', desc: '科学运动、饮食与睡眠建议', c1: '#2E7D32', c2: '#4CAF50', ac: '#C8E6C9' },
    { name: '影像创作室', desc: '手机摄影构图与剪辑教程', c1: '#37474F', c2: '#263238', ac: '#FFAB40' },
  ];

  const sampleSnippets = [
    '好的，收到啦 👍', '晚上一起去吃火锅吗？', '[语音] 5"', '[图片]',
    '明天上午十点开会别忘了', '文件我发你邮箱了', '哈哈哈哈笑死我了',
    '周末有空一起去爬山吗', '刚到家，先歇一会儿', '好的没问题！',
    '等我五分钟就到楼下', '这个方案我觉得挺靠谱的'
  ];

  const sampleTimes = [
    '刚刚', '14:32', '13:58', '12:40', '11:15', '09:42', '08:20',
    '昨天 22:18', '昨天 18:05', '昨天 10:33', '星期三', '星期二', '12月20日', '12月18日'
  ];

  const sampleArticles = [
    {
      title: '2026 移动端界面设计趋势盘点：更克制、更顺手的细节',
      summary: '从微质感卡片到信息层级精简，带你梳理今年最值得学习的 6 个设计实践。',
      readCount: '3.2万',
      time: '今天 08:30'
    },
    {
      title: '周末两天去哪儿？这 5 条城市徒步路线人少景美',
      summary: '收藏这份轻徒步攻略，不用远行也能呼吸新鲜空气。',
      readCount: '1.8万',
      time: '今天 10:12'
    },
    {
      title: '为什么越来越多人开始把常用群聊折叠起来？',
      summary: '减少无效红点干扰，把注意力留给真正重要的沟通。',
      readCount: '10万+',
      time: '昨天 20:00'
    },
    {
      title: '手机拍摄夜景的 4 个实用小技巧，随手出片',
      summary: '学会控制曝光与构图，普通手机也能拍出通透夜景。',
      readCount: '4.6万',
      time: '昨天 18:45'
    },
    {
      title: '冬季暖身家常菜合集：15 分钟快手出锅',
      summary: '零失败做法，打工人下班回家也能轻松搞定晚餐。',
      readCount: '6.1万',
      time: '12月22日'
    }
  ];

  function createMember(name, avatarId, idx) {
    return {
      id: uid(),
      name,
      avatar: avatarId ? I.getAvatarById(avatarId) : I.makeInitialAvatar(name, idx || 0),
    };
  }

  function createStarterMessages(otherName, isGroup, members) {
    const pick = (i) => (isGroup && members && members.length ? members[i % members.length] : null);
    return [
      { id: uid(), type: 'time', text: '昨天 19:24' },
      { id: uid(), type: 'text', sender: 'other', senderId: pick(0)?.id, senderName: pick(0)?.name || otherName, text: isGroup ? '大家这周进度都同步一下吧 😊' : '在吗？刚想跟你说个事' },
      { id: uid(), type: 'text', sender: 'me', text: isGroup ? '我这边已经整理好文档啦，一会儿发群里' : '在的，怎么啦？' },
      { id: uid(), type: 'time', text: '14:18' },
      { id: uid(), type: 'text', sender: 'other', senderId: pick(1)?.id, senderName: pick(1)?.name || otherName, text: isGroup ? '辛苦啦！晚上一起吃饭庆祝一下？' : '周末约不约去新开的那家咖啡店？' },
    ];
  }

  function buildFullDemoState() {
    const cBoss = {
      id: 'chat_boss',
      type: 'private',
      name: '林总监',
      avatar: I.getAvatarById('av11'),
      pinned: true,
      pinnedCollapsed: false,
      folded: false,
      muted: false,
      unread: 1,
      time: '14:26',
      preview: '下午三点对一下下周版本排期哈',
      messages: [
        { id: uid(), type: 'time', text: '14:20' },
        { id: uid(), type: 'text', sender: 'other', text: '小周，上午的演示原型我看了，整体效果很不错！' },
        { id: uid(), type: 'text', sender: 'me', text: '谢谢林哥，交互细节我再打磨一轮' },
        { id: uid(), type: 'text', sender: 'other', text: '下午三点对一下下周版本排期哈' },
      ]
    };

    const gFamilyMembers = [
      createMember('妈妈', 'av18', 1),
      createMember('爸爸', 'av19', 2),
      createMember('表姐', 'av4', 3),
      createMember('弟弟', 'av3', 4),
    ];
    const cFamily = {
      id: 'chat_family',
      type: 'group',
      name: '相亲相爱一家人',
      memberCount: 5,
      showMemberNames: true,
      members: gFamilyMembers,
      pinned: true,
      pinnedCollapsed: false,
      folded: false,
      muted: false,
      unread: 3,
      atMe: false,
      time: '14:12',
      preview: '妈妈: [红包] 冬天注意保暖呀',
      messages: [
        { id: uid(), type: 'time', text: '12:08' },
        { id: uid(), type: 'text', sender: 'other', senderId: gFamilyMembers[0].id, senderName: '妈妈', text: '周末降温了，大家出门记得多穿点衣服！' },
        { id: uid(), type: 'text', sender: 'other', senderId: gFamilyMembers[1].id, senderName: '爸爸', text: '收到，下午买点排骨炖汤 🍲' },
        { id: uid(), type: 'redpacket', sender: 'other', senderId: gFamilyMembers[0].id, senderName: '妈妈', greeting: '冬天注意保暖呀', status: '已领取', claimed: true },
        { id: uid(), type: 'system', text: '你领取了妈妈的红包' },
        { id: uid(), type: 'text', sender: 'me', text: '谢谢妈！周六晚上我回去吃饭 ❤️' },
      ]
    };

    const cFileHelper = {
      id: 'chat_filehelper',
      type: 'private',
      isSystem: true,
      name: '文件传输助手',
      avatar: I.specialAvatars.fileTransfer,
      pinned: true,
      pinnedCollapsed: true,
      folded: false,
      muted: false,
      unread: 0,
      time: '11:05',
      preview: '[图片] 界面排版参考图.png',
      messages: [
        { id: uid(), type: 'time', text: '昨天 16:40' },
        { id: uid(), type: 'text', sender: 'me', text: '周报提纲：\n1. 完成界面视觉稿\n2. 梳理组件规范\n3. 准备演示文稿' },
        { id: uid(), type: 'time', text: '11:05' },
        { id: uid(), type: 'image', sender: 'me', image: I.makePlaceholderPhoto('界面排版参考图（模拟示例）', '#3B5998', '#192F6A') },
      ]
    };

    const cFriend1 = {
      id: 'chat_alice',
      type: 'private',
      name: '陈小雨',
      avatar: I.getAvatarById('av4'),
      pinned: false,
      folded: false,
      muted: false,
      unread: 2,
      time: '13:52',
      preview: '那家火锅店我刚取完号啦',
      messages: [
        { id: uid(), type: 'time', text: '13:45' },
        { id: uid(), type: 'text', sender: 'other', text: '晚上吃什么？要不要去市中心那家新开的火锅店？' },
        { id: uid(), type: 'voice', sender: 'me', duration: 6, unread: false, transcript: '可以呀，我大概六点半到，你先帮忙取个号吧！' },
        { id: uid(), type: 'transfer', sender: 'me', amount: '128.00', note: '先转你AA餐费', status: '待你收款', claimed: false },
        { id: uid(), type: 'text', sender: 'other', text: '那家火锅店我刚取完号啦', quote: '陈小雨: 晚上吃什么？要不要去市中心那家新开的火锅店？' },
        { id: uid(), type: 'system', text: '你撤回了一条消息', reedit: true },
      ]
    };

    const gWorkMembers = [
      createMember('产品-阿凯', 'av13', 1),
      createMember('UI-小林', 'av10', 2),
      createMember('后端-大陈', 'av15', 3),
      createMember('测试-小李', 'av16', 4),
      createMember('运营-思琪', 'av14', 5),
      createMember('前端-子轩', 'av17', 6),
      createMember('实习生', 'av2', 7),
    ];
    const cWorkGroup = {
      id: 'chat_workgroup',
      type: 'group',
      name: '项目冲刺交流群',
      memberCount: 28,
      showMemberNames: true,
      members: gWorkMembers,
      pinned: false,
      folded: false,
      muted: true,
      unread: 16,
      atMe: true,
      time: '13:30',
      preview: '产品-阿凯: @所有人 明天上午评审会议室改到 3 楼',
      messages: [
        { id: uid(), type: 'time', text: '13:18' },
        { id: uid(), type: 'text', sender: 'other', senderId: gWorkMembers[2].id, senderName: '后端-大陈', text: '新接口联调已经跑通，测试同学可以开始回归了。' },
        { id: uid(), type: 'text', sender: 'other', senderId: gWorkMembers[3].id, senderName: '测试-小李', text: '收到！马上测一轮' },
        { id: uid(), type: 'link', sender: 'other', senderId: gWorkMembers[1].id, senderName: 'UI-小林', title: '新版设计走查清单 v2.3（模拟）', desc: '汇总了 12 处圆角、分割线与字号微调建议，请各位查阅。', source: '团队文档', thumb: I.makePlaceholderPhoto('UI', '#07C160', '#058C45') },
        { id: uid(), type: 'text', sender: 'other', senderId: gWorkMembers[0].id, senderName: '产品-阿凯', text: '@所有人 明天上午评审会议室改到 3 楼 B 厅，大家准时参加。' },
      ]
    };

    const officialAccounts = [
      {
        id: 'oa_tech',
        name: '极客晨报',
        avatar: I.getAvatarById('av20'),
        desc: '每日精选科技、数码与设计资讯（虚构示例公众号）',
        unread: 1,
        often: true,
        articles: [
          {
            id: uid(),
            title: '2026 移动端界面设计趋势盘点：更克制、更顺手的细节',
            summary: '从微质感卡片到信息层级精简，带你梳理今年最值得学习的 6 个设计实践。',
            cover: I.makeCover('极客晨报 · 专题', '#1E3C72', '#2A5298', '#56CCF2'),
            time: '今天 08:30',
            readCount: '3.2万',
            likes: '1280',
            isHero: true
          },
          {
            id: uid(),
            title: '为什么越来越多人开始使用「折叠聊天」管理消息列表？',
            summary: '减少无效红点干扰，把注意力留给真正重要的沟通。',
            cover: I.makeCover('效率工具', '#2C5364', '#0F2027', '#80CBC4'),
            time: '今天 08:30',
            readCount: '1.4万',
            likes: '460',
            isHero: false
          }
        ]
      },
      {
        id: 'oa_city',
        name: '城市漫游指南',
        avatar: I.getAvatarById('av22'),
        desc: '发现身边的好风景与好咖啡（虚构示例公众号）',
        unread: 1,
        often: true,
        articles: [
          {
            id: uid(),
            title: '周末两天去哪儿？这 5 条城市徒步路线人少景美',
            summary: '收藏这份轻徒步攻略，不用远行也能呼吸新鲜空气。',
            cover: I.makeCover('城市漫游 · 周末特辑', '#0F9B8E', '#114B5F', '#FFE082'),
            time: '今天 10:12',
            readCount: '1.8万',
            likes: '892',
            isHero: true
          }
        ]
      },
      {
        id: 'oa_finance',
        name: '早安财经观察',
        avatar: I.getAvatarById('av21'),
        desc: '轻松看懂日常消费与市场观察（虚构示例公众号）',
        unread: 0,
        often: true,
        articles: [
          {
            id: uid(),
            title: '冬季消费观察：户外运动与热饮成为热门关键词',
            summary: '用通俗视角拆解本周值得关注的生活消费变化。',
            cover: I.makeCover('财经早读', '#B71C1C', '#6A1B1A', '#FFCA28'),
            time: '昨天 09:00',
            readCount: '4.1万',
            likes: '1030',
            isHero: true
          }
        ]
      },
      {
        id: 'oa_daily',
        name: '影像创作室',
        avatar: I.getAvatarById('av23'),
        desc: '手机摄影构图、调色与剪辑灵感（虚构示例公众号）',
        unread: 0,
        often: true,
        articles: [
          {
            id: uid(),
            title: '手机拍摄夜景的 4 个实用小技巧，随手出片',
            summary: '学会控制曝光与构图，普通手机也能拍出通透夜景。',
            cover: I.makeCover('摄影课堂', '#283593', '#1A237E', '#82B1FF'),
            time: '昨天 18:45',
            readCount: '4.6万',
            likes: '2140',
            isHero: true
          }
        ]
      }
    ];

    const cServiceNotif = {
      id: 'chat_service_notif',
      type: 'service',
      isSystem: true,
      name: '服务通知',
      avatar: I.specialAvatars.serviceNotif,
      pinned: false,
      folded: false,
      muted: false,
      unread: 1,
      time: '12:15',
      preview: '模拟快递签收通知：您的演示包裹已送达',
      serviceCards: [
        {
          id: uid(),
          brand: '顺达快递助手（模拟）',
          time: '今天 12:15',
          title: '包裹签收提醒',
          rows: [['运单编号', 'MOCK20261224001'], ['签收状态', '已放至小区驿站'], ['取件提醒', '仅作界面演示，非真实物流']]
        },
        {
          id: uid(),
          brand: '智慧校园服务（模拟）',
          time: '昨天 17:40',
          title: '活动预约成功通知',
          rows: [['活动名称', 'UI 设计分享沙龙'], ['预约时间', '本周六 14:00'], ['地点', '图书馆三楼报告厅']]
        }
      ],
      messages: []
    };

    const cFriend2 = {
      id: 'chat_ajie',
      type: 'private',
      name: '阿杰',
      avatar: I.getAvatarById('av2'),
      pinned: false,
      folded: false,
      muted: false,
      unread: 0,
      time: '10:42',
      preview: '[语音] 8"',
      messages: [
        { id: uid(), type: 'time', text: '10:40' },
        { id: uid(), type: 'text', sender: 'me', text: '这周六还去打羽毛球吗？' },
        { id: uid(), type: 'voice', sender: 'other', duration: 8, unread: true, transcript: '去的去的！场地我已经订好了，老地方四号场，别忘了带球拍。' },
      ]
    };

    const cWxSports = {
      id: 'chat_sports',
      type: 'private',
      isSystem: true,
      name: '微信运动',
      avatar: I.specialAvatars.wxSports,
      pinned: false,
      folded: false,
      muted: true,
      unread: 0,
      time: '昨天 22:30',
      preview: '[应用消息] 今日排行榜冠军（模拟）',
      messages: [
        { id: uid(), type: 'time', text: '昨天 22:30' },
        { id: uid(), type: 'system', text: '微信运动今日排行榜（虚构演示）：你今天走了 9,426 步，排名第 5。' },
      ]
    };

    const cWxTeam = {
      id: 'chat_wxteam',
      type: 'private',
      isSystem: true,
      name: '微信团队',
      avatar: I.specialAvatars.wxTeam,
      pinned: false,
      folded: false,
      muted: false,
      unread: 0,
      time: '12月20日',
      preview: '模拟账号安全提示（非官方通知）',
      messages: [
        { id: uid(), type: 'time', text: '12月20日 10:00' },
        { id: uid(), type: 'text', sender: 'other', text: '这是一条本地模拟的提示消息。本软件与腾讯微信无任何关联，所有内容均为虚构演示。' },
      ]
    };

    // Folded Chats (折叠的聊天)
    const cFold1 = {
      id: 'chat_fold_1',
      type: 'group',
      name: '小区团购拼单群',
      memberCount: 186,
      showMemberNames: true,
      members: [createMember('团长小美', 'av8', 1), createMember('3栋王姐', 'av13', 2), createMember('5栋李叔', 'av16', 3), createMember('柠檬', 'av12', 4)],
      pinned: false,
      folded: true,
      muted: true,
      unread: 5,
      time: '11:48',
      preview: '团长小美: 今日新鲜草莓已到货 🍓',
      messages: createStarterMessages('小区团购拼单群', true, [createMember('团长小美', 'av8', 1), createMember('3栋王姐', 'av13', 2)])
    };

    const cFold2 = {
      id: 'chat_fold_2',
      type: 'group',
      name: '周末露营闲聊群',
      memberCount: 42,
      showMemberNames: true,
      members: [createMember('阿明', 'av3', 1), createMember('佳怡', 'av1', 2), createMember('子轩', 'av17', 3), createMember('咖啡', 'av5', 4)],
      pinned: false,
      folded: true,
      muted: true,
      unread: 0,
      time: '昨天 19:15',
      preview: '阿明: 下周天气晴朗适合出发',
      messages: createStarterMessages('周末露营闲聊群', true, [createMember('阿明', 'av3', 1), createMember('佳怡', 'av1', 2)])
    };

    const cFold3 = {
      id: 'chat_fold_3',
      type: 'group',
      name: '旧项目归档交流群',
      memberCount: 19,
      showMemberNames: true,
      members: [createMember('老张', 'av17', 1), createMember('思远', 'av11', 2), createMember('小吴', 'av6', 3)],
      pinned: false,
      folded: true,
      muted: true,
      unread: 2,
      time: '星期二',
      preview: '老张: 文档已经备份完成',
      messages: createStarterMessages('旧项目归档交流群', true, [createMember('老张', 'av17', 1), createMember('思远', 'av11', 2)])
    };

    return {
      profile: {
        name: '周小鱼',
        wxid: 'mock_demo_2026',
        avatar: I.getAvatarById('me_default'),
        status: '摸鱼演示中',
        balance: '1,288.50',
        lingqianTong: '5,620.00',
      },
      ui: {
        pinnedSectionExpanded: false,
        showSubFolder: true,
        discoverRedDot: true,
      },
      watermark: {
        text: '模拟聊天 · 伪造记录 · 仅供娱乐',
        opacity: 0.12,
        density: 'normal',
      },
      disclaimerAccepted: false,
      chats: [cBoss, cFamily, cFileHelper, cFriend1, cWorkGroup, cServiceNotif, cFriend2, cWxSports, cWxTeam, cFold1, cFold2, cFold3],
      officialAccounts,
    };
  }

  function buildPack(packId) {
    if (packId === 'full') {
      const full = buildFullDemoState();
      return { chats: full.chats, officialAccounts: full.officialAccounts, showSubFolder: true };
    }
    if (packId === 'work') {
      const chats = [
        {
          id: uid(), type: 'private', name: '张总', avatar: I.getAvatarById('av11'),
          pinned: true, pinnedCollapsed: false, folded: false, muted: false, unread: 1, time: '15:10',
          preview: '周报记得明天上午发我', messages: createStarterMessages('张总', false)
        },
        {
          id: uid(), type: 'group', name: '研发核心群', memberCount: 15, showMemberNames: true,
          members: [createMember('架构-老周', 'av13', 1), createMember('前端-小陈', 'av15', 2), createMember('测试-小李', 'av16', 3), createMember('产品-琳琳', 'av10', 4)],
          pinned: true, pinnedCollapsed: false, folded: false, muted: true, unread: 8, atMe: true, time: '14:55',
          preview: '产品-琳琳: @所有人 新版本走查开始', messages: createStarterMessages('研发核心群', true, [createMember('产品-琳琳', 'av10', 4), createMember('架构-老周', 'av13', 1)])
        },
        {
          id: uid(), type: 'private', name: 'HR 小姐姐', avatar: I.getAvatarById('av4'),
          pinned: false, folded: false, muted: false, unread: 0, time: '11:30',
          preview: '明天记得打卡领下午茶券', messages: createStarterMessages('HR 小姐姐', false)
        },
        {
          id: uid(), type: 'private', name: '设计-小林', avatar: I.getAvatarById('av7'),
          pinned: false, folded: false, muted: false, unread: 2, time: '10:08',
          preview: '[图片] 首页终稿_v3.png', messages: createStarterMessages('设计-小林', false)
        },
        {
          id: uid(), type: 'group', name: '午饭拼单群', memberCount: 34, showMemberNames: true,
          members: [createMember('阿强', 'av5', 1), createMember('小美', 'av8', 2), createMember('老王', 'av13', 3), createMember('豆豆', 'av2', 4)],
          pinned: false, folded: true, muted: true, unread: 4, time: '11:45',
          preview: '阿强: 今天谁点轻食？', messages: createStarterMessages('午饭拼单群', true, [createMember('阿强', 'av5', 1), createMember('小美', 'av8', 2)])
        },
        {
          id: uid(), type: 'group', name: '行政通知群', memberCount: 92, showMemberNames: true,
          members: [createMember('行政部', 'av14', 1), createMember('前台小吴', 'av10', 2), createMember('物业', 'av17', 3)],
          pinned: false, folded: true, muted: true, unread: 0, time: '昨天',
          preview: '行政部: 下周停电维护提醒（模拟）', messages: createStarterMessages('行政通知群', true, [createMember('行政部', 'av14', 1)])
        }
      ];
      return { chats, officialAccounts: [], showSubFolder: false };
    }
    if (packId === 'life') {
      const chats = [
        {
          id: uid(), type: 'private', name: '妈妈', avatar: I.getAvatarById('av18'),
          pinned: true, pinnedCollapsed: false, folded: false, muted: false, unread: 1, time: '14:02',
          preview: '到家记得跟我说一声', messages: createStarterMessages('妈妈', false)
        },
        {
          id: uid(), type: 'private', name: '死党阿明', avatar: I.getAvatarById('av3'),
          pinned: false, folded: false, muted: false, unread: 3, time: '13:40',
          preview: '今晚开黑走起！', messages: createStarterMessages('死党阿明', false)
        },
        {
          id: uid(), type: 'private', name: '房东阿姨', avatar: I.getAvatarById('av1'),
          pinned: false, folded: false, muted: false, unread: 0, time: '昨天',
          preview: '水电费清单发你啦', messages: createStarterMessages('房东阿姨', false)
        },
        {
          id: uid(), type: 'group', name: '周末骑行小队', memberCount: 18, showMemberNames: true,
          members: [createMember('队长', 'av6', 1), createMember('小雨', 'av4', 2), createMember('飞翔', 'av9', 3), createMember('橘猫', 'av2', 4)],
          pinned: false, folded: false, muted: true, unread: 5, time: '09:50',
          preview: '队长: 周日滨江线集合', messages: createStarterMessages('周末骑行小队', true, [createMember('队长', 'av6', 1), createMember('小雨', 'av4', 2)])
        },
        {
          id: uid(), type: 'group', name: '小区业主 2 号群', memberCount: 312, showMemberNames: true,
          members: [createMember('物业管家', 'av14', 1), createMember('2单元', 'av17', 2), createMember('热心邻居', 'av12', 3), createMember('宝妈', 'av10', 4)],
          pinned: false, folded: true, muted: true, unread: 11, time: '昨天',
          preview: '物业管家: 周末进行绿化修剪', messages: createStarterMessages('小区业主 2 号群', true, [createMember('物业管家', 'av14', 1)])
        }
      ];
      return { chats, officialAccounts: [], showSubFolder: false };
    }
    if (packId === 'oa') {
      const oas = randomOas.map((o, idx) => {
        const art = sampleArticles[idx % sampleArticles.length];
        return {
          id: uid(),
          name: o.name,
          avatar: I.makeAvatar({ bg1: o.c1, bg2: o.c2, shape: 'logo', text: o.name.charAt(0) }),
          desc: o.desc + '（虚构演示）',
          unread: idx < 3 ? 1 : 0,
          often: true,
          articles: [
            {
              id: uid(),
              title: art.title,
              summary: art.summary,
              cover: I.makeCover(o.name, o.c1, o.c2, o.ac),
              time: art.time,
              readCount: art.readCount,
              likes: String(200 + idx * 315),
              isHero: true
            }
          ]
        };
      });
      return { chats: [], officialAccounts: oas, showSubFolder: true };
    }
    return { chats: [], officialAccounts: [], showSubFolder: false };
  }

  function generateCustomBulk(opts) {
    const count = Math.min(50, Math.max(1, parseInt(opts.count, 10) || 10));
    const names = String(opts.customNames || '')
      .split(/[\n,，]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const types = [];
    if (opts.includePrivate) types.push('private');
    if (opts.includeGroup) types.push('group');
    if (!types.length) types.push('private');

    const chats = [];
    const oas = [];
    for (let i = 0; i < count; i++) {
      const t = names.length ? (opts.includeGroup && i % 3 === 1 ? 'group' : 'private') : types[i % types.length];
      if (t === 'group') {
        const gName = names[i] || randomGroups[i % randomGroups.length] + (i >= randomGroups.length ? ` ${i + 1}` : '');
        const mCnt = 4 + (i % 5);
        const members = [];
        for (let m = 0; m < mCnt; m++) {
          const mn = randomFriends[(i * 3 + m) % randomFriends.length];
          members.push(createMember(mn, null, i + m * 7));
        }
        const pinned = opts.includePinned && i === 0;
        const folded = opts.includeFolded && i >= Math.floor(count * 0.72);
        const muted = opts.includeMuted && (folded || i % 2 === 1);
        chats.push({
          id: uid(),
          type: 'group',
          name: gName,
          memberCount: 12 + (i * 7) % 180,
          showMemberNames: true,
          members,
          pinned,
          pinnedCollapsed: false,
          folded,
          muted,
          unread: opts.includeMuted ? (i % 4 === 0 ? 0 : (i * 3 + 2) % 19) : 0,
          atMe: !folded && i === 1,
          time: sampleTimes[i % sampleTimes.length],
          preview: `${members[0].name}: ${sampleSnippets[(i * 2) % sampleSnippets.length]}`,
          messages: createStarterMessages(gName, true, members),
        });
      } else {
        const fName = names[i] || randomFriends[i % randomFriends.length] + (i >= randomFriends.length ? i : '');
        const pinned = opts.includePinned && i < 2;
        const folded = opts.includeFolded && i >= Math.floor(count * 0.8);
        const muted = opts.includeMuted && folded;
        chats.push({
          id: uid(),
          type: 'private',
          name: fName,
          avatar: I.avatarLibrary[(i + 1) % I.avatarLibrary.length].src,
          pinned,
          pinnedCollapsed: false,
          folded,
          muted,
          unread: opts.includeMuted && i % 3 === 0 ? 1 + (i % 5) : 0,
          time: sampleTimes[i % sampleTimes.length],
          preview: sampleSnippets[i % sampleSnippets.length],
          messages: createStarterMessages(fName, false),
        });
      }
    }

    if (opts.includeOa) {
      const oaCount = Math.max(1, Math.min(4, Math.ceil(count / 4)));
      for (let j = 0; j < oaCount; j++) {
        const meta = randomOas[j % randomOas.length];
        const art = sampleArticles[j % sampleArticles.length];
        oas.push({
          id: uid(),
          name: meta.name + (j >= randomOas.length ? j : ''),
          avatar: I.makeAvatar({ bg1: meta.c1, bg2: meta.c2, shape: 'logo', text: meta.name.charAt(0) }),
          desc: meta.desc + '（虚构示例）',
          unread: 1,
          often: true,
          articles: [{
            id: uid(),
            title: art.title,
            summary: art.summary,
            cover: I.makeCover(meta.name, meta.c1, meta.c2, meta.ac),
            time: art.time,
            readCount: art.readCount,
            likes: String(120 + j * 140),
            isHero: true
          }]
        });
      }
    }
    return { chats, officialAccounts: oas, showSubFolder: opts.includeOa };
  }

  return {
    uid,
    buildFullDemoState,
    buildPack,
    generateCustomBulk,
    createMember,
    createStarterMessages,
  };
})();
