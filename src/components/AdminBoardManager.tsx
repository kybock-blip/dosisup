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
  'mt-1 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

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
          className="rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] p-4 text-[14px] leading-relaxed text-[#7a4f0b]"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/001_boards.sql</code>을 실행하면 기본 게시판 4종 생성 및 기존
          공지사항 이관이 완료됩니다.
        </div>
      )}

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`rounded-[4px] border px-4 py-3 text-[15px] ${
            feedback.ok
              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#222222]'
              : 'border-[#9e2a2b]/30 bg-[#fbeaea] text-[#9e2a2b]'
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* 신규 게시판 신설 */}
      <section className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8">
        <h2 className="text-[20px] font-bold text-[#222222]">새 게시판 추가</h2>
        <p className="mt-1 text-[14px] text-[#555e59]">
          슬러그는 URL 경로(<code>/boards/슬러그</code>)로 사용되며 생성 후에는 변경되지 않습니다.
        </p>

        <form ref={createFormRef} action={handleCreate} className="mt-5 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label htmlFor="new-slug" className="block text-[14px] font-semibold text-[#222222]">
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
            <label htmlFor="new-name" className="block text-[14px] font-semibold text-[#222222]">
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
            <label htmlFor="new-type" className="block text-[14px] font-semibold text-[#222222]">
              유형
            </label>
            <select id="new-type" name="board_type" defaultValue="list" className={INPUT_CLS}>
              <option value="list">{BOARD_TYPE_LABEL.list}</option>
              <option value="gallery">{BOARD_TYPE_LABEL.gallery}</option>
            </select>
          </div>
          <div>
            <label htmlFor="new-order" className="block text-[14px] font-semibold text-[#222222]">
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
            <label htmlFor="new-read" className="block text-[14px] font-semibold text-[#222222]">
              열람 권한
            </label>
            <select id="new-read" name="read_scope" defaultValue="public" className={INPUT_CLS}>
              <option value="public">{READ_SCOPE_LABEL.public}</option>
              <option value="member">{READ_SCOPE_LABEL.member}</option>
              <option value="staff">{READ_SCOPE_LABEL.staff}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-write" className="block text-[14px] font-semibold text-[#222222]">
              작성 권한
            </label>
            <select id="new-write" name="write_scope" defaultValue="staff" className={INPUT_CLS}>
              <option value="admin">{WRITE_SCOPE_LABEL.admin}</option>
              <option value="staff">{WRITE_SCOPE_LABEL.staff}</option>
              <option value="member">{WRITE_SCOPE_LABEL.member}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-cats" className="block text-[14px] font-semibold text-[#222222]">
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
            <label htmlFor="new-desc" className="block text-[14px] font-semibold text-[#222222]">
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
            <label className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-[#222222]">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
                className="h-4 w-4 accent-[#1b4d35]"
              />
              공개 노출
            </label>
            <button
              type="submit"
              disabled={isPending || !boardsTableReady}
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
            >
              {isPending ? '처리 중...' : '+ 게시판 추가'}
            </button>
          </div>
        </form>
      </section>

      {/* 기존 게시판 목록 및 수정 */}
      <section className="space-y-4 rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#d8ddd9] pb-3">
          <h2 className="text-[20px] font-bold text-[#222222]">등록된 게시판 ({boards.length}개)</h2>
        </div>

        {boards.length === 0 ? (
          <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
            등록된 게시판이 없습니다.
          </p>
        ) : (
          <div className="space-y-4">
            {boards.map((b) => {
              const count = postCounts[b.id] ?? 0;
              return (
                <div
                  key={b.id}
                  className={`rounded-[4px] border p-5 ${
                    b.is_active
                      ? 'border-[#d8ddd9] bg-[#f6f7f6]'
                      : 'border-[#7a4f0b]/40 bg-[#fbf6ec]'
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#d8ddd9] pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-[4px] border border-[#d8ddd9] bg-white px-2.5 py-0.5 font-mono text-[14px] font-semibold text-[#1b4d35]">
                        /boards/{b.slug}
                      </span>
                      <span className="font-mono text-[14px] text-[#555e59] tabular-nums">
                        게시글 {count}건
                      </span>
                      {!b.is_active && (
                        <span className="rounded-[4px] bg-white px-2.5 py-0.5 text-[13px] font-semibold text-[#7a4f0b]">
                          숨김 상태
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/boards/${b.slug}`}
                        className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
                      >
                        바로가기 ↗
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(b)}
                        className="min-h-[44px] px-2 text-[14px] font-semibold text-[#9e2a2b] hover:underline underline-offset-4 disabled:opacity-50"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  <form action={handleUpdate} className="grid gap-3 sm:grid-cols-6">
                    <input type="hidden" name="id" value={b.id} />
                    <input type="hidden" name="slug" value={b.slug} />

                    <div className="sm:col-span-2">
                      <label htmlFor={`b-name-${b.id}`} className="block text-[14px] font-semibold text-[#222222]">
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
                      <label htmlFor={`b-type-${b.id}`} className="block text-[14px] font-semibold text-[#222222]">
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
                      <label htmlFor={`b-read-${b.id}`} className="block text-[14px] font-semibold text-[#222222]">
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
                      <label htmlFor={`b-write-${b.id}`} className="block text-[14px] font-semibold text-[#222222]">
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
                      <label htmlFor={`b-order-${b.id}`} className="block text-[14px] font-semibold text-[#222222]">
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
                      <label htmlFor={`b-cats-${b.id}`} className="block text-[14px] font-semibold text-[#222222]">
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
                      <label htmlFor={`b-desc-${b.id}`} className="block text-[14px] font-semibold text-[#222222]">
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
                      <label className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-[#222222]">
                        <input
                          type="checkbox"
                          name="is_active"
                          defaultChecked={b.is_active}
                          className="h-4 w-4 accent-[#1b4d35]"
                        />
                        공개 노출
                      </label>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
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
