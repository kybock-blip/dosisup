'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  resetSiteSectionAction,
  saveSiteSectionAction,
  uploadSiteImageAction,
  type CmsActionResult,
} from '@/app/intranet/admin/site/actions';
import type { SiteContent, SiteSectionKey } from '@/lib/site-content';

interface Props {
  initialContent: SiteContent;
  defaultContent: SiteContent;
  cmsTableReady: boolean;
}

const TABS: { key: SiteSectionKey; label: string; previewHref: string }[] = [
  { key: 'home', label: '메인 화면', previewHref: '/' },
  { key: 'about', label: '협회소개', previewHref: '/about' },
  { key: 'programs', label: '주요사업', previewHref: '/programs' },
  { key: 'membership', label: '회원 안내', previewHref: '/membership' },
  { key: 'common', label: '공통·푸터', previewHref: '/' },
];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

function TextField({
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

function TextAreaField({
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

function ImageUploadField({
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

function StringListEditor({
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
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
            />
          ) : (
            <input
              aria-label={`${label} ${idx + 1}`}
              id={`${idPrefix}-${idx}`}
              type="text"
              value={item}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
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

export default function SiteContentEditor({
  initialContent,
  defaultContent,
  cmsTableReady,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SiteSectionKey>('home');
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [feedback, setFeedback] = useState<CmsActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const currentTabMeta = TABS.find((t) => t.key === activeTab)!;

  function updateSection<K extends SiteSectionKey>(key: K, patch: Partial<SiteContent[K]>) {
    setContent((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }

  function handleSave() {
    setFeedback(null);
    startTransition(async () => {
      const res = await saveSiteSectionAction(activeTab, content[activeTab]);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function handleReset() {
    if (!window.confirm(`"${currentTabMeta.label}" 내용을 초기 기본값으로 되돌리시겠습니까?`)) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await resetSiteSectionAction(activeTab);
      setFeedback(res);
      if (res.ok) {
        setContent((prev) => ({ ...prev, [activeTab]: defaultContent[activeTab] }));
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      {!cmsTableReady && (
        <div
          role="status"
          className="rounded-2xl border border-sol-amber/30 bg-sol-sun-soft p-4 text-xs leading-relaxed text-sol-amber"
        >
          <strong>초기 DB 설정 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/cms_schema.sql</code>을 한 번 실행하면 저장과 이미지 업로드 기능을 바로 사용할 수 있습니다.
        </div>
      )}

      {/* 탭 바 + 미리보기 링크 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="편집할 홈페이지 영역">
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(t.key);
                  setFeedback(null);
                }}
                className={`rounded-full px-4 py-1.5 text-sm transition-all duration-[350ms] ease-[var(--ease-sol)] ${
                  active
                    ? 'bg-sol-forest font-semibold text-sol-surface'
                    : 'border border-sol-border bg-sol-surface text-sol-muted hover:border-sol-forest hover:text-sol-deep'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <a
          href={currentTabMeta.previewHref}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:border-sol-forest hover:bg-sol-recess"
        >
          {currentTabMeta.label} 보기 ↗
        </a>
      </div>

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

      <div className="space-y-6 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        {/* 1. 메인 화면 */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            <ImageUploadField
              id="home-hero-img"
              label="히어로 배너 배경 이미지 (선택)"
              slot="home-hero"
              url={content.home.heroImageUrl}
              disabled={!cmsTableReady}
              onChange={(heroImageUrl) => updateSection('home', { heroImageUrl })}
              onFeedback={setFeedback}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="home-badge"
                label="상단 배지 문구"
                value={content.home.badge}
                onChange={(badge) => updateSection('home', { badge })}
              />
              <TextField
                id="home-impact-badge"
                label="지표 카드 우측 배지"
                value={content.home.impactBadge}
                onChange={(impactBadge) => updateSection('home', { impactBadge })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="home-title-1"
                label="메인 제목 1줄"
                value={content.home.heroTitleLine1}
                onChange={(heroTitleLine1) => updateSection('home', { heroTitleLine1 })}
              />
              <TextField
                id="home-title-2"
                label="메인 제목 2줄 (앞부분)"
                value={content.home.heroTitleLine2}
                onChange={(heroTitleLine2) => updateSection('home', { heroTitleLine2 })}
              />
              <TextField
                id="home-title-hi"
                label="메인 제목 강조 문구 (노란색)"
                value={content.home.heroTitleHighlight}
                onChange={(heroTitleHighlight) => updateSection('home', { heroTitleHighlight })}
              />
              <TextField
                id="home-title-suf"
                label="메인 제목 마무리"
                value={content.home.heroTitleSuffix}
                onChange={(heroTitleSuffix) => updateSection('home', { heroTitleSuffix })}
              />
            </div>

            <TextAreaField
              id="home-desc"
              label="메인 소개 본문"
              value={content.home.heroDesc}
              onChange={(heroDesc) => updateSection('home', { heroDesc })}
              rows={3}
            />

            <div className="space-y-3 border-t border-sol-border pt-5">
              <span className="block text-xs font-bold text-sol-forest">OUR IMPACT 핵심 지표 (4개)</span>
              <div className="grid gap-3 sm:grid-cols-2">
                {content.home.highlights.map((h, idx) => (
                  <div key={idx} className="space-y-2 rounded-2xl border border-sol-border bg-sol-bg/60 p-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      <TextField
                        id={`hi-label-${idx}`}
                        label={`지표 ${idx + 1} 라벨`}
                        value={h.label}
                        onChange={(label) => {
                          const next = [...content.home.highlights];
                          next[idx] = { ...next[idx], label };
                          updateSection('home', { highlights: next });
                        }}
                      />
                      <TextField
                        id={`hi-val-${idx}`}
                        label="값"
                        value={h.value}
                        onChange={(value) => {
                          const next = [...content.home.highlights];
                          next[idx] = { ...next[idx], value };
                          updateSection('home', { highlights: next });
                        }}
                      />
                    </div>
                    <TextField
                      id={`hi-desc-${idx}`}
                      label="설명"
                      value={h.desc}
                      onChange={(desc) => {
                        const next = [...content.home.highlights];
                        next[idx] = { ...next[idx], desc };
                        updateSection('home', { highlights: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-sol-border pt-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id="home-prog-h"
                  label="주요사업 섹션 제목"
                  value={content.home.programsHeading}
                  onChange={(programsHeading) => updateSection('home', { programsHeading })}
                />
                <TextField
                  id="home-prog-sub"
                  label="주요사업 섹션 부제"
                  value={content.home.programsSubheading}
                  onChange={(programsSubheading) => updateSection('home', { programsSubheading })}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {content.home.corePrograms.map((p, idx) => (
                  <div key={idx} className="space-y-2 rounded-2xl border border-sol-border bg-sol-bg/60 p-4">
                    <div className="grid grid-cols-3 gap-2">
                      <TextField
                        id={`cp-code-${idx}`}
                        label="번호"
                        value={p.code}
                        onChange={(code) => {
                          const next = [...content.home.corePrograms];
                          next[idx] = { ...next[idx], code };
                          updateSection('home', { corePrograms: next });
                        }}
                      />
                      <TextField
                        id={`cp-tag-${idx}`}
                        label="영문 태그"
                        value={p.tag}
                        onChange={(tag) => {
                          const next = [...content.home.corePrograms];
                          next[idx] = { ...next[idx], tag };
                          updateSection('home', { corePrograms: next });
                        }}
                      />
                      <TextField
                        id={`cp-title-${idx}`}
                        label="사업명"
                        value={p.title}
                        onChange={(title) => {
                          const next = [...content.home.corePrograms];
                          next[idx] = { ...next[idx], title };
                          updateSection('home', { corePrograms: next });
                        }}
                      />
                    </div>
                    <TextAreaField
                      id={`cp-desc-${idx}`}
                      label="설명"
                      rows={2}
                      value={p.desc}
                      onChange={(desc) => {
                        const next = [...content.home.corePrograms];
                        next[idx] = { ...next[idx], desc };
                        updateSection('home', { corePrograms: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 border-t border-sol-border pt-5 sm:grid-cols-2">
              <TextField
                id="home-join-title"
                label="우측 회원 참여 박스 제목"
                value={content.home.joinTitle}
                onChange={(joinTitle) => updateSection('home', { joinTitle })}
              />
              <TextAreaField
                id="home-join-desc"
                label="우측 회원 참여 박스 설명"
                rows={2}
                value={content.home.joinDesc}
                onChange={(joinDesc) => updateSection('home', { joinDesc })}
              />
            </div>
          </div>
        )}

        {/* 2. 협회소개 */}
        {activeTab === 'about' && (
          <div className="space-y-6">
            <ImageUploadField
              id="about-banner-img"
              label="협회소개 상단 이미지 (선택)"
              slot="about-banner"
              url={content.about.bannerImageUrl}
              disabled={!cmsTableReady}
              onChange={(bannerImageUrl) => updateSection('about', { bannerImageUrl })}
              onFeedback={setFeedback}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="about-desc"
                label="페이지 상단 소개 문구"
                value={content.about.pageDesc}
                onChange={(pageDesc) => updateSection('about', { pageDesc })}
              />
              <TextField
                id="about-caption"
                label="이미지 설명 (캡션, 선택)"
                value={content.about.bannerCaption}
                onChange={(bannerCaption) => updateSection('about', { bannerCaption })}
              />
            </div>

            <div className="border-t border-sol-border pt-5">
              <StringListEditor
                idPrefix="about-purpose"
                label="설립 취지 및 목적 문단"
                items={content.about.purposeParagraphs}
                multiline
                addLabel="+ 문단 추가"
                onChange={(purposeParagraphs) => updateSection('about', { purposeParagraphs })}
              />
            </div>

            <div className="border-t border-sol-border pt-5">
              <StringListEditor
                idPrefix="about-effects"
                label="기대 효과"
                items={content.about.expectedEffects}
                onChange={(expectedEffects) => updateSection('about', { expectedEffects })}
              />
            </div>

            <div className="space-y-4 border-t border-sol-border pt-5">
              <TextField
                id="about-org-sub"
                label="조직 안내 부제"
                value={content.about.orgSubtitle}
                onChange={(orgSubtitle) => updateSection('about', { orgSubtitle })}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sol-forest">기구 구성표</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSection('about', {
                      orgUnits: [...content.about.orgUnits, { name: '', members: '', role: '' }],
                    })
                  }
                  className="text-xs font-semibold text-sol-forest underline-offset-4 hover:underline"
                >
                  + 기구 추가
                </button>
              </div>
              <div className="space-y-3">
                {content.about.orgUnits.map((u, idx) => (
                  <div key={idx} className="grid gap-2 rounded-2xl border border-sol-border bg-sol-bg/60 p-3.5 sm:grid-cols-12">
                    <div className="sm:col-span-2">
                      <TextField
                        id={`org-name-${idx}`}
                        label="구분"
                        value={u.name}
                        onChange={(name) => {
                          const next = [...content.about.orgUnits];
                          next[idx] = { ...next[idx], name };
                          updateSection('about', { orgUnits: next });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <TextField
                        id={`org-mem-${idx}`}
                        label="구성"
                        value={u.members}
                        onChange={(members) => {
                          const next = [...content.about.orgUnits];
                          next[idx] = { ...next[idx], members };
                          updateSection('about', { orgUnits: next });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <TextField
                        id={`org-role-${idx}`}
                        label="주요 역할"
                        value={u.role}
                        onChange={(role) => {
                          const next = [...content.about.orgUnits];
                          next[idx] = { ...next[idx], role };
                          updateSection('about', { orgUnits: next });
                        }}
                      />
                    </div>
                    <div className="flex items-end sm:col-span-1">
                      <button
                        type="button"
                        disabled={content.about.orgUnits.length <= 1}
                        onClick={() =>
                          updateSection('about', {
                            orgUnits: content.about.orgUnits.filter((_, i) => i !== idx),
                          })
                        }
                        className="py-2 text-xs font-semibold text-sol-crimson hover:underline disabled:opacity-30"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 border-t border-sol-border pt-5 sm:grid-cols-2">
              <TextField
                id="about-hq-addr"
                label="주사무소 예정 소재지"
                value={content.about.hqAddress}
                onChange={(hqAddress) => updateSection('about', { hqAddress })}
              />
              <TextField
                id="about-hq-partners"
                label="협력 기관"
                value={content.about.hqPartners}
                onChange={(hqPartners) => updateSection('about', { hqPartners })}
              />
            </div>
          </div>
        )}

        {/* 3. 주요사업 */}
        {activeTab === 'programs' && (
          <div className="space-y-6">
            <ImageUploadField
              id="prog-banner-img"
              label="주요사업 상단 이미지 (선택)"
              slot="programs-banner"
              url={content.programs.bannerImageUrl}
              disabled={!cmsTableReady}
              onChange={(bannerImageUrl) => updateSection('programs', { bannerImageUrl })}
              onFeedback={setFeedback}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="prog-desc"
                label="페이지 상단 소개 문구"
                value={content.programs.pageDesc}
                onChange={(pageDesc) => updateSection('programs', { pageDesc })}
              />
              <TextField
                id="prog-caption"
                label="이미지 설명 (캡션, 선택)"
                value={content.programs.bannerCaption}
                onChange={(bannerCaption) => updateSection('programs', { bannerCaption })}
              />
            </div>

            <div className="space-y-3 border-t border-sol-border pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sol-forest">중점 추진사업 목록</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSection('programs', {
                      annualPrograms: [
                        ...content.programs.annualPrograms,
                        { name: '', detail: '', method: '' },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-sol-forest underline-offset-4 hover:underline"
                >
                  + 사업 추가
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {content.programs.annualPrograms.map((p, idx) => (
                  <div key={idx} className="space-y-2 rounded-2xl border border-sol-border bg-sol-bg/60 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-sol-forest">사업 {idx + 1}</span>
                      <button
                        type="button"
                        disabled={content.programs.annualPrograms.length <= 1}
                        onClick={() =>
                          updateSection('programs', {
                            annualPrograms: content.programs.annualPrograms.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-xs font-semibold text-sol-crimson hover:underline disabled:opacity-30"
                      >
                        삭제
                      </button>
                    </div>
                    <TextField
                      id={`ap-name-${idx}`}
                      label="사업명"
                      value={p.name}
                      onChange={(name) => {
                        const next = [...content.programs.annualPrograms];
                        next[idx] = { ...next[idx], name };
                        updateSection('programs', { annualPrograms: next });
                      }}
                    />
                    <TextAreaField
                      id={`ap-detail-${idx}`}
                      label="내용"
                      rows={2}
                      value={p.detail}
                      onChange={(detail) => {
                        const next = [...content.programs.annualPrograms];
                        next[idx] = { ...next[idx], detail };
                        updateSection('programs', { annualPrograms: next });
                      }}
                    />
                    <TextField
                      id={`ap-method-${idx}`}
                      label="추진 방법"
                      value={p.method}
                      onChange={(method) => {
                        const next = [...content.programs.annualPrograms];
                        next[idx] = { ...next[idx], method };
                        updateSection('programs', { annualPrograms: next });
                      }}
                    />
                  </div>
                ))}
              </div>
              <TextField
                id="prog-footnote"
                label="사업 안내 각주"
                value={content.programs.programFootnote}
                onChange={(programFootnote) => updateSection('programs', { programFootnote })}
              />
            </div>

            <div className="space-y-3 border-t border-sol-border pt-5">
              <span className="block text-xs font-bold text-sol-forest">연간 분기별 추진 일정</span>
              <div className="grid gap-3 sm:grid-cols-2">
                {content.programs.quarters.map((q, idx) => (
                  <div key={idx} className="space-y-2 rounded-2xl border border-sol-border bg-sol-bg/60 p-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      <TextField
                        id={`q-code-${idx}`}
                        label="코드"
                        value={q.code}
                        onChange={(code) => {
                          const next = [...content.programs.quarters];
                          next[idx] = { ...next[idx], code };
                          updateSection('programs', { quarters: next });
                        }}
                      />
                      <TextField
                        id={`q-label-${idx}`}
                        label="분기명"
                        value={q.q}
                        onChange={(qv) => {
                          const next = [...content.programs.quarters];
                          next[idx] = { ...next[idx], q: qv };
                          updateSection('programs', { quarters: next });
                        }}
                      />
                    </div>
                    <TextAreaField
                      id={`q-plan-${idx}`}
                      label="추진 내용"
                      rows={2}
                      value={q.plan}
                      onChange={(plan) => {
                        const next = [...content.programs.quarters];
                        next[idx] = { ...next[idx], plan };
                        updateSection('programs', { quarters: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-sol-border pt-5">
              <span className="block text-xs font-bold text-sol-forest">중기 발전 로드맵</span>
              <div className="grid gap-3 md:grid-cols-3">
                {content.programs.roadmap.map((r, idx) => (
                  <div key={idx} className="space-y-2 rounded-2xl border border-sol-border bg-sol-bg/60 p-3.5">
                    <TextField
                      id={`rm-year-${idx}`}
                      label="연도"
                      value={r.year}
                      onChange={(year) => {
                        const next = [...content.programs.roadmap];
                        next[idx] = { ...next[idx], year };
                        updateSection('programs', { roadmap: next });
                      }}
                    />
                    <TextField
                      id={`rm-goal-${idx}`}
                      label="단계 목표"
                      value={r.goal}
                      onChange={(goal) => {
                        const next = [...content.programs.roadmap];
                        next[idx] = { ...next[idx], goal };
                        updateSection('programs', { roadmap: next });
                      }}
                    />
                    <TextAreaField
                      id={`rm-desc-${idx}`}
                      label="세부 설명"
                      rows={2}
                      value={r.desc}
                      onChange={(desc) => {
                        const next = [...content.programs.roadmap];
                        next[idx] = { ...next[idx], desc };
                        updateSection('programs', { roadmap: next });
                      }}
                    />
                  </div>
                ))}
              </div>
              <TextField
                id="rm-footnote"
                label="로드맵 각주"
                value={content.programs.roadmapFootnote}
                onChange={(roadmapFootnote) => updateSection('programs', { roadmapFootnote })}
              />
            </div>
          </div>
        )}

        {/* 4. 회원 안내 */}
        {activeTab === 'membership' && (
          <div className="space-y-6">
            <ImageUploadField
              id="mem-banner-img"
              label="회원 안내 상단 이미지 (선택)"
              slot="membership-banner"
              url={content.membership.bannerImageUrl}
              disabled={!cmsTableReady}
              onChange={(bannerImageUrl) => updateSection('membership', { bannerImageUrl })}
              onFeedback={setFeedback}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="mem-desc"
                label="페이지 상단 소개 문구"
                value={content.membership.pageDesc}
                onChange={(pageDesc) => updateSection('membership', { pageDesc })}
              />
              <TextField
                id="mem-caption"
                label="이미지 설명 (캡션, 선택)"
                value={content.membership.bannerCaption}
                onChange={(bannerCaption) => updateSection('membership', { bannerCaption })}
              />
            </div>

            <TextField
              id="mem-elig"
              label="회원 구분 안내문"
              value={content.membership.eligibilityDesc}
              onChange={(eligibilityDesc) => updateSection('membership', { eligibilityDesc })}
            />

            <div className="space-y-3 border-t border-sol-border pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sol-forest">회원 구분 및 자격</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSection('membership', {
                      memberTypes: [...content.membership.memberTypes, { name: '', desc: '' }],
                    })
                  }
                  className="text-xs font-semibold text-sol-forest underline-offset-4 hover:underline"
                >
                  + 회원 유형 추가
                </button>
              </div>
              <div className="space-y-2.5">
                {content.membership.memberTypes.map((m, idx) => (
                  <div key={idx} className="grid gap-2 rounded-2xl border border-sol-border bg-sol-bg/60 p-3.5 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <TextField
                        id={`mt-name-${idx}`}
                        label="회원 유형"
                        value={m.name}
                        onChange={(name) => {
                          const next = [...content.membership.memberTypes];
                          next[idx] = { ...next[idx], name };
                          updateSection('membership', { memberTypes: next });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-8">
                      <TextField
                        id={`mt-desc-${idx}`}
                        label="자격 설명"
                        value={m.desc}
                        onChange={(desc) => {
                          const next = [...content.membership.memberTypes];
                          next[idx] = { ...next[idx], desc };
                          updateSection('membership', { memberTypes: next });
                        }}
                      />
                    </div>
                    <div className="flex items-end sm:col-span-1">
                      <button
                        type="button"
                        disabled={content.membership.memberTypes.length <= 1}
                        onClick={() =>
                          updateSection('membership', {
                            memberTypes: content.membership.memberTypes.filter((_, i) => i !== idx),
                          })
                        }
                        className="py-2 text-xs font-semibold text-sol-crimson hover:underline disabled:opacity-30"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-sol-border pt-5">
              <StringListEditor
                idPrefix="mem-acts"
                label="회원 활동 안내"
                items={content.membership.activities}
                onChange={(activities) => updateSection('membership', { activities })}
              />
            </div>

            <div className="grid gap-4 border-t border-sol-border pt-5 sm:grid-cols-2">
              <TextAreaField
                id="mem-proc"
                label="가입 절차 안내 박스"
                rows={3}
                value={content.membership.joinProcessNote}
                onChange={(joinProcessNote) => updateSection('membership', { joinProcessNote })}
              />
              <TextAreaField
                id="mem-trans"
                label="투명 운영 안내 박스"
                rows={3}
                value={content.membership.transparencyNote}
                onChange={(transparencyNote) => updateSection('membership', { transparencyNote })}
              />
            </div>
          </div>
        )}

        {/* 5. 공통·푸터 */}
        {activeTab === 'common' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="com-name"
                label="협회 공식 국문명"
                value={content.common.orgName}
                onChange={(orgName) => updateSection('common', { orgName })}
              />
              <TextField
                id="com-name-en"
                label="협회 영문명"
                value={content.common.orgNameEn}
                onChange={(orgNameEn) => updateSection('common', { orgNameEn })}
              />
            </div>
            <TextField
              id="com-addr"
              label="푸터 주사무소 안내"
              value={content.common.officeAddress}
              onChange={(officeAddress) => updateSection('common', { officeAddress })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="com-basis"
                label="설립 근거"
                value={content.common.legalBasis}
                onChange={(legalBasis) => updateSection('common', { legalBasis })}
              />
              <TextField
                id="com-law"
                label="관련 법령"
                value={content.common.relatedLaw}
                onChange={(relatedLaw) => updateSection('common', { relatedLaw })}
              />
            </div>
            <TextAreaField
              id="com-note"
              label="비영리 공익법인 안내 문구"
              rows={2}
              value={content.common.footerNote}
              onChange={(footerNote) => updateSection('common', { footerNote })}
            />
            <TextField
              id="com-copy"
              label="저작권 표기"
              value={content.common.copyright}
              onChange={(copyright) => updateSection('common', { copyright })}
            />
          </div>
        )}

        {/* 하단 저장/초기화 바 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sol-border pt-5">
          <button
            type="button"
            disabled={isPending || !cmsTableReady}
            onClick={handleReset}
            className="rounded-full border border-sol-border bg-sol-bg px-4 py-2 text-xs font-semibold text-sol-muted transition-colors hover:border-sol-crimson hover:text-sol-crimson disabled:opacity-40"
          >
            기본값으로 초기화
          </button>

          <button
            type="button"
            disabled={isPending || !cmsTableReady}
            onClick={handleSave}
            className="rounded-full bg-sol-forest px-6 py-2.5 text-sm font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep disabled:opacity-50"
          >
            {isPending ? '저장 중...' : `${currentTabMeta.label} 변경사항 저장`}
          </button>
        </div>
      </div>
    </div>
  );
}
