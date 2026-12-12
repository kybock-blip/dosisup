import { redirect } from 'next/navigation';
import PublicShell from '@/components/PublicShell';
import SignupForm from '@/components/SignupForm';
import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export default async function SignupPage() {
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect('/mypage');
  }

  return (
    <PublicShell active="/membership">
      <main className="mx-auto max-w-3xl space-y-6 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-9">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            MEMBERSHIP SIGNUP
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep">
            협회 회원 가입 신청
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-sol-muted">
            산림 분야 전문가와 도시숲 보전에 뜻을 함께하는 분들의 가입을 환영합니다.
          </p>
        </section>

        <SignupForm />
      </main>
    </PublicShell>
  );
}
