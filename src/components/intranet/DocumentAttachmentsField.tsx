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
    <div className="space-y-4 rounded-[4px] border border-[#d8ddd9] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[14px] font-bold text-[#1b4d35]">
          05 · 첨부파일 (다중 · 문서 10MB / 이미지 5MB 이하) &amp; 외부 링크
        </span>
        <label
          htmlFor="doc-files"
          className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] ${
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
          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:col-span-4"
        />
        <input
          aria-label="외부 자료 URL"
          type="url"
          value={extUrl}
          onChange={(e) => setExtUrl(e.target.value)}
          placeholder="https://drive.google.com/..."
          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:col-span-6"
        />
        <button
          type="button"
          onClick={addExternalLink}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#d8ddd9] bg-[#f6f7f6] px-3 text-[14px] font-semibold text-[#1b4d35] hover:border-[#1b4d35] sm:col-span-2"
        >
          링크 추가
        </button>
      </div>

      {attachments.length > 0 && (
        <ul className="divide-y divide-[#d8ddd9] rounded-[4px] border border-[#d8ddd9]">
          {attachments.map((att, idx) => (
            <li
              key={`${att.name}-${idx}`}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px]"
            >
              <span className="truncate font-medium text-[#222222]">
                {att.url ? '[외부 링크] ' : ''}
                {att.name}
                {att.size ? (
                  <span className="ml-2 font-mono text-[#555e59]">({formatFileSize(att.size)})</span>
                ) : null}
              </span>
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                className="min-h-[44px] shrink-0 px-2 font-semibold text-[#9e2a2b] hover:underline"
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
