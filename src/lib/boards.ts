export type BoardType = 'list' | 'gallery';
export type ReadScope = 'public' | 'member' | 'staff';
export type WriteScope = 'admin' | 'staff' | 'member';

export interface BoardAttachment {
  name: string;
  path: string;
  url: string;
  size: number;
}

export interface ExternalLink {
  label: string;
  url: string;
}

export interface Board {
  id: string;
  slug: string;
  name: string;
  description: string;
  board_type: BoardType;
  read_scope: ReadScope;
  write_scope: WriteScope;
  categories: string[];
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface BoardPostListItem {
  id: string;
  board_id: string;
  category: string;
  title: string;
  author_id: string | null;
  author_name: string;
  is_pinned: boolean;
  view_count: number;
  thumbnail_url: string | null;
  attachments: BoardAttachment[];
  external_links: ExternalLink[];
  created_at: string;
  updated_at: string;
}

export interface BoardPost extends BoardPostListItem {
  content: string;
}

export interface BoardComment {
  id: string;
  post_id: string;
  author_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
}

export interface ViewerContext {
  userId: string | null;
  name: string;
  role: 'member' | 'admin' | null;
  isStaff: boolean;
}

export const BOARD_TYPE_LABEL: Record<BoardType, string> = {
  list: '목록형',
  gallery: '갤러리형',
};

export const READ_SCOPE_LABEL: Record<ReadScope, string> = {
  public: '전체 공개',
  member: '로그인 회원',
  staff: '임직원 전용',
};

export const WRITE_SCOPE_LABEL: Record<WriteScope, string> = {
  admin: '관리자만',
  staff: '임직원',
  member: '로그인 회원',
};

export const PAGE_SIZE = 20;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function canReadBoard(board: Pick<Board, 'is_active' | 'read_scope'>, viewer: ViewerContext): boolean {
  if (viewer.role === 'admin') return true;
  if (!board.is_active) return false;
  if (board.read_scope === 'public') return true;
  if (board.read_scope === 'member') return Boolean(viewer.userId);
  return viewer.isStaff;
}

export function canWriteBoard(board: Pick<Board, 'is_active' | 'write_scope'>, viewer: ViewerContext): boolean {
  if (!viewer.userId) return false;
  if (viewer.role === 'admin') return true;
  if (!board.is_active) return false;
  if (board.write_scope === 'member') return true;
  if (board.write_scope === 'staff') return viewer.isStaff;
  return false;
}

export function canManagePost(authorId: string | null, viewer: ViewerContext): boolean {
  if (!viewer.userId) return false;
  return viewer.role === 'admin' || (Boolean(authorId) && authorId === viewer.userId);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeAttachments(input: unknown): BoardAttachment[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object')
    .map((x) => ({
      name: String(x.name ?? '').trim(),
      path: String(x.path ?? '').trim(),
      url: String(x.url ?? '').trim(),
      size: Number(x.size) || 0,
    }))
    .filter((x) => x.name && isSafeHttpUrl(x.url));
}

export function sanitizeExternalLinks(input: unknown): ExternalLink[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object')
    .map((x) => ({
      label: String(x.label ?? '').trim(),
      url: String(x.url ?? '').trim(),
    }))
    .filter((x) => x.url && isSafeHttpUrl(x.url))
    .map((x) => ({ label: x.label || x.url, url: x.url }));
}

export function escapePostgrestSearch(term: string): string {
  return term.replace(/[,%()]/g, ' ').trim();
}
