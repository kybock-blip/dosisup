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
        className="rounded-full border border-sol-crimson/40 bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-crimson transition-colors hover:bg-sol-crimson-soft disabled:opacity-50"
      >
        {isPending ? '삭제 중...' : '삭제'}
      </button>
      {error && <span className="text-xs text-sol-crimson">{error}</span>}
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
    <section className="rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-sol-deep">
          댓글 <span className="font-mono text-sol-forest">{comments.length}</span>
        </h2>
      </div>

      {comments.length === 0 ? (
        <p className="mt-4 text-sm text-sol-muted">첫 번째 댓글을 남겨보세요.</p>
      ) : (
        <ul className="mt-4 divide-y divide-sol-border">
          {comments.map((c) => {
            const canDelete = canManagePost(c.author_id, viewer);
            return (
              <li key={c.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sol-deep">
                      {c.author_name || '회원'}
                    </span>
                    <span className="font-mono text-sol-muted tabular-nums">
                      {formatDate(c.created_at)}
                    </span>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDeleteComment(c.id)}
                      className="text-xs font-semibold text-sol-crimson hover:underline disabled:opacity-50"
                    >
                      삭제
                    </button>
                  )}
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-sol-deep/90">
                  {c.content}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      {viewer.userId ? (
        <form onSubmit={handleSubmit} className="mt-6 space-y-3 border-t border-sol-border pt-5">
          <label htmlFor="comment-input" className="block text-xs font-semibold text-sol-muted">
            댓글 작성 ({viewer.name})
          </label>
          <textarea
            id="comment-input"
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="의견을 입력하세요"
            className="w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
          />
          {feedback && (
            <p role="alert" className="text-xs text-sol-crimson">
              {feedback}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
            >
              {isPending ? '등록 중...' : '댓글 등록'}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sol-border bg-sol-bg px-4 py-3 text-xs text-sol-muted">
          <span>댓글을 작성하려면 로그인이 필요합니다.</span>
          <Link
            href={`/login?next=/boards/${slug}/${postId}`}
            className="rounded-full bg-sol-forest px-4 py-1.5 font-semibold text-sol-surface hover:bg-sol-deep"
          >
            로그인하기
          </Link>
        </div>
      )}
    </section>
  );
}
