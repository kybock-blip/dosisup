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
  { key: 'home', label: '첫 화면(메인)', previewHref: '/' },
  { key: 'about', label: '협회소개', previewHref: '/about' },
  { key: 'programs', label: '목적사업', previewHref: '/programs' },
  { key: 'membership', label: '회원·문의', previewHref: '/membership' },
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
          className="rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] p-4 text-[14px] leading-relaxed text-[#7a4f0b]"
        >
          <strong>초기 DB 설정 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/cms_schema.sql</code>을 한 번 실행하면 저장과 이미지 업로드 기능을 바로 사용할 수 있습니다.
        </div>
      )}

      {/* 탭 바 + 미리보기 링크 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d8ddd9] pb-4">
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
                className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[15px] transition-colors ${
                  active
                    ? 'bg-[#1b4d35] font-semibold text-white'
                    : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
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
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
        >
          {currentTabMeta.label} 보기 ↗
        </a>
      </div>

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

      <div className="space-y-6 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8">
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d8ddd9] pt-5">
          <button
            type="button"
            disabled={isPending || !cmsTableReady}
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#555e59] transition-colors hover:border-[#9e2a2b] hover:text-[#9e2a2b] disabled:opacity-40"
          >
            기본값으로 초기화
          </button>

          <button
            type="button"
            disabled={isPending || !cmsTableReady}
            onClick={handleSave}
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
          >
            {isPending ? '저장 중...' : `${currentTabMeta.label} 변경사항 저장`}
          </button>
        </div>
      </div>
    </div>
  );
}
