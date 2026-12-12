import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import { DEFAULT_SITE_CONTENT, getSiteContent } from '@/lib/site-content';
import SiteContentEditor from '@/components/SiteContentEditor';

export const dynamic = 'force-dynamic';

export default async function AdminSitePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const [{ error: tableErr }, initialContent] = await Promise.all([
    supabase.from('site_contents').select('section').limit(1),
    getSiteContent(),
  ]);

  const cmsTableReady = !tableErr;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            SITE CONTENT MANAGEMENT
          </p>
          <h1 className="mt-1 text-2xl font-bold text-sol-deep">홈페이지 내용·이미지 관리</h1>
          <p className="mt-1 text-xs text-sol-muted">
            공개 홈페이지(메인·협회소개·주요사업·회원안내·공통 푸터)의 문구와 이미지를 수정하고 즉시 반영합니다.
          </p>
        </div>
        <Link
          href="/intranet/admin"
          className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
        >
          ← 임직원·공지 관리로
        </Link>
      </div>

      <SiteContentEditor
        initialContent={initialContent}
        defaultContent={DEFAULT_SITE_CONTENT}
        cmsTableReady={cmsTableReady}
      />
    </div>
  );
}
