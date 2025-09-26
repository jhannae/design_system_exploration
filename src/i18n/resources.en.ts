// English base resources (can be split by domain later)
export const en = {
  dashboard: {
    title: 'Executive Overview',
    updated: (ratio: number) => `Updated 5m ago • ratio ${ratio.toFixed(2)}`,
    revenue: 'Revenue',
    window: 'Last 7 days'
  },
  chat: {
    title: 'Team Channel',
    delivered: 'Delivered',
    messages: [
      'Good morning – lining up the release train today.',
      'Frontend build green; awaiting security scan.',
      'Pipeline latency reduced after cache tuning.',
      'Design token PR merged.',
      'Empty onboarding state needs approval.',
      'Accessibility checklist draft posted.'
    ],
    mixedSamples: [
      'Mixed locale heading example',
      'Typographic stress test — ratio holds',
      'Latency optimization patch applied'
    ]
  },
  marketing: {
    heroLead: 'Recalibrate Your',
    heroEmph: 'Typographic System',
    ctaPrimary: 'Get Started',
    tagline: 'Elegant adaptation across product surfaces with tonal ratio scalability.',
    ctaSecondary: 'View Docs',
    footer: 'Open Source • Harmonic • Accessible'
  },
  document: {
    title: 'Product Strategy',
    confidential: 'Confidential draft',
    vision: 'Vision',
    guiding: 'Guiding Principles',
    list: ['Privacy-first architecture','Progressive complexity disclosure','Composable intelligence primitives'],
    figLabel: 'Figure placeholder',
    figCaption: 'Fig 1: System interaction layers.',
    p1: 'We orchestrate user intent, context signals, and AI reasoning to compose a sustainable semantic layer.',
    p2: 'Additional narrative addresses momentum and resilience of the integrated intelligence fabric.'
  },
  email: {
    inbox: 'Inbox',
    subjects: ['Quarterly metrics review','Beta program welcome','Design token updates','Incident postmortem draft','Team offsite agenda','New access request'],
    body1: 'Attached is the retention variance analysis for Q3. Let me know if you need further cohort breakdown or a session.',
    body2: 'Activation step two improved after guide interaction patch. Next let\'s strengthen funnel instrumentation.',
    signature: '— Product Analytics'
  },
  kanban: {
    lanes: ['Backlog','In Progress','Review','Done'],
    owner: 'Owner',
    task: 'Task'
  },
  spreadsheet: {
    title: 'Financial Model v2',
    fx: 'fx'
  }
};

export type ResourceShape = typeof en;
