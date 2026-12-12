'use client';

import { useState } from 'react';
import { uploadSiteImageAction, type CmsActionResult } from '@/app/intranet/admin/site/actions';
import type { SiteContent, SiteSectionKey } from '@/lib/site-content';

export const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export type UpdateSectionFn = <K extends SiteSectionKey>(
  key: K,
  patch: Partial<SiteContent[K]>,
) => void;

export function replaceAt<T>(list: T[], idx: number, patch: Partial<T>): T[] {
  return list.map((item, i) => (i === idx ? { ...item, ...patch } : item));
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-sol-muted">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLS}
      />
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  rows = 3,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-sol-muted">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLS}
      />
    </div>
  );
}

export function ImageUploadField({
  id,
  label,
  slot,
  url,
  disabled,
  onChange,
  onFeedback,
}: {
  id: string;
  label: string;
  slot: string;
  url: string;
  disabled: boolean;
  onChange: (url: string) => void;
  onFeedback: (res: CmsActionResult) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('slot', slot);
    const res = await uploadSiteImageAction(fd);
    setUploading(false);

    if (res.ok && res.url) {
      onChange(res.url);
    }
    onFeedback({ ok: res.ok, message: res.message });
  }

  return (
    <div className="space-y-3 rounded-2xl border border-sol-mint/70 bg-sol-bg/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-sol-forest">{label}</span>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={`${id}-file`}
            className={`cursor-pointer rounded-full border border-sol-forest bg-sol-surface px-3.5 py-1 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess ${
              disabled || uploading ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            {uploading ? '업로드 중...' : '이미지 업로드 (최대 5MB)'}
          </label>
          <input
            id={`${id}-file`}
            type="file"
            accept="image/*"
            disabled={disabled || uploading}
            onChange={handleFileChange}
            className="sr-only"
          />
          {url && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="rounded-full border border-sol-crimson/40 bg-sol-surface px-3 py-1 text-xs font-semibold text-sol-crimson hover:bg-sol-crimson-soft"
            >
              이미지 제거
            </button>
          )}
        </div>
      </div>

      {url && (
        <div className="overflow-hidden rounded-xl border border-sol-border bg-sol-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={label} className="max-h-48 w-full object-cover" />
        </div>
      )}

      <TextField
        id={id}
        label="이미지 URL (직접 입력 또는 업로드 시 자동 입력)"
        value={url}
        onChange={onChange}
        placeholder="https://..."
      />
    </div>
  );
}

export function StringListEditor({
  idPrefix,
  label,
  items,
  onChange,
  multiline = false,
  addLabel = '+ 항목 추가',
}: {
  idPrefix: string;
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  multiline?: boolean;
  addLabel?: string;
}) {
  const itemCls =
    'w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-sol-forest">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ''])}
          className="text-xs font-semibold text-sol-forest underline-offset-4 hover:underline"
        >
          {addLabel}
        </button>
      </div>
      {items.map((item, idx) => (
        <div key={idx} className="flex items-start gap-2">
          {multiline ? (
            <textarea
              aria-label={`${label} ${idx + 1}`}
              id={`${idPrefix}-${idx}`}
              rows={3}
              value={item}
              onChange={(e) => onChange(items.map((v, i) => (i === idx ? e.target.value : v)))}
              className={itemCls}
            />
          ) : (
            <input
              aria-label={`${label} ${idx + 1}`}
              id={`${idPrefix}-${idx}`}
              type="text"
              value={item}
              onChange={(e) => onChange(items.map((v, i) => (i === idx ? e.target.value : v)))}
              className={itemCls}
            />
          )}
          <button
            type="button"
            disabled={items.length <= 1}
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            className="mt-2 shrink-0 text-xs font-semibold text-sol-crimson hover:underline disabled:opacity-30"
          >
            삭제
          </button>
        </div>
      ))}
    </div>
  );
}
