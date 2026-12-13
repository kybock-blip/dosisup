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

export function MembershipTab({
  data,
  cmsTableReady,
  updateSection,
  onFeedback,
}: {
  data: SiteContent['membership'];
  cmsTableReady: boolean;
  updateSection: UpdateSectionFn;
  onFeedback: (res: CmsActionResult) => void;
}) {
  return (
    <div className="space-y-6">
      <ImageUploadField
        id="mem-banner-img"
        label="회원 안내 상단 이미지 (선택)"
        slot="membership-banner"
        url={data.bannerImageUrl}
        disabled={!cmsTableReady}
        onChange={(bannerImageUrl) => updateSection('membership', { bannerImageUrl })}
        onFeedback={onFeedback}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="mem-desc"
          label="페이지 상단 소개 문구"
          value={data.pageDesc}
          onChange={(pageDesc) => updateSection('membership', { pageDesc })}
        />
        <TextField
          id="mem-caption"
          label="이미지 설명 (캡션, 선택)"
          value={data.bannerCaption}
          onChange={(bannerCaption) => updateSection('membership', { bannerCaption })}
        />
      </div>

      <TextField
        id="mem-elig"
        label="회원 구분 안내문"
        value={data.eligibilityDesc}
        onChange={(eligibilityDesc) => updateSection('membership', { eligibilityDesc })}
      />

      <div className="space-y-3 border-t border-[#d8ddd9] pt-5">
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold text-[#1b4d35]">회원 구분 및 자격</span>
          <button
            type="button"
            onClick={() =>
              updateSection('membership', {
                memberTypes: [...data.memberTypes, { name: '', desc: '' }],
              })
            }
            className="min-h-[44px] text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
          >
            + 회원 유형 추가
          </button>
        </div>
        <div className="space-y-2.5">
          {data.memberTypes.map((m, idx) => (
            <div key={idx} className="grid gap-2 rounded-[4px] border border-[#d8ddd9] bg-white p-3.5 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <TextField
                  id={`mt-name-${idx}`}
                  label="회원 유형"
                  value={m.name}
                  onChange={(name) =>
                    updateSection('membership', {
                      memberTypes: replaceAt(data.memberTypes, idx, { name }),
                    })
                  }
                />
              </div>
              <div className="sm:col-span-8">
                <TextField
                  id={`mt-desc-${idx}`}
                  label="자격 설명"
                  value={m.desc}
                  onChange={(desc) =>
                    updateSection('membership', {
                      memberTypes: replaceAt(data.memberTypes, idx, { desc }),
                    })
                  }
                />
              </div>
              <div className="flex items-end sm:col-span-1">
                <button
                  type="button"
                  disabled={data.memberTypes.length <= 1}
                  onClick={() =>
                    updateSection('membership', {
                      memberTypes: data.memberTypes.filter((_, i) => i !== idx),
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

      <div className="border-t border-[#d8ddd9] pt-5">
        <StringListEditor
          idPrefix="mem-acts"
          label="회원 활동 안내"
          items={data.activities}
          onChange={(activities) => updateSection('membership', { activities })}
        />
      </div>

      <div className="grid gap-4 border-t border-[#d8ddd9] pt-5 sm:grid-cols-2">
        <TextAreaField
          id="mem-proc"
          label="가입 절차 안내 박스"
          rows={3}
          value={data.joinProcessNote}
          onChange={(joinProcessNote) => updateSection('membership', { joinProcessNote })}
        />
        <TextAreaField
          id="mem-trans"
          label="투명 운영 안내 박스"
          rows={3}
          value={data.transparencyNote}
          onChange={(transparencyNote) => updateSection('membership', { transparencyNote })}
        />
      </div>
    </div>
  );
}

export function CommonTab({
  data,
  updateSection,
}: {
  data: SiteContent['common'];
  updateSection: UpdateSectionFn;
}) {
  return (
    <div className="space-y-4">
      <TextField
        id="com-status"
        label="상단 유틸리티 바 상태 문구"
        value={data.statusLabel}
        onChange={(statusLabel) => updateSection('common', { statusLabel })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="com-name"
          label="협회 공식 국문명"
          value={data.orgName}
          onChange={(orgName) => updateSection('common', { orgName })}
        />
        <TextField
          id="com-name-en"
          label="협회 영문명"
          value={data.orgNameEn}
          onChange={(orgNameEn) => updateSection('common', { orgNameEn })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          id="com-rep"
          label="푸터 대표자"
          value={data.representative}
          onChange={(representative) => updateSection('common', { representative })}
        />
        <TextField
          id="com-phone"
          label="푸터 연락처"
          value={data.phone}
          onChange={(phone) => updateSection('common', { phone })}
        />
        <TextField
          id="com-email"
          label="푸터 이메일"
          value={data.email}
          onChange={(email) => updateSection('common', { email })}
        />
      </div>
      <TextField
        id="com-addr"
        label="푸터 주사무소 안내"
        value={data.officeAddress}
        onChange={(officeAddress) => updateSection('common', { officeAddress })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="com-basis"
          label="설립 근거"
          value={data.legalBasis}
          onChange={(legalBasis) => updateSection('common', { legalBasis })}
        />
        <TextField
          id="com-law"
          label="관련 법령"
          value={data.relatedLaw}
          onChange={(relatedLaw) => updateSection('common', { relatedLaw })}
        />
      </div>
      <TextAreaField
        id="com-note"
        label="비영리 공익법인 안내 문구"
        rows={2}
        value={data.footerNote}
        onChange={(footerNote) => updateSection('common', { footerNote })}
      />
      <TextField
        id="com-copy"
        label="저작권 표기"
        value={data.copyright}
        onChange={(copyright) => updateSection('common', { copyright })}
      />
    </div>
  );
}
