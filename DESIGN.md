---
version: "1.0"
name: kufpa-public-institution
description: 사단법인 한국도시숲진흥협회(KUFPA) 공식 홈페이지 및 임직원 전자결재 포털용 공공기관형 디자인 시스템 명세서. 흰색·연회색 바탕과 단일 짙은 초록(#1b4d35) 강조, Pretendard 기반 16px+ 가독성, 각진 1px 테두리, 44px+ 터치 타깃을 기준으로 한다.
colors:
  canvas: "#ffffff"
  surface: "#f6f7f6"
  recess: "#ecefed"
  primary: "#1b4d35"
  primary-hover: "#143b28"
  primary-soft: "#edf4f0"
  on-primary: "#ffffff"
  ink: "#222222"
  muted: "#555e59"
  border: "#d8ddd9"
  warning: "#7a4f0b"
  warning-soft: "#fbf6ec"
  error: "#9e2a2b"
  error-soft: "#fbeaea"
typography:
  sans: '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, "Malgun Gothic", sans-serif'
  display: 'var(--font-sans)'
  mono: '"IBM Plex Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace'
  h1:
    fontSize: "32px ~ 40px"
    fontWeight: 700
    lineHeight: 1.3
  h2:
    fontSize: "22px ~ 28px"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: "-0.01em"
  meta:
    fontSize: "14px"
    fontWeight: "400 ~ 600"
  label:
    fontSize: "14px"
    fontWeight: 600
rounded:
  container: "4px"
  control: "6px"
spacing:
  unit: "8px"
  maxWidth: "1200px"
  minTouchTarget: "44px"
---

## Overview

사단법인 한국도시숲진흥협회(`dosisup`)는 나무의사·수목치료기술자·숲해설가·산림치유지도사·유아숲지도사 등 산림 전문가와 지자체·학교·시민이 이용하는 비영리 사단법인 홈페이지 및 전자결재 인트라넷이다.

- **핵심 인상**: 스타트업 랜딩페이지가 아닌, 공공기관처럼 단정하고 사실 중심의 신뢰감 있는 화면 구성
- **시인성 우선**: 연령대가 높은 방문자를 고려해 본문 기본 `16px`, 보조 정보 `14px` 이상, WCAG AA 명도 대비 확보
- **단일 진실 원천(SSOT)**: 공개 페이지 텍스트·이미지는 `src/lib/site-content.ts` 및 관리자 CMS(`/intranet/admin/site`)와 1:1 연동

## Colors

`src/app/globals.css`의 `@theme` 토큰 및 컴포넌트 직접 지정 Hex를 따른다. 다색 그라데이션이나 다크 반전 마케팅 배너는 사용하지 않는다.

| 역할 | 토큰 (`@theme`) | Hex | 사용 위치 |
|---|---|---|---|
| 기본 바탕 | `--color-sol-bg` | `#ffffff` | 페이지 기본 배경, 카드/표 셀, 헤더 |
| 보조 바탕 | `--color-sol-surface` | `#f6f7f6` | 교차 섹션 밴드, 푸터, 입력창 배경, 빈 상태 박스 |
| 표 헤더·음영 | `--color-sol-recess` | `#ecefed` | 테이블 `<thead>`, 스켈레톤/보조 버튼 바탕 |
| 단일 강조색 | `--color-sol-forest` | `#1b4d35` | 주요 CTA 버튼, 활성 탭/메뉴 밑줄, 포커스 링(`outline`), 섹션 하단 구분선 |
| 강조 호버 | - | `#143b28` | 주요 버튼 `:hover` 및 성공 안내 텍스트 |
| 강조 연한 바탕 | `--color-sol-mint` | `#edf4f0` | 활성 상태 배지 바탕, 텍스트 선택 영역(`selection`) |
| 본문 기본 | `--color-sol-deep` | `#222222` | 제목(`h1`~`h3`), 본문, 보조 아웃라인 버튼 테두리, 표 상단 기준선(`border-t-2`) |
| 보조 텍스트 | `--color-sol-muted` | `#555e59` | 부제, 메타 정보, 푸터 설명, 비고 |
| 구분선·테두리 | `--color-sol-border` | `#d8ddd9` | 섹션 경계, 카드 1px 테두리, 표 행 구분선 |
| 경고 | `--color-sol-amber` / `--color-sol-sun-soft` | `#7a4f0b` / `#fbf6ec` | DB 마이그레이션 안내 등 주의 배너 |
| 오류·삭제 | `--color-sol-crimson` / `--color-sol-crimson-soft` | `#9e2a2b` / `#fbeaea` | 실패 알림, 예산 초과, 삭제 버튼 |

## Typography

`src/app/layout.tsx`에서 `Pretendard Variable`과 `IBM Plex Mono`를 로드하며, 제목 전용 영문 디스플레이 서체는 두지 않는다(`--font-display: var(--font-sans)`).

- **본문 기준**: `html` 기본 `font-size: 16px`, `line-height: 1.7`, `letter-spacing: -0.01em`, `word-break: keep-all`, `overflow-wrap: break-word`
- **위계 구분**: 색이나 영문 장식 대신 크기(`text-[32px] sm:text-[40px]` `h1`, `text-[24px] sm:text-[28px]` `h2`)와 굵기(`font-bold`)로만 구분
- **제목 개수**: 모든 페이지에 `<h1>` 1개만 배치하고 `h1` → `h2` → `h3` 순서 준수
- **숫자·날짜·문서번호**: `font-mono tabular-nums` 적용(예산액, 집행률, 신청 기간, 문서번호, 작성일)

## Layout & Responsive

- **콘텐츠 폭**: `max-w-[1200px]`, 좌우 여백 `px-4 sm:px-8`
- **정렬 및 섹션 리듬**: 본문은 좌측 정렬을 기본으로 하고, 섹션 배경을 `#ffffff`와 `#f6f7f6`로 교차하며 여백을 다르게 배치
- **모바일 375px 대응**:
  - 상단 내비게이션은 `PublicMobileMenu`(공개) / `IntranetMobileMenu`(인트라넷) 44×44px 햄버거 드로어로 축약
  - 목적사업·조직표 등 공개 표는 `hidden md:block` 테이블 + `md:hidden` 세로 목록(`<ul>`/`<dl>`)으로 전환
  - 관리자 정산·신청자 명단 등 열이 많은 표(`min-w-[640px]` ~ `min-w-[760px]`)는 `overflow-x-auto rounded-[4px] border border-[#d8ddd9]`로 감싸 수평 스크롤 보장
- **터치 타깃**: 모든 버튼, 링크 버튼, 입력창, 탭은 `min-h-[44px]` 유지

## Shapes, Elevation & Components

- **그림자 배제**: 카드·모달·버튼에 `box-shadow`와 `bg-gradient-*`를 사용하지 않고 1px `#d8ddd9` 테두리로 경계 표현
- **모서리 규칙**:
  - 컨테이너·카드·배지·표 래퍼·알림 박스: `rounded-[4px]`
  - 버튼·링크 CTA·입력창(`input`, `select`, `textarea`)·탭: `rounded-[6px]`
- **데이터 표(Table)**: `border-t-2 border-[#222222]`, 헤더 `border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] font-semibold text-[#222222]`, 행 `divide-y divide-[#d8ddd9]`
- **인쇄 예외 (`OfficialDocSheet.tsx`)**: 전자결재 공문서 A4 출력 양식(`@page { size: A4 portrait; margin: 32mm 18mm 14mm 18mm; }`, 발신명의 위치·직인 중앙 정렬 등)은 법정 공문서 규격이므로 일반 UI 토큰 변경 대상에서 제외

## Do's and Don'ts

### Do
- 제목·소제목·라벨은 모두 명확한 한글로 작성하고 사실 중심 문구를 유지한다.
- 주요 CTA는 `bg-[#1b4d35] text-white hover:bg-[#143b28]`, 보조 CTA는 `border border-[#222222] bg-white text-[#222222]` 또는 `border border-[#d8ddd9]`를 사용한다.
- 포커스 링(`focus-visible` 2px `#1b4d35`)과 이미지 `alt` 속성, `role="status"` / `role="alert"` 접근성을 유지한다.
- 공개 영역 문구·항목을 수정할 때는 `src/lib/site-content.ts`와 `/intranet/admin/site` 편집 탭의 동기화를 함께 확인한다.

### Don't
- `CORE INITIATIVES`, `SOLAR APPROVAL`, `APPLICANTS` 같은 영문 대문자 소제목(eyebrow)을 넣지 않는다.
- `rounded-2xl`, `rounded-3xl`, `rounded-full` 알약 CTA 버튼, 다색 그라데이션, 카드 그림자(`shadow-*`)를 도입하지 않는다.
- 이모지나 장식용 아이콘을 추가하지 않는다(기능성 햄버거·닫기 아이콘 등 최소한만 사용).
- 본문을 `16px` 미만, 버튼·입력 높이를 `44px` 미만으로 줄이지 않는다.
- 확인되지 않은 실적 수치, 가상 회원 수, 임의 행사 일정을 작성하지 않는다(미확정 정보는 사실 그대로 표기).
- `src/components/intranet/OfficialDocSheet.tsx`의 A4 인쇄 여백·직인 배치를 임의로 변경하지 않는다.
