import type { Metadata } from 'next';
import Link from 'next/link';
import PublicShell from '@/components/PublicShell';

export const metadata: Metadata = {
  title: '개인정보처리방침 | 사단법인 한국도시숲진흥협회',
  description: '사단법인 한국도시숲진흥협회 홈페이지 개인정보처리방침 및 개인정보 보호 안내',
};

export default function PrivacyPage() {
  return (
    <PublicShell active="/privacy">
      <main className="mx-auto max-w-4xl space-y-8 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            PRIVACY POLICY
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            개인정보처리방침
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-sol-muted">
            [법인명] (사단법인 한국도시숲진흥협회, 이하 &ldquo;협회&rdquo;)은 「개인정보 보호법」 등 관련 법령에 따라 정보주체의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리하기 위하여 다음과 같이 개인정보처리방침을 수립·공개합니다.
          </p>
        </section>

        <article className="space-y-7 rounded-3xl border border-sol-border bg-sol-surface p-7 text-sm leading-[1.8] text-sol-deep sm:p-10">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제1조 (개인정보의 처리 목적)</h2>
            <p className="text-sol-muted">
              협회는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 별도의 동의를 받는 등 필요한 조치를 이행합니다.
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sol-muted">
              <li>회원 가입 의사 확인, 정·준·후원·명예회원 승인, 5대 전문 분과 배정 및 연회비 관리</li>
              <li>교육·세미나·포럼·워크숍 등 행사 온라인 접수, 참가 확정 안내 및 이수 관리</li>
              <li>협회 게시판 운영, 공지사항 전달 및 회원·시민 문의 응대</li>
              <li>임직원 전자결재 및 비영리 사단법인 운영·회계 관리</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제2조 (수집하는 개인정보의 항목)</h2>
            <ul className="list-disc space-y-1 pl-5 text-sol-muted">
              <li>
                <strong>회원가입:</strong> [필수] 이메일, 비밀번호, 성명, 연락처, 희망 소속 분과, 자격·활동 분야
              </li>
              <li>
                <strong>교육·행사 온라인 접수:</strong> [필수] 성명, 연락처, 이메일, 자격·활동 분야 / [선택] 소속 기관 및 전달사항
              </li>
              <li>
                <strong>서비스 이용 과정 자동 생성 정보:</strong> 접속 로그, 인증 세션 쿠키(로그인 유지 목적)
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제3조 (개인정보의 처리 및 보유 기간)</h2>
            <p className="text-sol-muted">
              협회는 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터 개인정보를 수집 시에 동의 받은 개인정보 보유·이용기간 내에서 개인정보를 처리·보유합니다.
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sol-muted">
              <li><strong>회원 정보:</strong> 회원 탈퇴 시까지 (단, 관련 법령 또는 정관에 따른 보존 의무가 있는 경우 해당 기간 보관)</li>
              <li><strong>교육·행사 신청 내역:</strong> 행사 종료 및 사후 관리 완료 후 1년 (회계·증빙 관련 서류는 관련 법령에 따라 5년)</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제4조 (개인정보의 제3자 제공 및 처리 위탁)</h2>
            <p className="text-sol-muted">
              협회는 정보주체의 동의 또는 법령의 특별한 규정이 있는 경우를 제외하고는 개인정보를 제3자에게 제공하지 않습니다. 시스템 인프라 운영을 위해 아래와 같이 클라우드 서비스를 이용하고 있습니다.
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sol-muted">
              <li>데이터베이스·인증·파일 저장: Supabase (클라우드 데이터베이스 및 인증 인프라)</li>
              <li>웹 애플리케이션 호스팅: Vercel (웹 서비스 전송 및 실행)</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제5조 (정보주체의 권리·의무 및 행사방법)</h2>
            <p className="text-sol-muted">
              정보주체는 협회에 대하여 언제든지 개인정보 열람·정정·삭제·처리정지 요구 등의 권리를 행사할 수 있습니다. 로그인 회원은 마이페이지에서 직접 정보를 수정하거나 교육·행사 신청을 취소할 수 있으며, 회원 탈퇴 및 삭제 요청은 아래 개인정보 보호책임자 또는 사무국을 통해 신청할 수 있습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제6조 (개인정보의 파기 및 안전성 확보조치)</h2>
            <p className="text-sol-muted">
              협회는 개인정보 보유기간의 경과, 처리목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이 해당 개인정보를 파기합니다. 또한 비밀번호 암호화 저장, 행 수준 보안(RLS)을 통한 접근 권한 통제, HTTPS 암호화 통신 등 안전성 확보에 필요한 기술적·관리적 조치를 시행하고 있습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제7조 (개인정보 보호책임자 및 문의처)</h2>
            <div className="rounded-2xl border border-sol-border bg-sol-bg p-4 text-xs leading-relaxed text-sol-deep">
              <p><strong>법인명:</strong> [법인명] (사단법인 한국도시숲진흥협회) / 대표자: [대표자명]</p>
              <p><strong>개인정보 보호책임자:</strong> [개인정보 보호책임자 성명/직책]</p>
              <p><strong>연락처:</strong> 전화 [대표 전화번호] · 이메일 [담당자 이메일]</p>
              <p><strong>주사무소:</strong> [주사무소 상세주소]</p>
            </div>
          </section>

          <section className="space-y-2 border-t border-sol-border pt-5 text-xs text-sol-muted">
            <p><strong>제8조 (시행일)</strong> 본 개인정보처리방침은 [시행일자]부터 시행합니다.</p>
            <p className="pt-2">
              <Link href="/terms" className="font-semibold text-sol-forest hover:underline underline-offset-4">
                이용약관 보기 →
              </Link>
            </p>
          </section>
        </article>
      </main>
    </PublicShell>
  );
}
