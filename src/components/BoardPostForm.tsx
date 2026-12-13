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
  'mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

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
    initialPost?.category ?? board.categories[0] ?? '',
  );
  const [title, setTitle] = useState(initialPost?.title ?? '');
  const [content, setContent] = useState(initialPost?.content ?? '');
  const [isPinned, setIsPinned] = useState(initialPost?.is_pinned ?? false);
  const [thumbnailUrl, setThumbnailUrl] = useState(initialPost?.thumbnail_url ?? '');
  const [attachments, setAttachments] = useState<BoardAttachment[]>(
    initialPost?.attachments ?? [],
  );
  const [externalLinks, setExternalLinks] = useState<ExternalLink[]>(
    initialPost?.external_links ?? [],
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
            : `"${f.name}" 파일 크기가 10MB를 초과했습니다. 대용량 파일은 아래 외부 링크를 이용해주세요.`,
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
      const res =
        isEdit && initialPost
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
      className="space-y-6 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {board.categories.length > 0 && (
          <div>
            <label htmlFor="post-category" className="block text-[14px] font-semibold text-[#222222]">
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
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[15px] font-medium text-[#222222]">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="h-4 w-4 accent-[#1b4d35]"
              />
              상단 공지로 고정
            </label>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="post-title" className="block text-[14px] font-semibold text-[#222222]">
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
        <label htmlFor="post-content" className="block text-[14px] font-semibold text-[#222222]">
          본문
        </label>
        <textarea
          id="post-content"
          rows={10}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="내용을 입력하세요"
          className="mt-1.5 w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2.5 text-[16px] leading-[1.7] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
        />
      </div>

      {/* 대표 이미지 */}
      <div className="space-y-3 rounded-[4px] border border-[#d8ddd9] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[14px] font-bold text-[#222222]">
            대표 이미지 (선택 · 최대 5MB)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="thumb-file"
              className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] ${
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
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#9e2a2b] bg-white px-4 text-[14px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea]"
              >
                제거
              </button>
            )}
          </div>
        </div>

        {thumbnailUrl && (
          <div className="overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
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
          className={INPUT_CLS}
        />
      </div>

      {/* 첨부파일 업로드 */}
      <div className="space-y-3 rounded-[4px] border border-[#d8ddd9] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[14px] font-bold text-[#222222]">
            첨부파일 (HWP·HWPX·PDF·문서 10MB / 이미지 5MB 이하)
          </span>
          <label
            htmlFor="post-files"
            className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] ${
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
          <ul className="divide-y divide-[#d8ddd9] rounded-[4px] border border-[#d8ddd9]">
            {attachments.map((att, idx) => (
              <li
                key={`${att.url}-${idx}`}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px]"
              >
                <span className="truncate font-medium text-[#222222]">
                  {att.name}
                  {att.size > 0 && (
                    <span className="ml-2 font-mono text-[#555e59]">
                      ({formatFileSize(att.size)})
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                  className="min-h-[44px] shrink-0 px-2 font-semibold text-[#9e2a2b] hover:underline"
                >
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 대용량 파일용 외부 링크 */}
      <div className="space-y-3 rounded-[4px] border border-[#d8ddd9] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[14px] font-bold text-[#222222]">
            대용량 파일 · 외부 자료 링크
          </span>
          <button
            type="button"
            onClick={() => setExternalLinks([...externalLinks, { label: '', url: '' }])}
            className="min-h-[44px] px-2 text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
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
              className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:col-span-4"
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
              className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:col-span-7"
            />
            <button
              type="button"
              onClick={() => setExternalLinks(externalLinks.filter((_, i) => i !== idx))}
              className="min-h-[44px] text-[14px] font-semibold text-[#9e2a2b] hover:underline sm:col-span-1"
            >
              삭제
            </button>
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] px-4 py-3 text-[15px] text-[#9e2a2b]">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-[#d8ddd9] pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={isPending || uploadingThumb || uploadingFiles}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
        >
          {isPending ? '저장 중...' : isEdit ? '수정 저장' : '등록하기'}
        </button>
      </div>
    </form>
  );
}
