'use server';

import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import {
  canManagePost,
  canReadBoard,
  canWriteBoard,
  isSafeHttpUrl,
  sanitizeAttachments,
  sanitizeExternalLinks,
  type BoardAttachment,
  type ExternalLink,
} from '@/lib/boards';
import { getBoardBySlug, getViewerContext } from '@/lib/boards-server';

export type BoardActionResult = { ok: boolean; message: string; postId?: string };

interface PostPayloadInput {
  slug: string;
  category: string;
  title: string;
  content: string;
  isPinned: boolean;
  thumbnailUrl: string;
  attachments: BoardAttachment[];
  externalLinks: ExternalLink[];
}

function revalidatePostScope(slug: string, postId?: string) {
  revalidatePath('/boards');
  revalidatePath(`/boards/${slug}`);
  if (postId) revalidatePath(`/boards/${slug}/${postId}`);
  if (slug === 'notice') {
    revalidatePath('/');
    revalidatePath('/membership');
  }
}

export async function createPostAction(input: PostPayloadInput): Promise<BoardActionResult> {
  const [board, viewer, auth] = await Promise.all([
    getBoardBySlug(input.slug),
    getViewerContext(),
    requireUser(),
  ]);
  if (!board) return { ok: false, message: '게시판을 찾을 수 없습니다.' };
  if (!auth || !viewer.userId || !canWriteBoard(board, viewer)) {
    return { ok: false, message: '이 게시판에 글을 작성할 권한이 없습니다.' };
  }

  const title = input.title.trim();
  const content = input.content.trim();
  if (!title) return { ok: false, message: '제목을 입력해주세요.' };
  if (!content) return { ok: false, message: '내용을 입력해주세요.' };

  const thumbnail_url =
    input.thumbnailUrl.trim() && isSafeHttpUrl(input.thumbnailUrl)
      ? input.thumbnailUrl.trim()
      : null;
  const is_pinned = (viewer.isStaff || viewer.role === 'admin') && Boolean(input.isPinned);

  const { data, error } = await auth.supabase
    .from('board_posts')
    .insert({
      board_id: board.id,
      category: input.category.trim(),
      title,
      content,
      author_id: viewer.userId,
      author_name: viewer.name,
      is_pinned,
      thumbnail_url,
      attachments: sanitizeAttachments(input.attachments),
      external_links: sanitizeExternalLinks(input.externalLinks),
    })
    .select('id')
    .single();

  if (error || !data) {
    return { ok: false, message: `등록 실패: ${error?.message ?? '알 수 없는 오류'}` };
  }

  revalidatePostScope(board.slug, data.id);
  return { ok: true, message: '게시글을 등록했습니다.', postId: data.id };
}

export async function updatePostAction(
  postId: string,
  input: PostPayloadInput
): Promise<BoardActionResult> {
  const [board, viewer, auth] = await Promise.all([
    getBoardBySlug(input.slug),
    getViewerContext(),
    requireUser(),
  ]);
  if (!board) return { ok: false, message: '게시판을 찾을 수 없습니다.' };
  if (!auth || !viewer.userId) return { ok: false, message: '로그인이 필요합니다.' };

  const { data: existing } = await auth.supabase
    .from('board_posts')
    .select('id, board_id, author_id')
    .eq('id', postId)
    .maybeSingle();

  if (!existing || existing.board_id !== board.id) {
    return { ok: false, message: '게시글을 찾을 수 없습니다.' };
  }
  if (!canManagePost(existing.author_id, viewer)) {
    return { ok: false, message: '수정 권한이 없습니다.' };
  }

  const title = input.title.trim();
  const content = input.content.trim();
  if (!title) return { ok: false, message: '제목을 입력해주세요.' };
  if (!content) return { ok: false, message: '내용을 입력해주세요.' };

  const thumbnail_url =
    input.thumbnailUrl.trim() && isSafeHttpUrl(input.thumbnailUrl)
      ? input.thumbnailUrl.trim()
      : null;
  const is_pinned = (viewer.isStaff || viewer.role === 'admin') && Boolean(input.isPinned);

  const { error } = await auth.supabase
    .from('board_posts')
    .update({
      category: input.category.trim(),
      title,
      content,
      is_pinned,
      thumbnail_url,
      attachments: sanitizeAttachments(input.attachments),
      external_links: sanitizeExternalLinks(input.externalLinks),
      updated_at: new Date().toISOString(),
    })
    .eq('id', postId);

  if (error) {
    return { ok: false, message: `수정 실패: ${error.message}` };
  }

  revalidatePostScope(board.slug, postId);
  return { ok: true, message: '게시글을 수정했습니다.', postId };
}

export async function deletePostAction(slug: string, postId: string): Promise<BoardActionResult> {
  const [board, viewer, auth] = await Promise.all([
    getBoardBySlug(slug),
    getViewerContext(),
    requireUser(),
  ]);
  if (!board) return { ok: false, message: '게시판을 찾을 수 없습니다.' };
  if (!auth || !viewer.userId) return { ok: false, message: '로그인이 필요합니다.' };

  const { data: existing } = await auth.supabase
    .from('board_posts')
    .select('id, board_id, author_id, thumbnail_url, attachments')
    .eq('id', postId)
    .maybeSingle();

  if (!existing || existing.board_id !== board.id) {
    return { ok: false, message: '게시글을 찾을 수 없습니다.' };
  }
  if (!canManagePost(existing.author_id, viewer)) {
    return { ok: false, message: '삭제 권한이 없습니다.' };
  }

  const { error } = await auth.supabase.from('board_posts').delete().eq('id', postId);
  if (error) {
    return { ok: false, message: `삭제 실패: ${error.message}` };
  }

  // Storage 파일 정리 (실패해도 게시글 삭제는 유지)
  const pathsToRemove = sanitizeAttachments(existing.attachments)
    .map((a) => a.path)
    .filter(Boolean);
  const thumbMarker = '/storage/v1/object/public/board-files/';
  if (typeof existing.thumbnail_url === 'string' && existing.thumbnail_url.includes(thumbMarker)) {
    const thumbPath = existing.thumbnail_url.split(thumbMarker)[1]?.split('?')[0];
    if (thumbPath) pathsToRemove.push(decodeURIComponent(thumbPath));
  }
  if (pathsToRemove.length > 0) {
    await auth.supabase.storage.from('board-files').remove(pathsToRemove).catch(() => null);
  }

  revalidatePostScope(board.slug, postId);
  return { ok: true, message: '게시글을 삭제했습니다.' };
}

export async function createCommentAction(
  slug: string,
  postId: string,
  rawContent: string
): Promise<BoardActionResult> {
  const [board, viewer, auth] = await Promise.all([
    getBoardBySlug(slug),
    getViewerContext(),
    requireUser(),
  ]);
  if (!board || !canReadBoard(board, viewer)) {
    return { ok: false, message: '게시판 접근 권한이 없습니다.' };
  }
  if (!auth || !viewer.userId) {
    return { ok: false, message: '로그인 후 댓글을 작성할 수 있습니다.' };
  }

  const content = rawContent.trim();
  if (!content) return { ok: false, message: '댓글 내용을 입력해주세요.' };

  const { error } = await auth.supabase.from('board_comments').insert({
    post_id: postId,
    author_id: viewer.userId,
    author_name: viewer.name,
    content,
  });

  if (error) {
    return { ok: false, message: `댓글 등록 실패: ${error.message}` };
  }

  revalidatePath(`/boards/${slug}/${postId}`);
  return { ok: true, message: '댓글이 등록되었습니다.' };
}

export async function deleteCommentAction(
  slug: string,
  postId: string,
  commentId: string
): Promise<BoardActionResult> {
  const [viewer, auth] = await Promise.all([getViewerContext(), requireUser()]);
  if (!auth || !viewer.userId) return { ok: false, message: '로그인이 필요합니다.' };

  const { data: comment } = await auth.supabase
    .from('board_comments')
    .select('id, author_id')
    .eq('id', commentId)
    .maybeSingle();

  if (!comment) return { ok: false, message: '댓글을 찾을 수 없습니다.' };
  if (!canManagePost(comment.author_id, viewer)) {
    return { ok: false, message: '댓글 삭제 권한이 없습니다.' };
  }

  const { error } = await auth.supabase.from('board_comments').delete().eq('id', commentId);
  if (error) return { ok: false, message: `댓글 삭제 실패: ${error.message}` };

  revalidatePath(`/boards/${slug}/${postId}`);
  return { ok: true, message: '댓글을 삭제했습니다.' };
}
