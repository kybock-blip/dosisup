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
        label="첫 화면 배경 이미지 (선택)"
        slot="home-hero"
        url={data.heroImageUrl}
        disabled={!cmsTableReady}
        defaultOpenPresets
        onChange={(heroImageUrl) => updateSection('home', { heroImageUrl })}
        onFeedback={onFeedback}
      />

      <TextField
        id="home-badge"
        label="상단 상태 안내 문구"
        value={data.badge}
        onChange={(badge) => updateSection('home', { badge })}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="home-title-1"
          label="첫 화면 제목 1줄"
          value={data.heroTitleLine1}
          onChange={(heroTitleLine1) => updateSection('home', { heroTitleLine1 })}
        />
        <TextField
          id="home-title-2"
          label="첫 화면 제목 2줄"
          value={data.heroTitleLine2}
          onChange={(heroTitleLine2) => updateSection('home', { heroTitleLine2 })}
        />
      </div>

      <TextAreaField
        id="home-desc"
        label="첫 화면 소개 본문"
        value={data.heroDesc}
        onChange={(heroDesc) => updateSection('home', { heroDesc })}
        rows={3}
      />

      <div className="space-y-3 border-t border-[#d8ddd9] pt-5">
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold text-[#1b4d35]">첫 화면 하단 협회 핵심 안내</span>
          <button
            type="button"
            onClick={() =>
              updateSection('home', {
                highlights: [...data.highlights, { label: '', value: '', desc: '' }],
              })
            }
            className="min-h-[44px] text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
          >
            + 항목 추가
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {data.highlights.map((h, idx) => (
            <div key={idx} className="space-y-2 rounded-[4px] border border-[#d8ddd9] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#1b4d35]">항목 {idx + 1}</span>
                <button
                  type="button"
                  disabled={data.highlights.length <= 1}
                  onClick={() =>
                    updateSection('home', {
                      highlights: data.highlights.filter((_, i) => i !== idx),
                    })
                  }
                  className="min-h-[44px] text-[14px] font-semibold text-[#9e2a2b] hover:underline disabled:opacity-30"
                >
                  삭제
                </button>
              </div>
              <TextField
                id={`hi-label-${idx}`}
                label="항목명"
                value={h.label}
                onChange={(label) =>
                  updateSection('home', { highlights: replaceAt(data.highlights, idx, { label }) })
                }
              />
              <TextField
                id={`hi-val-${idx}`}
                label="내용"
                value={h.value}
                onChange={(value) =>
                  updateSection('home', { highlights: replaceAt(data.highlights, idx, { value }) })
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
            label="목적사업 섹션 제목"
            value={data.programsHeading}
            onChange={(programsHeading) => updateSection('home', { programsHeading })}
          />
          <TextField
            id="home-prog-sub"
            label="목적사업 섹션 부제"
            value={data.programsSubheading}
            onChange={(programsSubheading) => updateSection('home', { programsSubheading })}
          />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold text-[#1b4d35]">주요 목적사업 목록</span>
          <button
            type="button"
            onClick={() =>
              updateSection('home', {
                corePrograms: [
                  ...data.corePrograms,
                  { title: '', basis: '정관 제4조', desc: '' },
                ],
              })
            }
            className="min-h-[44px] text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
          >
            + 사업 추가
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {data.corePrograms.map((p, idx) => (
            <div key={idx} className="space-y-2 rounded-[4px] border border-[#d8ddd9] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#1b4d35]">사업 {idx + 1}</span>
                <button
                  type="button"
                  disabled={data.corePrograms.length <= 1}
                  onClick={() =>
                    updateSection('home', {
                      corePrograms: data.corePrograms.filter((_, i) => i !== idx),
                    })
                  }
                  className="min-h-[44px] text-[14px] font-semibold text-[#9e2a2b] hover:underline disabled:opacity-30"
                >
                  삭제
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="sm:col-span-2">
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
                <TextField
                  id={`cp-basis-${idx}`}
                  label="정관 근거"
                  value={p.basis ?? '정관 제4조'}
                  onChange={(basis) =>
                    updateSection('home', {
                      corePrograms: replaceAt(data.corePrograms, idx, { basis }),
                    })
                  }
                />
              </div>
              <TextAreaField
                id={`cp-desc-${idx}`}
                label="주요 추진 내용"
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
          label="하단 회원 참여 박스 제목"
          value={data.joinTitle}
          onChange={(joinTitle) => updateSection('home', { joinTitle })}
        />
        <TextAreaField
          id="home-join-desc"
          label="하단 회원 참여 박스 설명"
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
            <div key={idx} className="grid gap-2 rounded-[4px] border border-[#d8ddd9] bg-white p-3.5 sm:grid-cols-12">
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
