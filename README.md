# 사단법인 한국도시숲진흥협회 홈페이지 + 전자결재

초기·유지비용 0원 구성을 목표로 만든 Next.js + Supabase 기반 통합 포털입니다.

## 포함 기능
- **공개 홈페이지 (`/`)**: 협회 소개, 주요 사업, 공지사항
- **임직원 전자결재 (`/intranet`)**: 지출결의서, 품의서, 내부결재, 출장보고서 4종
- **결재선**: 기본 프리셋(`기안자 → 국장 → 이사장`) + 자유 선택, DB 레벨 순차 결재 검증
- **출력**: 브라우저 A4 인쇄 / PDF 저장 (`@media print`)
- **관리자 (`/intranet/admin`)**: 임직원 직책·권한 설정 및 홈페이지 공지사항 관리

## 5분 무료 구축 순서
1. **Supabase 무료 프로젝트 생성** (https://supabase.com)
2. Supabase 대시보드 → **SQL Editor**에서 `supabase/schema.sql` 전체 실행
3. **Authentication → Users → Add user**로 임직원 계정(약 20명) 생성
4. 첫 관리자 지정 (SQL Editor에서 본인 이메일로 실행):
   ```sql
   update public.profiles
   set role = 'admin', position = '국장'
   where id = (select id from auth.users where email = '본인이메일@example.com');
   ```
5. `.env.local.example`을 `.env.local`로 복사하고 Supabase URL / Anon Key 입력
6. 로컬 실행: `npm run dev` → http://localhost:3000
7. **무료 배포**: GitHub에 푸시 후 Vercel 또는 Cloudflare Pages에서 환경변수 2개 입력하여 배포
