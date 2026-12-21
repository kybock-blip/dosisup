'use client';

import { useState } from 'react';
import { uploadSiteImageAction, type CmsActionResult } from '@/app/intranet/admin/site/actions';
import type { SiteContent, SiteSectionKey } from '@/lib/site-content';

interface SeasonalImagePreset {
  season: '봄' | '여름·녹음' | '가을' | '겨울';
  label: string;
  url: string;
}

const SEASONAL_IMAGE_PRESETS: SeasonalImagePreset[] = [
  { season: '봄', label: '봄 · 벚꽃 터널 산책로', url: '/images/spring-cherry-tunnel.webp' },
  { season: '봄', label: '봄 · 노을빛 벚꽃길', url: '/images/spring-cherry-walk.webp' },
  { season: '봄', label: '봄 · 유채꽃·소나무 공원', url: '/images/spring-canola-park.webp' },
  { season: '봄', label: '봄 · 이팝나무 가로수·도시숲', url: '/images/spring-fringe-tree.webp' },
  { season: '여름·녹음', label: '여름·녹음 · 한강·도시숲 (기본)', url: '/images/summer-hangang-forest.webp' },
  { season: '여름·녹음', label: '여름·녹음 · 도심 대로 가로수길', url: '/images/summer-cheongdam-trees.webp' },
  { season: '여름·녹음', label: '여름·녹음 · 덕수궁 도심 숲', url: '/images/summer-deoksugung-forest.webp' },
  { season: '여름·녹음', label: '여름·녹음 · 전통거리 녹음', url: '/images/summer-traditional-street.webp' },
  { season: '여름·녹음', label: '여름·녹음 · 하천변 버드나무 숲 (세로)', url: '/images/summer-wetland-willow.webp' },
  { season: '가을', label: '가을 · 메타세쿼이아 가로수길', url: '/images/autumn-metasequoia-road.webp' },
  { season: '가을', label: '가을 · 단풍 낙엽 숲길', url: '/images/autumn-maple-trail.webp' },
  { season: '겨울', label: '겨울 · 설경 공원과 나무다리', url: '/images/winter-snow-park-bridge.webp' },
  { season: '겨울', label: '겨울 · 설경 연못과 정자', url: '/images/winter-snow-pond-pavilion.webp' },
  { season: '겨울', label: '겨울 · 설경 하천과 숲', url: '/images/winter-snow-stream-forest.webp' },
  { season: '겨울', label: '겨울 · 설경 수목원 산책길', url: '/images/winter-snow-forest-path.webp' },
  { season: '겨울', label: '겨울 · 상고대 메타세쿼이아', url: '/images/winter-snow-metasequoia.webp' },
  { season: '겨울', label: '겨울 · 설경 침엽수림', url: '/images/winter-snow-conifer-forest.webp' },
];

const SEASON_FILTERS: ('전체' | SeasonalImagePreset['season'])[] = ['전체', '봄', '여름·녹음', '가을', '겨울'];

export const INPUT_CLS =
  'mt-1 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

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
      <label htmlFor={id} className="block text-[14px] font-semibold text-[#222222]">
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
      <label htmlFor={id} className="block text-[14px] font-semibold text-[#222222]">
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
  defaultOpenPresets = false,
  onChange,
  onFeedback,
}: {
  id: string;
  label: string;
  slot: string;
  url: string;
  disabled: boolean;
  defaultOpenPresets?: boolean;
  onChange: (url: string) => void;
  onFeedback: (res: CmsActionResult) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [seasonFilter, setSeasonFilter] = useState<'전체' | SeasonalImagePreset['season']>('전체');
  const visiblePresets =
    seasonFilter === '전체'
      ? SEASONAL_IMAGE_PRESETS
      : SEASONAL_IMAGE_PRESETS.filter((p) => p.season === seasonFilter);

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
    <div className="space-y-3 rounded-[4px] border border-[#d8ddd9] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[14px] font-bold text-[#1b4d35]">{label}</span>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={`${id}-file`}
            className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] ${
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
              className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#9e2a2b] bg-white px-4 text-[14px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea]"
            >
              이미지 제거
            </button>
          )}
        </div>
      </div>

      {url && (
        <div className="overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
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

      <details
        open={defaultOpenPresets}
        className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-3.5"
      >
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 text-[14px] font-bold text-[#1b4d35]">
          <span>계절별 준비 이미지에서 선택 ({SEASONAL_IMAGE_PRESETS.length}장)</span>
          <span className="text-[13px] font-medium text-[#555e59]">펼치기/접기</span>
        </summary>

        <div className="mt-3 space-y-3 border-t border-[#d8ddd9] pt-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="계절 필터">
            {SEASON_FILTERS.map((season) => {
              const active = seasonFilter === season;
              return (
                <button
                  key={season}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSeasonFilter(season)}
                  className={`inline-flex min-h-[44px] items-center rounded-[6px] px-3.5 text-[14px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#1b4d35] text-white'
                      : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
                  }`}
                >
                  {season}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visiblePresets.map((preset) => {
              const selected = url === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange(preset.url)}
                  className={`flex flex-col overflow-hidden rounded-[4px] text-left transition-colors ${
                    selected
                      ? 'border-2 border-[#1b4d35] bg-[#edf4f0]'
                      : 'border border-[#d8ddd9] bg-white hover:border-[#1b4d35]'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preset.url}
                    alt={preset.label}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <span className="p-2.5 text-[13px] leading-[1.4] font-medium text-[#222222]">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[13px] text-[#555e59]">
            이미지를 선택한 뒤 하단 &ldquo;변경사항 저장&rdquo; 버튼을 눌러야 홈페이지에 반영됩니다.
          </p>
        </div>
      </details>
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
    'min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-bold text-[#1b4d35]">{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ''])}
          className="min-h-[44px] text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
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
            className="min-h-[44px] shrink-0 px-2 text-[14px] font-semibold text-[#9e2a2b] hover:underline disabled:opacity-30"
          >
            삭제
          </button>
        </div>
      ))}
    </div>
  );
}
