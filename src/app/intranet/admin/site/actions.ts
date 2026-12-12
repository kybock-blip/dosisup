'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient, createClient } from '@/lib/supabase-server';
import type { SiteContent, SiteSectionKey } from '@/lib/site-content';

export type CmsActionResult = { ok: boolean; message: string };
export type UploadImageResult = { ok: boolean; url?: string; message: string };

const PUBLIC_PATHS = ['/', '/about', '/programs', '/membership', '/ci', '/intranet/admin/site'];

async function requireAdmin(): Promise<{ userId: string } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: me } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  return me?.role === 'admin' ? { userId: user.id } : null;
}

function revalidateAllPublic() {
  for (const p of PUBLIC_PATHS) revalidatePath(p);
}

export async function saveSiteSectionAction<K extends SiteSectionKey>(
  section: K,
  data: SiteContent[K]
): Promise<CmsActionResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client.from('site_contents').upsert(
    {
      section,
      data,
      updated_at: new Date().toISOString(),
      updated_by: me.userId,
    },
    { onConflict: 'section' }
  );

  if (error) {
    if (error.message.includes('site_contents')) {
      return {
        ok: false,
        message:
          'DB에 site_contents 테이블이 아직 생성되지 않았습니다. supabase/cms_schema.sql을 Supabase SQL Editor에서 먼저 실행해 주세요.',
      };
    }
    return { ok: false, message: `저장 실패: ${error.message}` };
  }

  revalidateAllPublic();
  return { ok: true, message: '저장되었습니다. 홈페이지에 즉시 반영됩니다.' };
}

export async function resetSiteSectionAction(section: SiteSectionKey): Promise<CmsActionResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client.from('site_contents').delete().eq('section', section);

  if (error) {
    if (error.message.includes('site_contents')) {
      return {
        ok: false,
        message:
          'DB에 site_contents 테이블이 아직 생성되지 않았습니다. supabase/cms_schema.sql을 Supabase SQL Editor에서 먼저 실행해 주세요.',
      };
    }
    return { ok: false, message: `초기화 실패: ${error.message}` };
  }

  revalidateAllPublic();
  return { ok: true, message: '해당 섹션을 기본값으로 초기화했습니다.' };
}

export async function uploadSiteImageAction(formData: FormData): Promise<UploadImageResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: '업로드할 이미지 파일을 선택해주세요.' };
  }
  if (!file.type.startsWith('image/')) {
    return { ok: false, message: '이미지 파일만 업로드할 수 있습니다.' };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, message: '이미지 파일 크기는 5MB 이하만 가능합니다.' };
  }

  const rawSlot = String(formData.get('slot') ?? 'img');
  const slot = rawSlot.replace(/[^a-z0-9_-]/gi, '') || 'img';
  const rawExt = (file.name.split('.').pop() ?? '').toLowerCase();
  const ext = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(rawExt) ? rawExt : 'png';
  const path = `${slot}/${Date.now()}.${ext}`;

  const client = createAdminClient() ?? (await createClient());
  const bytes = Buffer.from(await file.arrayBuffer());

  const { error } = await client.storage.from('site-assets').upload(path, bytes, {
    contentType: file.type,
    upsert: true,
  });

  if (error) {
    return {
      ok: false,
      message: `이미지 업로드 실패: ${error.message} (supabase/cms_schema.sql 실행 여부를 확인하세요.)`,
    };
  }

  const { data } = client.storage.from('site-assets').getPublicUrl(path);
  return {
    ok: true,
    url: data.publicUrl,
    message: '이미지가 업로드되었습니다. 아래 "변경사항 저장"을 눌러 반영하세요.',
  };
}
