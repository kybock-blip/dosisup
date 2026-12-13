'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import {
  createCommentAction,
  deleteCommentAction,
  deletePostAction,
} from '@/app/boards/actions';
import { canManagePost, type BoardComment, type ViewerContext } from '@/lib/boards';
import { formatDate } from '@/lib/types';

export function PostViewCounter({ postId }: { postId: string }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    const supabase = createClient();
    void supabase.rpc('increment_post_view', { p_post_id: postId });
  }, [postId]);

  return null;
}

export function PostDeleteButton({ slug, postId }: { slug: string; postId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function handleDelete() {
    if (!window.confirm('이 게시글을 삭제하시겠습니까? 삭제 후 복구할 수 없습니다.')) return;
    setError('');
    startTransition(async () => {
      const res = await deletePostAction(slug, postId);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      router.push(`/boards/${slug}`);
      router.refresh();
    });
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#9e2a2b] bg-white px-4 text-[14px] font-semibold text-[#9e2a2b] transition-colors hover:bg-[#fbeaea] disabled:opacity-50"
      >
        {isPending ? '삭제 중...' : '삭제'}
      </button>
      {error && <span className="text-[14px] text-[#9e2a2b]">{error}</span>}
    </div>
  );
}

export function BoardCommentsSection({
  slug,
  postId,
  comments,
  viewer,
}: {
  slug: string;
  postId: string;
  comments: BoardComment[];
  viewer: ViewerContext;
}) {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setFeedback('');
    startTransition(async () => {
      const res = await createCommentAction(slug, postId, content);
      if (!res.ok) {
        setFeedback(res.message);
        return;
      }
      setContent('');
      router.refresh();
    });
  }

  function handleDeleteComment(commentId: string) {
    if (!window.confirm('댓글을 삭제하시겠습니까?')) return;
    setFeedback('');
    startTransition(async () => {
      const res = await deleteCommentAction(slug, postId, commentId);
      if (!res.ok) {
        setFeedback(res.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <section className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8">
      <h2 className="border-b border-[#d8ddd9] pb-3 text-[18px] font-bold text-[#222222]">
        댓글 <span className="font-mono text-[#1b4d35]">{comments.length}</span>
      </h2>

      {comments.length === 0 ? (
        <p className="mt-4 text-[15px] text-[#555e59]">등록된 댓글이 없습니다.</p>
      ) : (
        <ul className="divide-y divide-[#d8ddd9]">
          {comments.map((c) => {
            const canDelete = canManagePost(c.author_id, viewer);
            return (
              <li key={c.id} className="py-4">
                <div className="flex items-center justify-between gap-2 text-[14px]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#222222]">
                      {c.author_name || '회원'}
                    </span>
                    <span className="font-mono text-[#555e59] tabular-nums">
                      {formatDate(c.created_at)}
                    </span>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDeleteComment(c.id)}
                      className="min-h-[44px] px-2 text-[14px] font-semibold text-[#9e2a2b] hover:underline disabled:opacity-50"
                    >
                      삭제
                    </button>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-wrap text-[16px] leading-[1.7] text-[#222222]">
                  {c.content}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {viewer.userId ? (
        <form onSubmit={handleSubmit} className="mt-6 space-y-3 border-t border-[#d8ddd9] pt-5">
          <label htmlFor="comment-input" className="block text-[14px] font-semibold text-[#222222]">
            댓글 작성 ({viewer.name})
          </label>
          <textarea
            id="comment-input"
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="의견을 입력하세요"
            className="w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2.5 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
          />
          {feedback && (
            <p role="alert" className="text-[14px] text-[#9e2a2b]">
              {feedback}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
            >
              {isPending ? '등록 중...' : '댓글 등록'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#d8ddd9] bg-white px-4 py-3 text-[15px] text-[#555e59]">
          <span>댓글을 작성하려면 로그인이 필요합니다.</span>
          <Link
            href={`/login?next=/boards/${slug}/${postId}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white hover:bg-[#143b28]"
          >
            로그인하기
          </Link>
        </div>
      )}
    </section>
  );
}
