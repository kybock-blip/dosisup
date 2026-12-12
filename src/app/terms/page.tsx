import type { Metadata } from 'next';
import Link from 'next/link';
import PublicShell from '@/components/PublicShell';

export const metadata: Metadata = {
  title: '이용약관 | 사단법인 한국도시숲진흥협회',
  description: '사단법인 한국도시숲진흥협회 홈페이지 서비스 이용약관',
};

export default function TermsPage() {
  return (
    <PublicShell active="/terms">
      <main className="mx-auto max-w-4xl space-y-8 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            TERMS OF SERVICE
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            이용약관
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-sol-muted">
            본 약관은 [법인명] (사단법인 한국도시숲진흥협회, 이하 &ldquo;협회&rdquo;)이 운영하는 홈페이지 및 회원 서비스의 이용 조건과 절차, 협회와 이용자의 권리·의무를 규정합니다.
          </p>
        </section>

        <article className="space-y-7 rounded-3xl border border-sol-border bg-sol-surface p-7 text-sm leading-[1.8] text-sol-deep sm:p-10">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제1조 (목적)</h2>
            <p className="text-sol-muted">
              본 약관은 협회가 제공하는 공지·자료실·분과 소식 게시판, 교육·행사 온라인 접수, 회원 마이페이지 등 홈페이지 제반 서비스의 이용에 관한 기본 사항을 정함을 목적으로 합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제2조 (회원 가입 및 승인)</h2>
            <p className="text-sol-muted">
              홈페이지 회원가입 신청자는 본 약관과 개인정보처리방침에 동의하고 정해진 가입 양식을 작성하여 신청합니다. 최초 가입 시 &ldquo;승인대기&rdquo; 상태로 등록되며, 협회 정관 및 이사회 기준에 따른 확인·승인 절차를 거쳐 정회원·준회원·후원회원·명예회원 등의 등급이 부여됩니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제3조 (회원의 의무 및 계정 관리)</h2>
            <ul className="list-disc space-y-1 pl-5 text-sol-muted">
              <li>이용자는 가입 신청 또는 교육·행사 접수 시 사실에 부합하는 정보를 기재하여야 합니다.</li>
              <li>계정 및 비밀번호 관리 책임은 회원 본인에게 있으며, 제3자에게 양도하거나 대여할 수 없습니다.</li>
              <li>이용자는 협회 및 타인의 권리·명예를 침해하거나 허위 정보를 유포하는 행위를 하여서는 안 됩니다.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제4조 (교육·행사 온라인 접수 및 취소)</h2>
            <p className="text-sol-muted">
              교육·행사는 공고된 접수 기간 및 정원 범위 내에서 선착순 또는 심사 기준으로 접수·확정됩니다. 부득이하게 참여가 어려운 경우 마이페이지 또는 사무국 연락을 통해 사전에 신청을 취소하여야 합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제5조 (게시물의 관리 및 저작권)</h2>
            <p className="text-sol-muted">
              이용자가 게시판에 작성한 게시물·댓글이 법령 위반, 타인의 권리 침해, 영리 목적 광고 등에 해당하는 경우 협회는 사전 통지 없이 삭제하거나 비공개 처리할 수 있습니다. 협회가 작성한 자료, CI 심볼, 로고 및 홈페이지 콘텐츠의 저작권은 협회에 귀속되며, 사전 허락 없이 무단 복제·배포할 수 없습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제6조 (서비스의 변경 및 중단)</h2>
            <p className="text-sol-muted">
              협회는 시스템 점검, 보안 업데이트, 천재지변 등 불가피한 사유가 있는 경우 서비스의 전부 또는 일부를 일시 중단할 수 있습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-sol-deep">제7조 (면책 및 관할)</h2>
            <p className="text-sol-muted">
              협회는 무료로 제공하는 홈페이지 서비스 이용과 관련하여 협회의 고의 또는 중대한 과실이 없는 한 손해배상 책임을 지지 않습니다. 서비스 이용과 관련한 분쟁에 대하여는 대한민국 법령을 적용하며 협회 주사무소 소재지 관할 법원을 전속 관할로 합니다.
            </p>
          </section>

          <section className="space-y-2 border-t border-sol-border pt-5 text-xs text-sol-muted">
            <p>
              <strong>부칙</strong> 본 약관은 [시행일자]부터 시행합니다. (문의: [담당자 이메일])
            </p>
            <p className="pt-2">
              <Link href="/privacy" className="font-semibold text-sol-forest hover:underline underline-offset-4">
                개인정보처리방침 보기 →
              </Link>
            </p>
          </section>
        </article>
      </main>
    </PublicShell>
  );
}
