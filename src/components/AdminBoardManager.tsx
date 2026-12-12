'use client';

import { useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  createBoardAction,
  deleteBoardAction,
  updateBoardAction,
  type BoardAdminResult,
} from '@/app/intranet/admin/boards/actions';
import {
  BOARD_TYPE_LABEL,
  READ_SCOPE_LABEL,
  WRITE_SCOPE_LABEL,
  type Board,
} from '@/lib/boards';

interface Props {
  boards: Board[];
  postCounts: Record<string, number>;
  boardsTableReady: boolean;
}

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export default function AdminBoardManager({ boards, postCounts, boardsTableReady }: Props) {
  const router = useRouter();
  const createFormRef = useRef<HTMLFormElement>(null);
  const [feedback, setFeedback] = useState<BoardAdminResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await createBoardAction(formData);
      setFeedback(res);
      if (res.ok) {
        createFormRef.current?.reset();
        router.refresh();
      }
    });
  }

  function handleUpdate(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateBoardAction(formData);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function handleDelete(b: Board) {
    const count = postCounts[b.id] ?? 0;
    const msg =
      count > 0
        ? `"${b.name}" 게시판과 포함된 게시글 ${count}건을 모두 삭제하시겠습니까? 복구할 수 없습니다.`
        : `"${b.name}" 게시판을 삭제하시겠습니까?`;
    if (!window.confirm(msg)) return;

    setFeedback(null);
    startTransition(async () => {
      const res = await deleteBoardAction(b.id, b.slug);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {!boardsTableReady && (
        <div
          role="status"
          className="rounded-2xl border border-sol-amber/30 bg-sol-sun-soft p-4 text-xs leading-relaxed text-sol-amber"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/001_boards.sql</code>을 실행하면 기본 게시판 4종 생성 및 기존
          공지사항 이관이 완료됩니다.
        </div>
      )}

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`rounded-2xl border px-4 py-2.5 text-sm ${
            feedback.ok
              ? 'border-sol-forest/30 bg-sol-mint/35 text-sol-deep'
              : 'border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson'
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* 신규 게시판 신설 */}
      <section className="rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <h2 className="text-lg font-bold text-sol-deep">새 게시판 추가</h2>
        <p className="mt-1 text-xs text-sol-muted">
          슬러그는 URL 경로(<code>/boards/슬러그</code>)로 사용되며 생성 후에는 변경되지 않습니다.
        </p>

        <form ref={createFormRef} action={handleCreate} className="mt-5 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label htmlFor="new-slug" className="block text-xs font-semibold text-sol-muted">
              슬러그 (영문 소문자·숫자·-)
            </label>
            <input
              id="new-slug"
              name="slug"
              type="text"
              required
              pattern="[a-z0-9][a-z0-9_-]{0,47}"
              placeholder="예: press"
              className={INPUT_CLS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-name" className="block text-xs font-semibold text-sol-muted">
              게시판 이름
            </label>
            <input
              id="new-name"
              name="name"
              type="text"
              required
              placeholder="예: 보도자료"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="new-type" className="block text-xs font-semibold text-sol-muted">
              유형
            </label>
            <select id="new-type" name="board_type" defaultValue="list" className={INPUT_CLS}>
              <option value="list">{BOARD_TYPE_LABEL.list}</option>
              <option value="gallery">{BOARD_TYPE_LABEL.gallery}</option>
            </select>
          </div>
          <div>
            <label htmlFor="new-order" className="block text-xs font-semibold text-sol-muted">
              노출 순서
            </label>
            <input
              id="new-order"
              name="sort_order"
              type="number"
              defaultValue={boards.length + 1}
              className={INPUT_CLS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="new-read" className="block text-xs font-semibold text-sol-muted">
              열람 권한
            </label>
            <select id="new-read" name="read_scope" defaultValue="public" className={INPUT_CLS}>
              <option value="public">{READ_SCOPE_LABEL.public}</option>
              <option value="member">{READ_SCOPE_LABEL.member}</option>
              <option value="staff">{READ_SCOPE_LABEL.staff}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-write" className="block text-xs font-semibold text-sol-muted">
              작성 권한
            </label>
            <select id="new-write" name="write_scope" defaultValue="staff" className={INPUT_CLS}>
              <option value="admin">{WRITE_SCOPE_LABEL.admin}</option>
              <option value="staff">{WRITE_SCOPE_LABEL.staff}</option>
              <option value="member">{WRITE_SCOPE_LABEL.member}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-cats" className="block text-xs font-semibold text-sol-muted">
              말머리 (쉼표 구분)
            </label>
            <input
              id="new-cats"
              name="categories"
              type="text"
              placeholder="예: 보도자료, 언론기고"
              className={INPUT_CLS}
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="new-desc" className="block text-xs font-semibold text-sol-muted">
              설명
            </label>
            <input
              id="new-desc"
              name="description"
              type="text"
              placeholder="게시판 상단에 표시될 안내 문구"
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-end justify-between gap-3 sm:col-span-2">
            <label className="inline-flex items-center gap-2 pb-2 text-xs font-semibold text-sol-deep">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
                className="h-4 w-4 accent-sol-forest"
              />
              공개 노출
            </label>
            <button
              type="submit"
              disabled={isPending || !boardsTableReady}
              className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
            >
              {isPending ? '처리 중...' : '+ 게시판 추가'}
            </button>
          </div>
        </form>
      </section>

      {/* 기존 게시판 목록 및 수정 */}
      <section className="space-y-4 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-sol-deep">등록된 게시판 ({boards.length}개)</h2>
        </div>

        {boards.length === 0 ? (
          <p className="rounded-2xl border border-sol-border bg-sol-bg p-6 text-sm text-sol-muted">
            등록된 게시판이 없습니다.
          </p>
        ) : (
          <div className="space-y-4">
            {boards.map((b) => {
              const count = postCounts[b.id] ?? 0;
              return (
                <div
                  key={b.id}
                  className={`rounded-2xl border p-5 ${
                    b.is_active
                      ? 'border-sol-border bg-sol-bg/60'
                      : 'border-sol-amber/40 bg-sol-sun-soft/30'
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-sol-border/70 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-sol-recess px-2.5 py-0.5 font-mono text-xs font-semibold text-sol-forest">
                        /boards/{b.slug}
                      </span>
                      <span className="font-mono text-xs text-sol-muted tabular-nums">
                        게시글 {count}건
                      </span>
                      {!b.is_active && (
                        <span className="rounded-full bg-sol-sun-soft px-2.5 py-0.5 text-[11px] font-semibold text-sol-amber">
                          숨김 상태
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/boards/${b.slug}`}
                        className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
                      >
                        바로가기 ↗
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(b)}
                        className="text-xs font-semibold text-sol-crimson hover:underline underline-offset-4 disabled:opacity-50"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  <form action={handleUpdate} className="grid gap-3 sm:grid-cols-6">
                    <input type="hidden" name="id" value={b.id} />
                    <input type="hidden" name="slug" value={b.slug} />

                    <div className="sm:col-span-2">
                      <label htmlFor={`b-name-${b.id}`} className="block text-xs font-semibold text-sol-muted">
                        이름
                      </label>
                      <input
                        id={`b-name-${b.id}`}
                        name="name"
                        required
                        defaultValue={b.name}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label htmlFor={`b-type-${b.id}`} className="block text-xs font-semibold text-sol-muted">
                        유형
                      </label>
                      <select
                        id={`b-type-${b.id}`}
                        name="board_type"
                        defaultValue={b.board_type}
                        className={INPUT_CLS}
                      >
                        <option value="list">{BOARD_TYPE_LABEL.list}</option>
                        <option value="gallery">{BOARD_TYPE_LABEL.gallery}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`b-read-${b.id}`} className="block text-xs font-semibold text-sol-muted">
                        열람 권한
                      </label>
                      <select
                        id={`b-read-${b.id}`}
                        name="read_scope"
                        defaultValue={b.read_scope}
                        className={INPUT_CLS}
                      >
                        <option value="public">{READ_SCOPE_LABEL.public}</option>
                        <option value="member">{READ_SCOPE_LABEL.member}</option>
                        <option value="staff">{READ_SCOPE_LABEL.staff}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`b-write-${b.id}`} className="block text-xs font-semibold text-sol-muted">
                        작성 권한
                      </label>
                      <select
                        id={`b-write-${b.id}`}
                        name="write_scope"
                        defaultValue={b.write_scope}
                        className={INPUT_CLS}
                      >
                        <option value="admin">{WRITE_SCOPE_LABEL.admin}</option>
                        <option value="staff">{WRITE_SCOPE_LABEL.staff}</option>
                        <option value="member">{WRITE_SCOPE_LABEL.member}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`b-order-${b.id}`} className="block text-xs font-semibold text-sol-muted">
                        순서
                      </label>
                      <input
                        id={`b-order-${b.id}`}
                        name="sort_order"
                        type="number"
                        defaultValue={b.sort_order}
                        className={INPUT_CLS}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor={`b-cats-${b.id}`} className="block text-xs font-semibold text-sol-muted">
                        말머리 (쉼표 구분)
                      </label>
                      <input
                        id={`b-cats-${b.id}`}
                        name="categories"
                        defaultValue={(b.categories ?? []).join(', ')}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor={`b-desc-${b.id}`} className="block text-xs font-semibold text-sol-muted">
                        설명
                      </label>
                      <input
                        id={`b-desc-${b.id}`}
                        name="description"
                        defaultValue={b.description}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="flex items-end justify-between gap-2 sm:col-span-2">
                      <label className="inline-flex items-center gap-2 pb-2 text-xs font-semibold text-sol-deep">
                        <input
                          type="checkbox"
                          name="is_active"
                          defaultChecked={b.is_active}
                          className="h-4 w-4 accent-sol-forest"
                        />
                        공개 노출
                      </label>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="rounded-full bg-sol-forest px-4 py-1.5 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
                      >
                        저장
                      </button>
                    </div>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
