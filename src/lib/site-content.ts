import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';

export interface CommonContent {
  statusLabel: string;
  orgName: string;
  orgNameEn: string;
  representative: string;
  phone: string;
  email: string;
  officeAddress: string;
  legalBasis: string;
  relatedLaw: string;
  footerNote: string;
  copyright: string;
}

export interface HighlightItem {
  label: string;
  value: string;
  desc: string;
}

export interface CoreProgramItem {
  code?: string;
  tag?: string;
  basis?: string;
  title: string;
  desc: string;
}

export interface HomeContent {
  badge: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroDesc: string;
  heroImageUrl: string;
  highlights: HighlightItem[];
  programsHeading: string;
  programsSubheading: string;
  corePrograms: CoreProgramItem[];
  joinTitle: string;
  joinDesc: string;
}

export interface OrgUnitItem {
  name: string;
  members: string;
  role: string;
}

export interface AboutContent {
  pageDesc: string;
  bannerImageUrl: string;
  bannerCaption: string;
  purposeParagraphs: string[];
  expectedEffects: string[];
  orgSubtitle: string;
  orgUnits: OrgUnitItem[];
  hqAddress: string;
  hqPartners: string;
}

export interface AnnualProgramItem {
  name: string;
  basis?: string;
  detail: string;
  method: string;
}

export interface QuarterItem {
  code: string;
  q: string;
  plan: string;
}

export interface RoadmapItem {
  year: string;
  goal: string;
  desc: string;
}

export interface ProgramsContent {
  pageDesc: string;
  bannerImageUrl: string;
  bannerCaption: string;
  annualPrograms: AnnualProgramItem[];
  programFootnote: string;
  quarters: QuarterItem[];
  roadmap: RoadmapItem[];
  roadmapFootnote: string;
}

export interface MemberTypeItem {
  name: string;
  desc: string;
}

export interface MembershipContent {
  pageDesc: string;
  bannerImageUrl: string;
  bannerCaption: string;
  eligibilityDesc: string;
  memberTypes: MemberTypeItem[];
  activities: string[];
  joinProcessNote: string;
  transparencyNote: string;
}

export interface SiteContent {
  common: CommonContent;
  home: HomeContent;
  about: AboutContent;
  programs: ProgramsContent;
  membership: MembershipContent;
}

export type SiteSectionKey = keyof SiteContent;

export const DEFAULT_SITE_CONTENT: SiteContent = {
  common: {
    statusLabel: '비영리 사단법인 설립 추진 중',
    orgName: '사단법인 한국도시숲진흥협회',
    orgNameEn: 'Korea Urban Forest Promotion Association',
    representative: '설립 추진 중 (창립총회 후 확정)',
    phone: '설립 허가 후 공지 예정',
    email: '설립 허가 후 공지 예정',
    officeAddress: '경기도 수원시 (법인 설립 허가 후 상세 도로명주소 공지)',
    legalBasis: '「민법」 제32조에 따른 비영리 사단법인 (산림청 소관)',
    relatedLaw: '「도시숲 등의 조성 및 관리에 관한 법률」',
    footerNote:
      '본 협회의 수입과 잉여금은 회원에게 배분하지 않고 전액 목적사업과 공익활동에 사용됩니다.',
    copyright: '© 2026 KUFPA (설립 추진 중). All rights reserved.',
  },
  home: {
    badge: '비영리 사단법인 설립 추진 중 · 산림청 소관',
    heroTitleLine1: '도시숲과 가로수를 지키는',
    heroTitleLine2: '산림 전문가들의 협회',
    heroDesc:
      '사단법인 한국도시숲진흥협회는 나무의사, 수목치료기술자, 숲해설가, 산림치유지도사, 유아숲지도사 등 산림 분야 전문가들이 협력하여 도시숲·생활숲·가로수의 보전과 산림복지 증진을 실현하기 위해 설립을 추진 중인 비영리 사단법인입니다.',
    heroImageUrl: '/images/summer-hangang-forest.webp',
    highlights: [
      { label: '설립 근거', value: '「민법」 제32조 · 산림청 소관 비영리 사단법인', desc: '' },
      { label: '참여 전문가', value: '나무의사 · 수목치료기술자 · 숲해설가 · 산림치유지도사 · 유아숲지도사', desc: '' },
      { label: '설립 현황', value: '설립 추진 중 (창립총회 및 주무관청 허가 준비)', desc: '' },
    ],
    programsHeading: '주요 목적사업',
    programsSubheading: '정관 제4조 목적사업 중 2027년 6대 중점 공익사업을 추진합니다.',
    corePrograms: [
      {
        basis: '정관 제4조',
        title: '산림전문가 네트워크',
        desc: '나무의사·수목치료기술자·숲해설가 등 분야별 분과 구성 및 정기 교류',
      },
      {
        basis: '정관 제4조',
        title: '생활권 수목·도시숲 조사연구',
        desc: '도시숲·가로수·생활권 수목 관리 현황 조사 및 정책 개선과제 도출',
      },
      {
        basis: '정관 제4조',
        title: '전문인력 역량강화 교육',
        desc: '수목관리·산림교육 기술 세미나, 역량강화 교육 및 현장 사례 워크숍 (관계 법령 허용 범위)',
      },
      {
        basis: '정관 제4조',
        title: '숲해설·시민 산림교육',
        desc: '시민·학생 대상 생태교육·체험 프로그램 및 교재·콘텐츠 개발',
      },
      {
        basis: '정관 제4조',
        title: '기후변화·탄소중립 사업',
        desc: '도시숲 탄소흡수원 확대 및 기후적응 교육자료 발간·정책 제안',
      },
      {
        basis: '정관 제4조',
        title: '공공협력 및 위탁사업',
        desc: '산림청·지자체·학교·기업 연계 자문, 컨설팅 및 공익 공모사업',
      },
    ],
    joinTitle: '회원 가입 및 협력 문의',
    joinDesc:
      '산림 분야 전문가(나무의사·수목치료기술자·숲해설가 등)와 도시숲 보전에 뜻을 함께하는 분들의 참여를 기다립니다.',
  },
  about: {
    pageDesc: '사단법인 한국도시숲진흥협회의 설립취지, 조직 구성 및 정관 핵심 내용을 안내합니다.',
    bannerImageUrl: '',
    bannerCaption: '',
    purposeParagraphs: [
      '기후변화와 탄소중립이라는 시대적 과제 속에서 도시숲·생활숲·가로수 등 생활권 산림자원은 탄소흡수원, 미세먼지 저감, 생물다양성 보전, 시민 건강 증진의 핵심 기반으로 중요성이 날로 커지고 있습니다.',
      '사단법인 한국도시숲진흥협회는 나무의사, 수목치료기술자, 숲해설가, 산림치유지도사, 유아숲지도사 등 산림 분야 전문가들이 자발적으로 참여해 전문역량을 결집하고, 「도시숲 등의 조성 및 관리에 관한 법률」에 따른 도시숲의 보전·관리, 전문인력 육성, 산림환경교육, 학술연구 및 공공협력 사업을 수행하기 위해 설립을 추진 중인 비영리 사단법인입니다.',
    ],
    expectedEffects: [
      '산림 전문가 네트워크 구축과 역량 강화를 통한 수목·산림 관리기술 발전',
      '산림교육과 시민참여 프로그램 활성화로 국민의 산림복지 증진',
      '도시숲·생활권 수목의 체계적 보전·관리를 통한 쾌적하고 안전한 생활환경 조성',
      '연구·정책개발 및 민관 협력 확대로 국가·지자체 산림정책의 효율적 추진 지원',
      '기후변화 대응과 탄소중립 실현을 위한 도시숲의 공익적 기능 확대',
    ],
    orgSubtitle: '총회와 이사회를 중심으로 민주적이고 투명한 의사결정 체계를 운영합니다.',
    orgUnits: [
      {
        name: '총회',
        members: '정회원 (창립 50명 예정)',
        role: '정관 변경·임원 선출·사업계획·예산·결산 등 최고 의결기구 (회장 의장)',
      },
      {
        name: '이사회',
        members: '회장·이사장·부회장·이사 (5~15명)',
        role: '업무 집행·사업계획·예산안 편성·회원 승인 등 최고 집행기관 (이사장 의장)',
      },
      {
        name: '감사',
        members: '감사 (2명 이내)',
        role: '법인 회계 및 업무 전반 감사, 총회 보고',
      },
      {
        name: '사무국',
        members: '사무국장·직원 (채용 예정)',
        role: '이사장 지휘·감독 아래 행정·회계·회원관리 및 사업 실무 운영',
      },
      {
        name: '위원회',
        members: '상설·특별위원회 (8개 분야 등)',
        role: '교육홍보·학술연구·도시숲등정책·수목관리·산림교육·인력양성·국제협력·윤리 분야 자문 및 사업 수행',
      },
    ],
    hqAddress: '경기도 수원시 (설립 허가 완료 후 상세 도로명주소 공지)',
    hqPartners: '산림청, 지방자치단체, 공공기관, 학교, 연구기관 및 산림 관련 민간단체',
  },
  programs: {
    pageDesc: '정관 제4조 목적사업 중 2027~2029년 사업계획에 따른 6대 중점 공익사업입니다.',
    bannerImageUrl: '',
    bannerCaption: '',
    annualPrograms: [
      {
        name: '산림전문가 네트워크 구축',
        basis: '정관 제4조',
        detail: '회원 50명 기반 산림 전문인력 교류 및 분야별 분과 구성',
        method: '정기회의, 수목관리·도시숲·산림교육 분과 운영',
      },
      {
        name: '생활권 수목·도시숲 조사연구',
        basis: '정관 제4조',
        detail: '도시숲·가로수·생활권 수목 관리 현황 및 개선과제 조사·연구',
        method: '지자체·학교·공공기관 협력, 관련 자격·법령 준수',
      },
      {
        name: '산림 전문인력 역량강화',
        basis: '정관 제4조',
        detail: '나무의사·수목치료기술자·숲해설가 등 대상 수목관리·산림교육 세미나 및 워크숍',
        method: '전문가 강의, 현장 사례 공유 (관계 법령 및 자격 요건 준수 범위)',
      },
      {
        name: '숲해설·시민 산림교육',
        basis: '정관 제4조',
        detail: '시민·학생 대상 숲해설·생태교육 콘텐츠 개발 및 체험 프로그램 운영',
        method: '학교·지역기관 연계 교육 및 교재 보급',
      },
      {
        name: '기후변화·탄소중립 산림사업',
        basis: '정관 제4조',
        detail: '산림의 탄소흡수·기후적응 관련 교육자료 개발 및 정책 제안',
        method: '전문가 자문, 자료 발간 및 학술활동',
      },
      {
        name: '공공협력 및 위탁·공모사업',
        basis: '정관 제4조',
        detail: '국가·지자체·공공기관·학교·기업 대상 도시숲 조사·자문·컨설팅 발굴',
        method: '공모·위탁사업 참여 및 민관 협력 추진',
      },
    ],
    programFootnote:
      '※ 모든 사업은 관계 법령이 허용하는 범위와 실제 인력·재원·자격 요건을 갖춘 범위 내에서 추진합니다.',
    quarters: [
      { code: 'Q1', q: '1분기', plan: '법인 설립 및 운영체계 정비, 회원 모집·분과 구성, 연간 세부계획 확정' },
      { code: 'Q2', q: '2분기', plan: '전문가 세미나 개최, 생활권 수목·도시숲 조사기획, 교육 콘텐츠 개발' },
      { code: 'Q3', q: '3분기', plan: '현장 조사·교육·시민참여 프로그램 운영, 공공협력 및 공모사업 추진' },
      { code: 'Q4', q: '4분기', plan: '사업성과 평가, 결과보고서 발간, 차년도 사업계획 및 예산 편성' },
    ],
    roadmap: [
      {
        year: '2027',
        goal: '설립 및 기반 구축',
        desc: '산림전문가 협력체계 구축, 회원 50명 및 분과 운영, 생활권 수목 조사·시민 산림교육 시범 추진',
      },
      {
        year: '2028',
        goal: '전문분야별 사업 안정화',
        desc: '도시숲·생활권 수목 조사 확대, 전문인력 교육 정례화, 지자체·학교 협력기관 확대',
      },
      {
        year: '2029',
        goal: '전국 단위 협력체계 확대',
        desc: '지역 네트워크 구축, 학술연구·정책 제안 고도화, 산림교육 콘텐츠 전국 확산',
      },
    ],
    roadmapFootnote:
      '※ 2028~2029년 계획은 중기 방향(안)이며, 각 해당 연도에 별도 사업계획 및 예산으로 구체화합니다.',
  },
  membership: {
    pageDesc: '산림 분야 전문가와 시민의 참여를 통해 건강한 도시숲 생태계를 함께 만들어갑니다.',
    bannerImageUrl: '',
    bannerCaption: '',
    eligibilityDesc:
      '정관 제5조·제6조에 따라 협회의 목적에 찬동하는 개인 및 단체를 4종으로 구분합니다.',
    memberTypes: [
      {
        name: '정회원',
        desc: '전문정회원(나무의사·수목치료기술자·숲해설가·유아숲지도사·산림치유지도사 및 관련 전문가)과 일반정회원(협회 목적에 찬성하는 개인·단체)',
      },
      {
        name: '준회원',
        desc: '협회의 목적에 찬성하고 사업에 참여하고자 하는 개인·단체 (이사회 인정)',
      },
      {
        name: '특별회원',
        desc: '협회 발전을 위해 재정적·기술적·행정적으로 협력하거나 후원하는 개인·단체 (이사회 인정)',
      },
      {
        name: '명예회원',
        desc: '도시숲·산림환경·수목관리·산림교육 또는 협회 발전에 현저한 공로가 있어 이사회 의결로 추대된 자',
      },
    ],
    activities: [
      '분야별 전문 분과(수목관리·도시숲·산림교육) 참여 및 정기 교류',
      '전문인력 역량강화 세미나, 워크숍, 현장 조사·교육 프로그램 참여',
      '총회 의결권·선거권 및 피선거권 행사 (정회원 한정, 정관 제8·10·25조)',
      '협회 발간 연구·교육자료 공유 및 운영 건의·정보 열람',
    ],
    joinProcessNote:
      '가입 절차 및 문의: 가입신청서 제출 후 이사회 승인을 거쳐 확정됩니다(정관 제9조). 상세 신청 양식과 공식 연락처는 법인 설립 허가 완료 후 공지사항을 통해 안내합니다.',
    transparencyNote:
      '회비 및 후원금은 전액 협회 목적사업에 사용되며 총회·감사를 통해 투명하게 공개됩니다.',
  },
};

function mergeSection<T extends object>(fallback: T, incoming: unknown): T {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
    return fallback;
  }
  const src = incoming as Record<string, unknown>;
  const result = { ...fallback };
  for (const key of Object.keys(fallback) as (keyof T)[]) {
    const val = src[key as string];
    if (val === undefined || val === null) continue;
    const defVal = fallback[key];
    if (Array.isArray(defVal)) {
      if (Array.isArray(val)) result[key] = val as T[keyof T];
    } else if (typeof defVal === typeof val) {
      result[key] = val as T[keyof T];
    }
  }
  return result;
}

export async function getSiteContent(): Promise<SiteContent> {
  const result: SiteContent = {
    common: { ...DEFAULT_SITE_CONTENT.common },
    home: { ...DEFAULT_SITE_CONTENT.home },
    about: { ...DEFAULT_SITE_CONTENT.about },
    programs: { ...DEFAULT_SITE_CONTENT.programs },
    membership: { ...DEFAULT_SITE_CONTENT.membership },
  };

  if (!hasSupabaseEnv()) return result;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('site_contents')
      .select('section, data');

    if (error || !data) return result;

    for (const row of data) {
      const sec = row.section as SiteSectionKey;
      if (sec === 'common') result.common = mergeSection(DEFAULT_SITE_CONTENT.common, row.data);
      else if (sec === 'home') result.home = mergeSection(DEFAULT_SITE_CONTENT.home, row.data);
      else if (sec === 'about') result.about = mergeSection(DEFAULT_SITE_CONTENT.about, row.data);
      else if (sec === 'programs') result.programs = mergeSection(DEFAULT_SITE_CONTENT.programs, row.data);
      else if (sec === 'membership') result.membership = mergeSection(DEFAULT_SITE_CONTENT.membership, row.data);
    }
  } catch {
    // 마이그레이션 전이거나 네트워크 오류 시 기본 콘텐츠 반환
  }

  return result;
}
