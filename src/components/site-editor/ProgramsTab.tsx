'use client';

import type { CmsActionResult } from '@/app/intranet/admin/site/actions';
import type { SiteContent } from '@/lib/site-content';
import {
  ImageUploadField,
  replaceAt,
  TextAreaField,
  TextField,
  type UpdateSectionFn,
} from './fields';

export function ProgramsTab({
  data,
  cmsTableReady,
  updateSection,
  onFeedback,
}: {
  data: SiteContent['programs'];
  cmsTableReady: boolean;
  updateSection: UpdateSectionFn;
  onFeedback: (res: CmsActionResult) => void;
}) {
  return (
    <div className="space-y-6">
      <ImageUploadField
        id="prog-banner-img"
        label="주요사업 상단 이미지 (선택)"
        slot="programs-banner"
        url={data.bannerImageUrl}
        disabled={!cmsTableReady}
        onChange={(bannerImageUrl) => updateSection('programs', { bannerImageUrl })}
        onFeedback={onFeedback}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="prog-desc"
          label="페이지 상단 소개 문구"
          value={data.pageDesc}
          onChange={(pageDesc) => updateSection('programs', { pageDesc })}
        />
        <TextField
          id="prog-caption"
          label="이미지 설명 (캡션, 선택)"
          value={data.bannerCaption}
          onChange={(bannerCaption) => updateSection('programs', { bannerCaption })}
        />
      </div>

      <div className="space-y-3 border-t border-[#d8ddd9] pt-5">
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold text-[#1b4d35]">중점 추진사업 목록</span>
          <button
            type="button"
            onClick={() =>
              updateSection('programs', {
                annualPrograms: [
                  ...data.annualPrograms,
                  { name: '', basis: '정관 제4조', detail: '', method: '' },
                ],
              })
            }
            className="min-h-[44px] text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
          >
            + 사업 추가
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {data.annualPrograms.map((p, idx) => (
            <div key={idx} className="space-y-2 rounded-[4px] border border-[#d8ddd9] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#1b4d35]">사업 {idx + 1}</span>
                <button
                  type="button"
                  disabled={data.annualPrograms.length <= 1}
                  onClick={() =>
                    updateSection('programs', {
                      annualPrograms: data.annualPrograms.filter((_, i) => i !== idx),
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
                    id={`ap-name-${idx}`}
                    label="사업명"
                    value={p.name}
                    onChange={(name) =>
                      updateSection('programs', {
                        annualPrograms: replaceAt(data.annualPrograms, idx, { name }),
                      })
                    }
                  />
                </div>
                <TextField
                  id={`ap-basis-${idx}`}
                  label="정관 근거"
                  value={p.basis ?? '정관 제4조'}
                  onChange={(basis) =>
                    updateSection('programs', {
                      annualPrograms: replaceAt(data.annualPrograms, idx, { basis }),
                    })
                  }
                />
              </div>
              <TextAreaField
                id={`ap-detail-${idx}`}
                label="내용"
                rows={2}
                value={p.detail}
                onChange={(detail) =>
                  updateSection('programs', {
                    annualPrograms: replaceAt(data.annualPrograms, idx, { detail }),
                  })
                }
              />
              <TextField
                id={`ap-method-${idx}`}
                label="추진 방법"
                value={p.method}
                onChange={(method) =>
                  updateSection('programs', {
                    annualPrograms: replaceAt(data.annualPrograms, idx, { method }),
                  })
                }
              />
            </div>
          ))}
        </div>
        <TextField
          id="prog-footnote"
          label="사업 안내 각주"
          value={data.programFootnote}
          onChange={(programFootnote) => updateSection('programs', { programFootnote })}
        />
      </div>

      <div className="space-y-3 border-t border-[#d8ddd9] pt-5">
        <span className="block text-[14px] font-bold text-[#1b4d35]">연간 분기별 추진 일정</span>
        <div className="grid gap-3 sm:grid-cols-2">
          {data.quarters.map((q, idx) => (
            <div key={idx} className="space-y-2 rounded-[4px] border border-[#d8ddd9] bg-white p-3.5">
              <TextField
                id={`q-label-${idx}`}
                label="분기명"
                value={q.q}
                onChange={(qv) =>
                  updateSection('programs', { quarters: replaceAt(data.quarters, idx, { q: qv }) })
                }
              />
              <TextAreaField
                id={`q-plan-${idx}`}
                label="추진 내용"
                rows={2}
                value={q.plan}
                onChange={(plan) =>
                  updateSection('programs', { quarters: replaceAt(data.quarters, idx, { plan }) })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 border-t border-[#d8ddd9] pt-5">
        <span className="block text-[14px] font-bold text-[#1b4d35]">중기 발전 로드맵</span>
        <div className="grid gap-3 md:grid-cols-3">
          {data.roadmap.map((r, idx) => (
            <div key={idx} className="space-y-2 rounded-[4px] border border-[#d8ddd9] bg-white p-3.5">
              <TextField
                id={`rm-year-${idx}`}
                label="연도"
                value={r.year}
                onChange={(year) =>
                  updateSection('programs', { roadmap: replaceAt(data.roadmap, idx, { year }) })
                }
              />
              <TextField
                id={`rm-goal-${idx}`}
                label="단계 목표"
                value={r.goal}
                onChange={(goal) =>
                  updateSection('programs', { roadmap: replaceAt(data.roadmap, idx, { goal }) })
                }
              />
              <TextAreaField
                id={`rm-desc-${idx}`}
                label="세부 설명"
                rows={2}
                value={r.desc}
                onChange={(desc) =>
                  updateSection('programs', { roadmap: replaceAt(data.roadmap, idx, { desc }) })
                }
              />
            </div>
          ))}
        </div>
        <TextField
          id="rm-footnote"
          label="로드맵 각주"
          value={data.roadmapFootnote}
          onChange={(roadmapFootnote) => updateSection('programs', { roadmapFootnote })}
        />
      </div>
    </div>
  );
}
