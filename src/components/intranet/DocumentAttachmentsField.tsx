'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { formatFileSize, isSafeHttpUrl, MAX_FILE_BYTES, MAX_IMAGE_BYTES } from '@/lib/boards';
import type { DocAttachment } from '@/lib/types';

function buildSafeStorageKey(userId: string, fileName: string): string {
  const rawExt = (fileName.split('.').pop() ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ext = rawExt || 'bin';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${userId}/${Date.now()}-${rand}.${ext}`;
}

export function DocumentAttachmentsField({
  currentUserId,
  attachments,
  setAttachments,
  uploading,
  setUploading,
  onError,
}: {
  currentUserId: string;
  attachments: DocAttachment[];
  setAttachments: Dispatch<SetStateAction<DocAttachment[]>>;
  uploading: boolean;
  setUploading: (v: boolean) => void;
  onError: (msg: string) => void;
}) {
  const [extLabel, setExtLabel] = useState('');
  const [extUrl, setExtUrl] = useState('');

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    for (const f of files) {
      const limit = f.type.startsWith('image/') ? MAX_IMAGE_BYTES : MAX_FILE_BYTES;
      if (f.size > limit) {
        onError(
          f.type.startsWith('image/')
            ? `"${f.name}" 이미지는 5MB 이하만 업로드할 수 있습니다.`
            : `"${f.name}" 파일은 10MB 이하만 업로드할 수 있습니다. 대용량 파일은 외부 링크를 이용하세요.`,
        );
        return;
      }
    }

    onError('');
    setUploading(true);
    try {
      const supabase = createClient();
      const uploaded: DocAttachment[] = [];
      for (const f of files) {
        const path = buildSafeStorageKey(currentUserId, f.name);
        const { error: uploadErr } = await supabase.storage
          .from('attachments')
          .upload(path, f, { contentType: f.type || undefined, upsert: false });
        if (uploadErr) throw new Error(uploadErr.message);
        uploaded.push({ name: f.name, path, size: f.size });
      }
      setAttachments((prev) => [...prev, ...uploaded]);
    } catch (err) {
      onError(`첨부파일 업로드 실패: ${err instanceof Error ? err.message : '오류'}`);
    } finally {
      setUploading(false);
    }
  }

  function addExternalLink() {
    const trimmedUrl = extUrl.trim();
    if (!trimmedUrl) return;
    if (!isSafeHttpUrl(trimmedUrl)) {
      onError('외부 링크는 http:// 또는 https:// 로 시작하는 올바른 URL이어야 합니다.');
      return;
    }
    onError('');
    setAttachments((prev) => [...prev, { name: extLabel.trim() || trimmedUrl, url: trimmedUrl }]);
    setExtLabel('');
    setExtUrl('');
  }

  return (
    <div className="space-y-4 rounded-2xl border border-sol-border bg-sol-bg/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wider text-sol-forest uppercase">
          05 · 첨부파일 (다중 · 문서 10MB / 이미지 5MB 이하) &amp; 외부 링크
        </span>
        <label
          htmlFor="doc-files"
          className={`cursor-pointer rounded-full border border-sol-forest bg-sol-surface px-4 py-1 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess ${
            uploading ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          {uploading ? '업로드 중...' : '+ 파일 첨부'}
        </label>
        <input
          id="doc-files"
          type="file"
          multiple
          disabled={uploading}
          onChange={handleFileSelect}
          className="sr-only"
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-12">
        <input
          aria-label="외부 자료 이름"
          type="text"
          value={extLabel}
          onChange={(e) => setExtLabel(e.target.value)}
          placeholder="외부 링크 이름 (예: 대용량 증빙 PDF)"
          className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none sm:col-span-4"
        />
        <input
          aria-label="외부 자료 URL"
          type="url"
          value={extUrl}
          onChange={(e) => setExtUrl(e.target.value)}
          placeholder="https://drive.google.com/..."
          className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none sm:col-span-6"
        />
        <button
          type="button"
          onClick={addExternalLink}
          className="rounded-full border border-sol-border bg-sol-surface px-3 py-1.5 text-xs font-semibold text-sol-forest hover:border-sol-forest sm:col-span-2"
        >
          링크 추가
        </button>
      </div>

      {attachments.length > 0 && (
        <ul className="space-y-2">
          {attachments.map((att, idx) => (
            <li
              key={`${att.name}-${idx}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-sol-border bg-sol-surface px-3.5 py-2 text-xs"
            >
              <span className="truncate font-medium text-sol-deep">
                {att.url ? '[외부 링크] ' : ''}
                {att.name}
                {att.size ? (
                  <span className="ml-2 font-mono text-sol-muted">({formatFileSize(att.size)})</span>
                ) : null}
              </span>
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                className="shrink-0 font-semibold text-sol-crimson hover:underline"
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
