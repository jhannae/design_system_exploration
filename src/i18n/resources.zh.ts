import type { ResourceShape } from './resources.en';
export const zh: ResourceShape = {
  dashboard: {
    title: '分析概览',
    updated: (ratio: number)=>`2分钟前更新 • 比率 ${ratio.toFixed(3)}`,
    revenue: '收入',
    window: '最近7天'
  },
  chat: {
    title: '项目同步频道',
    delivered: '已送达',
    messages: [
      '早上好，今天对齐发布列车。',
      '前端构建通过，等待安全扫描。',
      '缓存调整后流水线延迟下降。',
      '设计令牌 PR 已合并。',
      '新手引导空状态需要批准。',
      '无障碍检查表草稿已发布。'
    ],
    mixedSamples: [
      '混合 Mixed 多语言 heading 示例',
      '排版压力测试 — 比率保持',
      '延迟优化补丁应用'
    ]
  },
  marketing: {
    heroLead: '重新校准你的',
    heroEmph: '排版系统',
    tagline: '基于音程的比例在不同产品界面间自适应并保持优雅。',
    ctaPrimary: '开始使用',
    ctaSecondary: '查看文档',
    footer: '开源 • 谐波 • 无障碍'
  },
  document: {
    title: '产品战略 2026',
    confidential: '机密 – 草稿 v0.3',
    vision: '愿景',
    guiding: '指导原则',
    list: ['以隐私为核心的架构','渐进式暴露复杂度','可组合智能原语'],
    figLabel: '图示占位',
    figCaption: '图1：系统交互层。',
    p1: '我们致力于协调用户意图、上下文信号与 AI 推理，形成持久语义层。',
    p2: '补充内容探讨统一智能织体中的动量、韧性与复利杠杆。'
  },
  email: {
    inbox: '收件箱',
    subjects: ['季度指标回顾','欢迎加入测试计划','设计令牌更新','事故复盘草稿','团队外出议程','新访问请求'],
    body1: '附上 Q3 留存差异拆分。如需更深的群组分析或后续会议请告知。',
    body2: '引导任务补丁后第二步激活提升。建议下一步加强漏斗监测。',
    signature: '— 产品分析'
  },
  kanban: {
    lanes: ['待办','进行中','评审','完成'],
    owner: '负责人',
    task: '任务'
  },
  spreadsheet: {
    title: '财务模型 v2',
    fx: 'fx'
  }
};
