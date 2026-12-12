'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { createPostAction, updatePostAction } from '@/app/boards/actions';
import {
  MAX_FILE_BYTES,
  MAX_IMAGE_BYTES,
  formatFileSize,
  type Board,
  type BoardAttachment,
  type BoardPost,
  type ExternalLink,
} from '@/lib/boards';

interface Props {
  board: Board;
  userId: string;
  canPin: boolean;
  initialPost?: BoardPost;
}

const INPUT_CLS =
  'mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

function buildSafeStorageKey(slug: string, userId: string, fileName: string): string {
  const rawExt = (fileName.split('.').pop() ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ext = rawExt || 'bin';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${slug}/${userId}/${Date.now()}-${rand}.${ext}`;
}

export default function BoardPostForm({ board, userId, canPin, initialPost }: Props) {
  const router = useRouter();
  const isEdit = Boolean(initialPost);

  const [category, setCategory] = useState(
    initialPost?.category ?? board.categories[0] ?? ''
  );
  const [title, setTitle] = useState(initialPost?.title ?? '');
  const [content, setContent] = useState(initialPost?.content ?? '');
  const [isPinned, setIsPinned] = useState(initialPost?.is_pinned ?? false);
  const [thumbnailUrl, setThumbnailUrl] = useState(initialPost?.thumbnail_url ?? '');
  const [attachments, setAttachments] = useState<BoardAttachment[]>(
    initialPost?.attachments ?? []
  );
  const [externalLinks, setExternalLinks] = useState<ExternalLink[]>(
    initialPost?.external_links ?? []
  );

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  async function uploadToBoardFiles(file: File): Promise<BoardAttachment> {
    const supabase = createClient();
    const path = buildSafeStorageKey(board.slug, userId, file.name);
    const { error: upErr } = await supabase.storage
      .from('board-files')
      .upload(path, file, { contentType: file.type || undefined, upsert: false });

    if (upErr) throw new Error(upErr.message);

    const { data } = supabase.storage.from('board-files').getPublicUrl(path);
    return {
      name: file.name,
      path,
      url: data.publicUrl,
      size: file.size,
    };
  }

  async function handleThumbnailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('썸네일은 이미지 파일만 업로드할 수 있습니다.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('썸네일 이미지는 5MB 이하만 업로드할 수 있습니다.');
      return;
    }

    setError('');
    setUploadingThumb(true);
    try {
      const uploaded = await uploadToBoardFiles(file);
      setThumbnailUrl(uploaded.url);
    } catch (err) {
      setError(`썸네일 업로드 실패: ${err instanceof Error ? err.message : '오류'}`);
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handleAttachmentChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    for (const f of files) {
      const limit = f.type.startsWith('image/') ? MAX_IMAGE_BYTES : MAX_FILE_BYTES;
      if (f.size > limit) {
        setError(
          f.type.startsWith('image/')
            ? `"${f.name}" 이미지 크기가 5MB를 초과했습니다.`
            : `"${f.name}" 파일 크기가 10MB를 초과했습니다. 대용량 파일은 아래 외부 링크를 이용해주세요.`
        );
        return;
      }
    }

    setError('');
    setUploadingFiles(true);
    try {
      const uploaded: BoardAttachment[] = [];
      for (const f of files) {
        uploaded.push(await uploadToBoardFiles(f));
      }
      setAttachments((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(`파일 업로드 실패: ${err instanceof Error ? err.message : '오류'}`);
    } finally {
      setUploadingFiles(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    startTransition(async () => {
      const payload = {
        slug: board.slug,
        category,
        title,
        content,
        isPinned,
        thumbnailUrl,
        attachments,
        externalLinks,
      };
      const res = isEdit && initialPost
        ? await updatePostAction(initialPost.id, payload)
        : await createPostAction(payload);

      if (!res.ok) {
        setError(res.message);
        return;
      }
      const targetId = res.postId ?? initialPost?.id;
      router.push(targetId ? `/boards/${board.slug}/${targetId}` : `/boards/${board.slug}`);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {board.categories.length > 0 && (
          <div>
            <label htmlFor="post-category" className="block text-xs font-semibold text-sol-muted">
              말머리
            </label>
            <select
              id="post-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={INPUT_CLS}
            >
              <option value="">선택 안 함</option>
              {board.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        )}

        {canPin && (
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-sol-deep">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="h-4 w-4 accent-sol-forest"
              />
              상단 공지로 고정
            </label>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="post-title" className="block text-xs font-semibold text-sol-muted">
          제목
        </label>
        <input
          id="post-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="제목을 입력하세요"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label htmlFor="post-content" className="block text-xs font-semibold text-sol-muted">
          본문
        </label>
        <textarea
          id="post-content"
          rows={10}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="내용을 입력하세요"
          className={INPUT_CLS}
        />
      </div>

      {/* 썸네일 이미지 (갤러리형 강조 / 목록형 선택) */}
      <div className="space-y-3 rounded-2xl border border-sol-mint/70 bg-sol-bg/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-sol-forest">
            대표 이미지 (썸네일, 선택 · 최대 5MB)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="thumb-file"
              className={`cursor-pointer rounded-full border border-sol-forest bg-sol-surface px-3.5 py-1 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess ${
                uploadingThumb ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              {uploadingThumb ? '업로드 중...' : '이미지 업로드'}
            </label>
            <input
              id="thumb-file"
              type="file"
              accept="image/*"
              disabled={uploadingThumb}
              onChange={handleThumbnailChange}
              className="sr-only"
            />
            {thumbnailUrl && (
              <button
                type="button"
                onClick={() => setThumbnailUrl('')}
                className="rounded-full border border-sol-crimson/40 bg-sol-surface px-3 py-1 text-xs font-semibold text-sol-crimson hover:bg-sol-crimson-soft"
              >
                제거
              </button>
            )}
          </div>
        </div>

        {thumbnailUrl && (
          <div className="overflow-hidden rounded-xl border border-sol-border bg-sol-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumbnailUrl} alt="썸네일 미리보기" className="max-h-56 w-full object-cover" />
          </div>
        )}

        <input
          aria-label="대표 이미지 URL"
          type="url"
          value={thumbnailUrl}
          onChange={(e) => setThumbnailUrl(e.target.value)}
          placeholder="https://... (직접 URL 입력도 가능)"
          className="w-full rounded-xl border border-sol-border bg-sol-surface px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:outline-none"
        />
      </div>

      {/* 첨부파일 업로드 */}
      <div className="space-y-3 rounded-2xl border border-sol-border bg-sol-bg/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="block text-xs font-bold text-sol-forest">
              첨부파일 (HWP·HWPX·PDF·문서 10MB / 이미지 5MB 이하)
            </span>
          </div>
          <label
            htmlFor="post-files"
            className={`cursor-pointer rounded-full border border-sol-forest bg-sol-surface px-3.5 py-1 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess ${
              uploadingFiles ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            {uploadingFiles ? '업로드 중...' : '+ 파일 추가'}
          </label>
          <input
            id="post-files"
            type="file"
            multiple
            disabled={uploadingFiles}
            onChange={handleAttachmentChange}
            className="sr-only"
          />
        </div>

        {attachments.length > 0 && (
          <ul className="space-y-2">
            {attachments.map((att, idx) => (
              <li
                key={`${att.url}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-sol-border bg-sol-surface px-3.5 py-2 text-xs"
              >
                <span className="truncate font-medium text-sol-deep">
                  {att.name}
                  {att.size > 0 && (
                    <span className="ml-2 font-mono text-sol-muted">
                      ({formatFileSize(att.size)})
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                  className="shrink-0 font-semibold text-sol-crimson hover:underline"
                >
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 대용량 파일용 외부 링크 */}
      <div className="space-y-3 rounded-2xl border border-sol-border bg-sol-bg/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-sol-forest">
            대용량 파일 · 외부 자료 링크 (Google Drive 등)
          </span>
          <button
            type="button"
            onClick={() => setExternalLinks([...externalLinks, { label: '', url: '' }])}
            className="text-xs font-semibold text-sol-forest underline-offset-4 hover:underline"
          >
            + 링크 추가
          </button>
        </div>

        {externalLinks.map((link, idx) => (
          <div key={idx} className="grid gap-2 sm:grid-cols-12">
            <input
              aria-label={`링크 이름 ${idx + 1}`}
              type="text"
              value={link.label}
              onChange={(e) => {
                const next = [...externalLinks];
                next[idx] = { ...next[idx], label: e.target.value };
                setExternalLinks(next);
              }}
              placeholder="표시 이름 (예: 회의자료 전체 PDF)"
              className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none sm:col-span-4"
            />
            <input
              aria-label={`외부 URL ${idx + 1}`}
              type="url"
              value={link.url}
              onChange={(e) => {
                const next = [...externalLinks];
                next[idx] = { ...next[idx], url: e.target.value };
                setExternalLinks(next);
              }}
              placeholder="https://drive.google.com/..."
              className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none sm:col-span-7"
            />
            <button
              type="button"
              onClick={() => setExternalLinks(externalLinks.filter((_, i) => i !== idx))}
              className="text-xs font-semibold text-sol-crimson hover:underline sm:col-span-1"
            >
              삭제
            </button>
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border border-sol-crimson/30 bg-sol-crimson-soft px-4 py-2.5 text-sm text-sol-crimson">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2.5 border-t border-sol-border pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-sol-border bg-sol-bg px-5 py-2 text-sm font-medium text-sol-deep transition-colors hover:border-sol-forest"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={isPending || uploadingThumb || uploadingFiles}
          className="rounded-full bg-sol-forest px-6 py-2 text-sm font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep disabled:opacity-50"
        >
          {isPending ? '저장 중...' : isEdit ? '수정 저장' : '등록하기'}
        </button>
      </div>
    </form>
  );
}
