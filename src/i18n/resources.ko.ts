import type { ResourceShape } from './resources.en';
export const ko: ResourceShape = {
  dashboard: {
    title: '분석 개요',
    updated: (ratio: number)=>`2분 전 업데이트 • 비율 ${ratio.toFixed(3)}`,
    revenue: '수익',
    window: '최근 7일'
  },
  chat: {
    title: '프로젝트 동기화 채널',
    delivered: '전달됨',
    messages: [
      '좋은 아침입니다. 오늘 릴리스 기차 정렬.',
      '프런트엔드 빌드 통과, 보안 스캔 대기.',
      '캐시 조정 후 파이프라인 지연 감소.',
      '디자인 토큰 PR 병합 완료.',
      '온보딩 비어있는 상태에 승인 필요.',
      '접근성 체크리스트 초안 게시.'
    ],
    mixedSamples: [
      '혼합 Mixed 다국어 heading 예시',
      '타이포 스트레스 테스트 — 비율 유지',
      '지연 최적화 패치 적용'
    ]
  },
  marketing: {
    heroLead: '당신의',
    heroEmph: '타이포그래피 시스템',
    tagline: '음정 기반 비율은 다양한 제품 UI에서 적응하며 우아함을 유지합니다.',
    ctaPrimary: '시작하기',
    ctaSecondary: '문서 보기',
    footer: '오픈소스 • 하모닉 • 접근성'
  },
  document: {
    title: '제품 전략 2026',
    confidential: '기밀 – 초안 v0.3',
    vision: '비전',
    guiding: '핵심 원칙',
    list: ['프라이버시 중심 아키텍처','점진적 복잡도 노출','조합 가능한 지능적 원시'],
    figLabel: '도형 자리표시자',
    figCaption: '그림 1: 시스템 상호작용 계층.',
    p1: '사용자 의도, 컨텍스트 신호, AI 추론을 조율하여 지속적인 의미 레이어를 형성하려 합니다.',
    p2: '보강 콘텐츠는 통합 지능 패브릭 내에서 모멘텀, 탄력성, 복리 레버리지 개념을 탐구합니다.'
  },
  email: {
    inbox: '받은편지함',
    subjects: ['분기 지표 검토','테스트 프로그램에 오신 것을 환영합니다','디자인 토큰 업데이트','사고 회고 초안','팀 오프사이트 일정','새 액세스 요청'],
    body1: 'Q3 유지 편차 분해를 첨부했습니다. 더 깊은 코호트 분석이나 후속 미팅이 필요하면 알려주세요.',
    body2: '온보딩 작업 패치 후 2단계 활성화 상승. 다음 단계로 퍼널 모니터링 강화 제안.',
    signature: '— 제품 분석'
  },
  kanban: {
    lanes: ['해야 함','진행 중','검토','완료'],
    owner: '담당자',
    task: '작업'
  },
  spreadsheet: {
    title: '재무 모델 v2',
    fx: 'fx'
  }
};
