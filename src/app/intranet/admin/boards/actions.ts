'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient, createClient } from '@/lib/supabase-server';
import type { BoardType, ReadScope, WriteScope } from '@/lib/boards';

export type BoardAdminResult = { ok: boolean; message: string };

const RESERVED_SLUGS = new Set(['write', 'edit', 'admin', 'new']);
const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;

async function requireAdmin(): Promise<{ userId: string } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  return me?.role === 'admin' ? { userId: user.id } : null;
}

function parseCategories(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}

function parseBoardPayload(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const board_type: BoardType = formData.get('board_type') === 'gallery' ? 'gallery' : 'list';

  const rawRead = String(formData.get('read_scope') ?? 'public');
  const read_scope: ReadScope =
    rawRead === 'member' || rawRead === 'staff' ? rawRead : 'public';

  const rawWrite = String(formData.get('write_scope') ?? 'admin');
  const write_scope: WriteScope =
    rawWrite === 'staff' || rawWrite === 'member' ? rawWrite : 'admin';

  const categories = parseCategories(String(formData.get('categories') ?? ''));
  const sort_order = Number(formData.get('sort_order') ?? 0) || 0;
  const is_active = formData.get('is_active') === 'on' || formData.get('is_active') === 'true';

  return { name, description, board_type, read_scope, write_scope, categories, sort_order, is_active };
}

function revalidateBoardPaths(slug?: string) {
  revalidatePath('/');
  revalidatePath('/membership');
  revalidatePath('/boards');
  revalidatePath('/intranet/admin/boards');
  if (slug) revalidatePath(`/boards/${slug}`);
}

export async function createBoardAction(formData: FormData): Promise<BoardAdminResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const slug = String(formData.get('slug') ?? '').trim().toLowerCase();
  if (!SLUG_RE.test(slug) || RESERVED_SLUGS.has(slug)) {
    return {
      ok: false,
      message: '슬러그는 영문 소문자·숫자·하이픈(-)/밑줄(_) 조합(최대 48자, 예약어 제외)만 가능합니다.',
    };
  }

  const payload = parseBoardPayload(formData);
  if (!payload.name) {
    return { ok: false, message: '게시판 이름을 입력해주세요.' };
  }

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client.from('boards').insert({ slug, ...payload });

  if (error) {
    if (error.code === '23505') {
      return { ok: false, message: `이미 사용 중인 슬러그(${slug})입니다.` };
    }
    if (error.message.includes('boards')) {
      return {
        ok: false,
        message: 'DB에 boards 테이블이 없습니다. supabase/migrations/001_boards.sql을 먼저 실행하세요.',
      };
    }
    return { ok: false, message: `게시판 생성 실패: ${error.message}` };
  }

  revalidateBoardPaths(slug);
  return { ok: true, message: `"${payload.name}" 게시판을 추가했습니다.` };
}

export async function updateBoardAction(formData: FormData): Promise<BoardAdminResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const id = String(formData.get('id') ?? '');
  const slug = String(formData.get('slug') ?? '').trim();
  const payload = parseBoardPayload(formData);

  if (!id) return { ok: false, message: '대상 게시판 ID가 없습니다.' };
  if (!payload.name) return { ok: false, message: '게시판 이름을 입력해주세요.' };

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client.from('boards').update(payload).eq('id', id);

  if (error) {
    return { ok: false, message: `수정 실패: ${error.message}` };
  }

  revalidateBoardPaths(slug);
  return { ok: true, message: `"${payload.name}" 설정을 저장했습니다.` };
}

export async function deleteBoardAction(id: string, slug: string): Promise<BoardAdminResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }
  if (!id) return { ok: false, message: '대상 게시판 ID가 없습니다.' };

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client.from('boards').delete().eq('id', id);

  if (error) {
    return { ok: false, message: `삭제 실패: ${error.message}` };
  }

  revalidateBoardPaths(slug);
  return { ok: true, message: '게시판과 하위 게시글을 삭제했습니다.' };
}
