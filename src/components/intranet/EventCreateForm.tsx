'use client';

import { useRef, useState } from 'react';
import { uploadSiteImageAction } from '@/app/intranet/admin/site/actions';
import type { AdminEventResult } from '@/app/intranet/admin/events/actions';
import {
  EVENT_CATEGORIES,
  EVENT_STATUS_OVERRIDE_LABEL,
  type EventStatusOverride,
} from '@/lib/events-members';

export function EventCreateForm({
  today,
  eventsTableReady,
  isPending,
  inputClassName,
  onCreate,
  onFeedback,
}: {
  today: string;
  eventsTableReady: boolean;
  isPending: boolean;
  inputClassName: string;
  onCreate: (formData: FormData, resetFields: () => void) => void;
  onFeedback: (res: AdminEventResult) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [posterUrl, setPosterUrl] = useState('');
  const [uploadingPoster, setUploadingPoster] = useState(false);

  async function handlePosterUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPoster(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('slot', 'events-poster');
    const res = await uploadSiteImageAction(fd);
    setUploadingPoster(false);
    if (res.ok && res.url) {
      setPosterUrl(res.url);
    }
    onFeedback({ ok: res.ok, message: res.message });
  }

  return (
    <section className="rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8">
      <h2 className="text-lg font-bold text-[#222222]">새 교육·행사 공고 등록</h2>
      <form
        ref={formRef}
        action={(fd) =>
          onCreate(fd, () => {
            formRef.current?.reset();
            setPosterUrl('');
          })
        }
        className="mt-5 grid gap-4 sm:grid-cols-6"
      >
        <div className="sm:col-span-3">
          <label htmlFor="ev-title" className="block text-[14px] font-semibold text-[#222222]">
            공고 제목
          </label>
          <input
            id="ev-title"
            name="title"
            required
            placeholder="예: 2027 도시숲 수목관리 실무 세미나"
            className={inputClassName}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-cat" className="block text-[14px] font-semibold text-[#222222]">
            구분
          </label>
          <select id="ev-cat" name="category" defaultValue={EVENT_CATEGORIES[0]} className={inputClassName}>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ev-cap" className="block text-[14px] font-semibold text-[#222222]">
            정원 (0=무제한)
          </label>
          <input id="ev-cap" name="capacity" type="number" min={0} defaultValue={30} className={inputClassName} />
        </div>

        <div>
          <label htmlFor="ev-start" className="block text-[14px] font-semibold text-[#222222]">
            접수 시작일
          </label>
          <input id="ev-start" name="apply_start" type="date" required defaultValue={today} className={inputClassName} />
        </div>
        <div>
          <label htmlFor="ev-end" className="block text-[14px] font-semibold text-[#222222]">
            접수 마감일
          </label>
          <input id="ev-end" name="apply_end" type="date" required defaultValue={today} className={inputClassName} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-date" className="block text-[14px] font-semibold text-[#222222]">
            행사 일시
          </label>
          <input id="ev-date" name="event_date" placeholder="예: 2027.03.15(토) 14:00~17:00" className={inputClassName} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-loc" className="block text-[14px] font-semibold text-[#222222]">
            장소
          </label>
          <input id="ev-loc" name="location" placeholder="예: 수원시 장안구 연수원 대강당" className={inputClassName} />
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="ev-summary" className="block text-[14px] font-semibold text-[#222222]">
            한 줄 요약
          </label>
          <input id="ev-summary" name="summary" placeholder="목록 카드에 표시될 요약 문구" className={inputClassName} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ev-override" className="block text-[14px] font-semibold text-[#222222]">
            상태 제어
          </label>
          <select id="ev-override" name="status_override" defaultValue="auto" className={inputClassName}>
            {(Object.keys(EVENT_STATUS_OVERRIDE_LABEL) as EventStatusOverride[]).map((k) => (
              <option key={k} value={k}>
                {EVENT_STATUS_OVERRIDE_LABEL[k]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4">
          <label htmlFor="ev-poster" className="block text-[14px] font-semibold text-[#222222]">
            포스터 이미지 URL (선택)
          </label>
          <input
            id="ev-poster"
            name="poster_url"
            type="url"
            value={posterUrl}
            onChange={(e) => setPosterUrl(e.target.value)}
            placeholder="https://... (우측 업로드 버튼으로 자동 입력)"
            className={inputClassName}
          />
        </div>
        <div className="flex items-end sm:col-span-2">
          <label
            htmlFor="ev-poster-file"
            className={`inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-[6px] border border-[#1b4d35] bg-[#f6f7f6] px-4 py-2 text-center text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] sm:w-auto ${
              uploadingPoster ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            {uploadingPoster ? '업로드 중...' : '포스터 이미지 업로드 (5MB)'}
          </label>
          <input
            id="ev-poster-file"
            type="file"
            accept="image/*"
            disabled={uploadingPoster}
            onChange={handlePosterUpload}
            className="sr-only"
          />
        </div>

        <div className="sm:col-span-6">
          <label htmlFor="ev-content" className="block text-[14px] font-semibold text-[#222222]">
            상세 안내 내용
          </label>
          <textarea
            id="ev-content"
            name="content"
            rows={4}
            placeholder="세부 일정, 준비물, 안내사항 등을 입력하세요"
            className={inputClassName}
          />
        </div>

        <div className="flex justify-end sm:col-span-6">
          <button
            type="submit"
            disabled={isPending || !eventsTableReady}
            className="min-h-[44px] rounded-[6px] bg-[#1b4d35] px-6 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
          >
            {isPending ? '저장 중...' : '+ 행사 공고 등록'}
          </button>
        </div>
      </form>
    </section>
  );
}
