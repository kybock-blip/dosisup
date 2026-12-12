'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  resetSiteSectionAction,
  saveSiteSectionAction,
  type CmsActionResult,
} from '@/app/intranet/admin/site/actions';
import type { SiteContent, SiteSectionKey } from '@/lib/site-content';
import { AboutTab, HomeTab } from './site-editor/HomeAboutTabs';
import { ProgramsTab } from './site-editor/ProgramsTab';
import { CommonTab, MembershipTab } from './site-editor/MembershipCommonTabs';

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
        {activeTab === 'home' && (
          <HomeTab
            data={content.home}
            cmsTableReady={cmsTableReady}
            updateSection={updateSection}
            onFeedback={setFeedback}
          />
        )}
        {activeTab === 'about' && (
          <AboutTab
            data={content.about}
            cmsTableReady={cmsTableReady}
            updateSection={updateSection}
            onFeedback={setFeedback}
          />
        )}
        {activeTab === 'programs' && (
          <ProgramsTab
            data={content.programs}
            cmsTableReady={cmsTableReady}
            updateSection={updateSection}
            onFeedback={setFeedback}
          />
        )}
        {activeTab === 'membership' && (
          <MembershipTab
            data={content.membership}
            cmsTableReady={cmsTableReady}
            updateSection={updateSection}
            onFeedback={setFeedback}
          />
        )}
        {activeTab === 'common' && (
          <CommonTab data={content.common} updateSection={updateSection} />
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
