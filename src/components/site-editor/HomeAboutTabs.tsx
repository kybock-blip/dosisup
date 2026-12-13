'use client';

import type { CmsActionResult } from '@/app/intranet/admin/site/actions';
import type { SiteContent } from '@/lib/site-content';
import {
  ImageUploadField,
  replaceAt,
  StringListEditor,
  TextAreaField,
  TextField,
  type UpdateSectionFn,
} from './fields';

export function HomeTab({
  data,
  cmsTableReady,
  updateSection,
  onFeedback,
}: {
  data: SiteContent['home'];
  cmsTableReady: boolean;
  updateSection: UpdateSectionFn;
  onFeedback: (res: CmsActionResult) => void;
}) {
  return (
    <div className="space-y-6">
      <ImageUploadField
        id="home-hero-img"
        label="히어로 배너 배경 이미지 (선택)"
        slot="home-hero"
        url={data.heroImageUrl}
        disabled={!cmsTableReady}
        onChange={(heroImageUrl) => updateSection('home', { heroImageUrl })}
        onFeedback={onFeedback}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="home-badge"
          label="상단 배지 문구"
          value={data.badge}
          onChange={(badge) => updateSection('home', { badge })}
        />
        <TextField
          id="home-impact-badge"
          label="지표 카드 우측 배지"
          value={data.impactBadge}
          onChange={(impactBadge) => updateSection('home', { impactBadge })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="home-title-1"
          label="메인 제목 1줄"
          value={data.heroTitleLine1}
          onChange={(heroTitleLine1) => updateSection('home', { heroTitleLine1 })}
        />
        <TextField
          id="home-title-2"
          label="메인 제목 2줄 (앞부분)"
          value={data.heroTitleLine2}
          onChange={(heroTitleLine2) => updateSection('home', { heroTitleLine2 })}
        />
        <TextField
          id="home-title-hi"
          label="메인 제목 강조 문구 (노란색)"
          value={data.heroTitleHighlight}
          onChange={(heroTitleHighlight) => updateSection('home', { heroTitleHighlight })}
        />
        <TextField
          id="home-title-suf"
          label="메인 제목 마무리"
          value={data.heroTitleSuffix}
          onChange={(heroTitleSuffix) => updateSection('home', { heroTitleSuffix })}
        />
      </div>

      <TextAreaField
        id="home-desc"
        label="메인 소개 본문"
        value={data.heroDesc}
        onChange={(heroDesc) => updateSection('home', { heroDesc })}
        rows={3}
      />

      <div className="space-y-3 border-t border-[#d8ddd9] pt-5">
        <span className="block text-[14px] font-bold text-[#1b4d35]">핵심 현황 지표 (4개)</span>
        <div className="grid gap-3 sm:grid-cols-2">
          {data.highlights.map((h, idx) => (
            <div key={idx} className="space-y-2 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-3.5">
              <div className="grid grid-cols-2 gap-2">
                <TextField
                  id={`hi-label-${idx}`}
                  label={`지표 ${idx + 1} 라벨`}
                  value={h.label}
                  onChange={(label) =>
                    updateSection('home', { highlights: replaceAt(data.highlights, idx, { label }) })
                  }
                />
                <TextField
                  id={`hi-val-${idx}`}
                  label="값"
                  value={h.value}
                  onChange={(value) =>
                    updateSection('home', { highlights: replaceAt(data.highlights, idx, { value }) })
                  }
                />
              </div>
              <TextField
                id={`hi-desc-${idx}`}
                label="설명"
                value={h.desc}
                onChange={(desc) =>
                  updateSection('home', { highlights: replaceAt(data.highlights, idx, { desc }) })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 border-t border-[#d8ddd9] pt-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="home-prog-h"
            label="주요사업 섹션 제목"
            value={data.programsHeading}
            onChange={(programsHeading) => updateSection('home', { programsHeading })}
          />
          <TextField
            id="home-prog-sub"
            label="주요사업 섹션 부제"
            value={data.programsSubheading}
            onChange={(programsSubheading) => updateSection('home', { programsSubheading })}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {data.corePrograms.map((p, idx) => (
            <div key={idx} className="space-y-2 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-4">
              <div className="grid grid-cols-3 gap-2">
                <TextField
                  id={`cp-code-${idx}`}
                  label="번호"
                  value={p.code}
                  onChange={(code) =>
                    updateSection('home', {
                      corePrograms: replaceAt(data.corePrograms, idx, { code }),
                    })
                  }
                />
                <TextField
                  id={`cp-tag-${idx}`}
                  label="영문 태그"
                  value={p.tag}
                  onChange={(tag) =>
                    updateSection('home', {
                      corePrograms: replaceAt(data.corePrograms, idx, { tag }),
                    })
                  }
                />
                <TextField
                  id={`cp-title-${idx}`}
                  label="사업명"
                  value={p.title}
                  onChange={(title) =>
                    updateSection('home', {
                      corePrograms: replaceAt(data.corePrograms, idx, { title }),
                    })
                  }
                />
              </div>
              <TextAreaField
                id={`cp-desc-${idx}`}
                label="설명"
                rows={2}
                value={p.desc}
                onChange={(desc) =>
                  updateSection('home', {
                    corePrograms: replaceAt(data.corePrograms, idx, { desc }),
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 border-t border-[#d8ddd9] pt-5 sm:grid-cols-2">
        <TextField
          id="home-join-title"
          label="우측 회원 참여 박스 제목"
          value={data.joinTitle}
          onChange={(joinTitle) => updateSection('home', { joinTitle })}
        />
        <TextAreaField
          id="home-join-desc"
          label="우측 회원 참여 박스 설명"
          rows={2}
          value={data.joinDesc}
          onChange={(joinDesc) => updateSection('home', { joinDesc })}
        />
      </div>
    </div>
  );
}

export function AboutTab({
  data,
  cmsTableReady,
  updateSection,
  onFeedback,
}: {
  data: SiteContent['about'];
  cmsTableReady: boolean;
  updateSection: UpdateSectionFn;
  onFeedback: (res: CmsActionResult) => void;
}) {
  return (
    <div className="space-y-6">
      <ImageUploadField
        id="about-banner-img"
        label="협회소개 상단 이미지 (선택)"
        slot="about-banner"
        url={data.bannerImageUrl}
        disabled={!cmsTableReady}
        onChange={(bannerImageUrl) => updateSection('about', { bannerImageUrl })}
        onFeedback={onFeedback}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="about-desc"
          label="페이지 상단 소개 문구"
          value={data.pageDesc}
          onChange={(pageDesc) => updateSection('about', { pageDesc })}
        />
        <TextField
          id="about-caption"
          label="이미지 설명 (캡션, 선택)"
          value={data.bannerCaption}
          onChange={(bannerCaption) => updateSection('about', { bannerCaption })}
        />
      </div>

      <div className="border-t border-[#d8ddd9] pt-5">
        <StringListEditor
          idPrefix="about-purpose"
          label="설립 취지 및 목적 문단"
          items={data.purposeParagraphs}
          multiline
          addLabel="+ 문단 추가"
          onChange={(purposeParagraphs) => updateSection('about', { purposeParagraphs })}
        />
      </div>

      <div className="border-t border-[#d8ddd9] pt-5">
        <StringListEditor
          idPrefix="about-effects"
          label="기대 효과"
          items={data.expectedEffects}
          onChange={(expectedEffects) => updateSection('about', { expectedEffects })}
        />
      </div>

      <div className="space-y-4 border-t border-[#d8ddd9] pt-5">
        <TextField
          id="about-org-sub"
          label="조직 안내 부제"
          value={data.orgSubtitle}
          onChange={(orgSubtitle) => updateSection('about', { orgSubtitle })}
        />
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold text-[#1b4d35]">기구 구성표</span>
          <button
            type="button"
            onClick={() =>
              updateSection('about', {
                orgUnits: [...data.orgUnits, { name: '', members: '', role: '' }],
              })
            }
            className="min-h-[44px] text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
          >
            + 기구 추가
          </button>
        </div>
        <div className="space-y-3">
          {data.orgUnits.map((u, idx) => (
            <div key={idx} className="grid gap-2 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-3.5 sm:grid-cols-12">
              <div className="sm:col-span-2">
                <TextField
                  id={`org-name-${idx}`}
                  label="구분"
                  value={u.name}
                  onChange={(name) =>
                    updateSection('about', { orgUnits: replaceAt(data.orgUnits, idx, { name }) })
                  }
                />
              </div>
              <div className="sm:col-span-4">
                <TextField
                  id={`org-mem-${idx}`}
                  label="구성"
                  value={u.members}
                  onChange={(members) =>
                    updateSection('about', {
                      orgUnits: replaceAt(data.orgUnits, idx, { members }),
                    })
                  }
                />
              </div>
              <div className="sm:col-span-5">
                <TextField
                  id={`org-role-${idx}`}
                  label="주요 역할"
                  value={u.role}
                  onChange={(role) =>
                    updateSection('about', { orgUnits: replaceAt(data.orgUnits, idx, { role }) })
                  }
                />
              </div>
              <div className="flex items-end sm:col-span-1">
                <button
                  type="button"
                  disabled={data.orgUnits.length <= 1}
                  onClick={() =>
                    updateSection('about', {
                      orgUnits: data.orgUnits.filter((_, i) => i !== idx),
                    })
                  }
                  className="min-h-[44px] py-2 text-[14px] font-semibold text-[#9e2a2b] hover:underline disabled:opacity-30"
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 border-t border-[#d8ddd9] pt-5 sm:grid-cols-2">
        <TextField
          id="about-hq-addr"
          label="주사무소 예정 소재지"
          value={data.hqAddress}
          onChange={(hqAddress) => updateSection('about', { hqAddress })}
        />
        <TextField
          id="about-hq-partners"
          label="협력 기관"
          value={data.hqPartners}
          onChange={(hqPartners) => updateSection('about', { hqPartners })}
        />
      </div>
    </div>
  );
}
