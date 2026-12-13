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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-4">
        <div>
          <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222]">홈페이지 내용·이미지 관리</h1>
          <p className="mt-1.5 text-[15px] text-[#555e59]">
            공개 홈페이지(첫 화면·협회소개·목적사업·회원·문의·공통 푸터)의 문구와 이미지를 수정하고 즉시 반영합니다.
          </p>
        </div>
        <Link
          href="/intranet/admin"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
        >
          ← 관리자 홈으로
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
