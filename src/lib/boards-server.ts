import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';
import type { Board, ViewerContext } from '@/lib/boards';

export interface HomeNoticeItem {
  id: string;
  title: string;
  content?: string;
  category?: string;
  is_pinned?: boolean;
  created_at: string;
  source: 'board' | 'legacy';
}

export async function getViewerContext(): Promise<ViewerContext> {
  if (!hasSupabaseEnv()) {
    return { userId: null, name: '', role: null, isStaff: false };
  }
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { userId: null, name: '', role: null, isStaff: false };

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    const p = profile as { name?: string; role?: 'member' | 'admin'; is_staff?: boolean } | null;
    // 3단계에서 profiles.is_staff 컬럼이 추가되기 전에는 등록된 profile을 staff로 취급
    const isStaff = p ? (typeof p.is_staff === 'boolean' ? p.is_staff : true) : false;

    return {
      userId: user.id,
      name: p?.name || user.email?.split('@')[0] || '회원',
      role: p?.role ?? 'member',
      isStaff,
    };
  } catch {
    return { userId: null, name: '', role: null, isStaff: false };
  }
}

export async function getActiveBoards(): Promise<Board[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('boards')
      .select('id, slug, name, description, board_type, read_scope, write_scope, categories, sort_order, is_active, created_at')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });
    if (error || !data) return [];
    return data as Board[];
  } catch {
    return [];
  }
}

export async function getBoardBySlug(slug: string): Promise<Board | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('boards')
      .select('id, slug, name, description, board_type, read_scope, write_scope, categories, sort_order, is_active, created_at')
      .eq('slug', slug)
      .maybeSingle();
    if (error || !data) return null;
    return data as Board;
  } catch {
    return null;
  }
}

export async function getLatestNoticePosts(limit = 5): Promise<HomeNoticeItem[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createClient();
    const { data: board, error: boardErr } = await supabase
      .from('boards')
      .select('id')
      .eq('slug', 'notice')
      .eq('is_active', true)
      .maybeSingle();

    if (!boardErr && board) {
      const { data: posts, error: postErr } = await supabase
        .from('board_posts')
        .select('id, title, category, is_pinned, created_at')
        .eq('board_id', board.id)
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (!postErr && posts) {
        return posts.map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category || undefined,
          is_pinned: Boolean(p.is_pinned),
          created_at: p.created_at,
          source: 'board' as const,
        }));
      }
    }

    // 마이그레이션 적용 전에는 기존 notices 테이블로 폴백
    const { data: legacy } = await supabase
      .from('notices')
      .select('id, title, content, created_at')
      .eq('is_public', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    return (legacy ?? []).map((n) => ({
      id: n.id,
      title: n.title,
      content: n.content,
      created_at: n.created_at,
      source: 'legacy' as const,
    }));
  } catch {
    return [];
  }
}
