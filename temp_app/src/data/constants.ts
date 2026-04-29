import type { Announcement, Institution } from '../types';

export const ANNOUNCEMENTS: Announcement[] = [
  {
    title: 'K-Code 서비스 런칭 안내',
    date: '2026.02.20',
    content:
      '보이스피싱 예방을 위한 K-Code 서비스가 정식 런칭되었습니다. 케이코드는 가족과 기관을 사칭하는 보이스피싱으로부터 사용자를 보호하기 위해 개발되었습니다. 설정 메뉴에서 가족용 및 기관용 암호를 설정하고 안전하게 통화하세요.',
  },
  {
    title: '가족 연동 기능 업데이트',
    date: '2026.02.15',
    content:
      '이제 가족의 전화번호를 등록하여 실시간으로 보호받을 수 있습니다. 가족 연락처 관리 메뉴에서 가족 구성원의 번호와 별칭을 등록하면, 해당 번호로 전화가 올 때 설정한 K-코드가 화면에 표시됩니다.',
  },
  {
    title: '보안 강화 패치 안내',
    date: '2026.02.10',
    content:
      '안전한 서비스 이용을 위해 보안 패치가 진행되었습니다. 최신 버전으로 업데이트하여 더욱 강력해진 보안 기능을 경험해 보세요. 케이코드는 항상 사용자의 안전을 최우선으로 생각합니다.',
  },
];

export const INSTITUTION_DB: Institution[] = [
  {
    id: 'gm',
    name: '광명시청',
    emoji: '🏛️',
    category: '지방자치단체',
    departments: [
      { name: '행정과', number: '02-2680-2114' },
      { name: '복지지원팀', number: '02-2680-1234' },
      { name: '세무과', number: '02-2680-5678' },
      { name: '민원실', number: '02-2680-0000' },
    ],
  },
  {
    id: 'seoul',
    name: '서울시청',
    emoji: '🏢',
    category: '지방자치단체',
    departments: [
      { name: '다산콜센터', number: '02-120' },
      { name: '시민봉사담당관', number: '02-2133-7900' },
      { name: '복지정책과', number: '02-2133-7300' },
    ],
  },
  {
    id: 'nhis',
    name: '국민건강보험',
    emoji: '🏥',
    category: '공공기관',
    departments: [
      { name: '고객센터', number: '1577-1000' },
      { name: '자격부과부', number: '02-1234-5678' },
    ],
  },
];
