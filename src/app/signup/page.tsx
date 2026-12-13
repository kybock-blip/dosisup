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
      <main>
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[800px] px-4 sm:px-8">
            <h1 className="text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
              협회 회원 가입 신청
            </h1>
            <p className="mt-4 text-[16px] leading-[1.7] text-[#555e59]">
              산림 분야 전문가와 도시숲 보전에 뜻을 함께하는 분들의 가입을 환영합니다.
            </p>
          </div>
        </section>

        <section className="bg-[#f6f7f6] py-12 sm:py-16">
          <div className="mx-auto max-w-[800px] px-4 sm:px-8">
            <SignupForm />
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
