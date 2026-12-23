'use client';

import { useMemo, useState, useTransition } from 'react';
import {
  deleteActivityAction,
  importFromEventAction,
  upsertActivityAction,
  type ActivityActionResult,
} from '@/app/intranet/admin/activities/actions';
import { uploadSiteImageAction } from '@/app/intranet/admin/site/actions';
import {
  ActivityReportPrintView,
  NpoRegistrationChecklist,
  type ChecklistStats,
} from '@/components/intranet/ActivityChecklistAndPrint';
import type { EventRow } from '@/lib/events-members';
import {
  ACTIVITY_TYPE_LABEL,
  DRIVE_ARCHIVE_LINKS,
  downloadUtf8Csv,
  type ActivityType,
  type PublicActivityRow,
} from '@/lib/npo-erp';

type PeriodFilter = 'last12m' | 'year' | 'all';

const INPUT_CLS =
  'min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

const ACTIVITY_TYPES: ActivityType[] = [
  'education',
  'campaign',
  'research',
  'volunteer',
  'cooperation',
];

function computeSpanMonths(rows: PublicActivityRow[]): number {
  if (rows.length === 0) return 0;
  let minDate = rows[0].start_date;
  let maxDate = rows[0].end_date || rows[0].start_date;
  for (const r of rows) {
    if (r.start_date && r.start_date < minDate) minDate = r.start_date;
    const end = r.end_date || r.start_date;
    if (end && end > maxDate) maxDate = end;
  }
  const [y1, m1] = minDate.split('-').map(Number);
  const [y2, m2] = maxDate.split('-').map(Number);
  if (!y1 || !m1 || !y2 || !m2) return 0;
  return Math.max(1, (y2 - y1) * 12 + (m2 - m1) + 1);
}

export default function AdminActivitiesManager({
  activities,
  events,
  checklistStats,
}: {
  activities: PublicActivityRow[];
  events: Pick<EventRow, 'id' | 'title' | 'category' | 'apply_start' | 'apply_end' | 'location'>[];
  checklistStats: Omit<ChecklistStats, 'last12mPublicCount' | 'spanMonths'>;
}) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<ActivityActionResult | null>(null);
  const [period, setPeriod] = useState<PeriodFilter>('last12m');
  const [typeFilter, setTypeFilter] = useState<'all' | ActivityType>('all');
  const [formKey, setFormKey] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState('');

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const cutoff12mIso = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().slice(0, 10);
  }, []);
  const currentYear = todayIso.slice(0, 4);

  const publicActivities = useMemo(
    () => activities.filter((a) => a.is_public_benefit),
    [activities]
  );

  const last12mPublicCount = useMemo(
    () => publicActivities.filter((a) => (a.end_date || a.start_date) >= cutoff12mIso).length,
    [publicActivities, cutoff12mIso]
  );

  const spanMonths = useMemo(() => computeSpanMonths(publicActivities), [publicActivities]);

  const filteredActivities = useMemo(() => {
    return activities.filter((a) => {
      if (typeFilter !== 'all' && a.activity_type !== typeFilter) return false;
      const end = a.end_date || a.start_date;
      if (period === 'last12m' && end < cutoff12mIso) return false;
      if (period === 'year' && !a.start_date.startsWith(currentYear) && !end.startsWith(currentYear)) {
        return false;
      }
      return true;
    });
  }, [activities, typeFilter, period, cutoff12mIso, currentYear]);

  const totalParticipants = useMemo(
    () => filteredActivities.reduce((sum, a) => sum + (a.participant_count || 0), 0),
    [filteredActivities]
  );

  const proofCount = useMemo(
    () =>
      filteredActivities.filter(
        (a) => Boolean(a.drive_url) || Boolean(a.press_url) || a.photo_urls.length > 0
      ).length,
    [filteredActivities]
  );

  const linkedEventIds = useMemo(
    () => new Set(activities.map((a) => a.event_id).filter(Boolean) as string[]),
    [activities]
  );

  const unlinkedEvents = useMemo(
    () => events.filter((ev) => !linkedEventIds.has(ev.id)),
    [events, linkedEventIds]
  );

  const periodLabel =
    period === 'last12m'
      ? `최근 1년 (${cutoff12mIso} ~ ${todayIso})`
      : period === 'year'
        ? `${currentYear}년`
        : '전체 기간';

  function runAction(fn: () => Promise<ActivityActionResult>, onSuccess?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback(res);
      if (res.ok && onSuccess) onSuccess();
    });
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (photos.length >= 3) {
      setFeedback({ ok: false, message: '증빙 사진은 활동당 최대 3장까지 첨부할 수 있습니다.' });
      return;
    }
    setUploading(true);
    setFeedback(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('slot', 'activities');
      const res = await uploadSiteImageAction(fd);
      if (res.ok && res.url) {
        setPhotos((prev) => [...prev, res.url!].slice(0, 3));
        setFeedback({ ok: true, message: '사진이 업로드되었습니다. 아래 "실적 등록"을 눌러 저장하세요.' });
      } else {
        setFeedback({ ok: false, message: res.message });
      }
    } finally {
      setUploading(false);
    }
  }

  function handleCsvDownload() {
    downloadUtf8Csv(
      `한국도시숲진흥협회_공익활동실적서_${todayIso}.csv`,
      [
        '활동유형',
        '공익활동여부',
        '사업·활동명',
        '시작일',
        '종료일',
        '장소',
        '대상',
        '참여인원',
        '요약',
        '주요성과',
        '사진수',
        'Drive링크',
        '보도링크',
      ],
      filteredActivities.map((a) => [
        ACTIVITY_TYPE_LABEL[a.activity_type],
        a.is_public_benefit ? '예' : '아니오',
        a.title,
        a.start_date,
        a.end_date,
        a.location,
        a.target_group,
        a.participant_count,
        a.summary,
        a.outcomes,
        a.photo_urls.length,
        a.drive_url,
        a.press_url,
      ])
    );
  }

  return (
    <div className="space-y-8">
      {/* KPI 카드 */}
      <section className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-medium text-[#555e59]">조회 공익활동 건수</p>
          <p className="mt-1 font-mono text-[28px] font-bold text-[#222222] tabular-nums">
            {filteredActivities.length}건
          </p>
          <p className="mt-1 text-[13px] text-[#555e59]">전체 누적 {activities.length}건</p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-medium text-[#555e59]">누적 참여 인원</p>
          <p className="mt-1 font-mono text-[28px] font-bold text-[#1b4d35] tabular-nums">
            {totalParticipants.toLocaleString('ko-KR')}명
          </p>
          <p className="mt-1 text-[13px] text-[#555e59]">{periodLabel}</p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-medium text-[#555e59]">활동 지속 기간</p>
          <p className="mt-1 font-mono text-[28px] font-bold text-[#222222] tabular-nums">
            {spanMonths}개월
          </p>
          <p className="mt-1 text-[13px] text-[#555e59]">등록 요건 기준 12개월 이상</p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-medium text-[#555e59]">증빙 첨부 완료</p>
          <p className="mt-1 font-mono text-[28px] font-bold text-[#222222] tabular-nums">
            {proofCount} / {filteredActivities.length}건
          </p>
          <p className="mt-1 text-[13px] text-[#555e59]">사진·Drive·보도자료 중 1개 이상</p>
        </div>
      </section>

      {feedback && (
        <div
          role="status"
          className={`no-print rounded-[4px] border px-4 py-3 text-[14px] font-medium ${
            feedback.ok
              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
              : 'border-[#9e2a2b]/30 bg-[#fbeaea] text-[#9e2a2b]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* 필터 & 출력 도구 */}
      <section className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-4">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="act-period" className="block text-[13px] font-semibold text-[#555e59]">
              조회 기간
            </label>
            <select
              id="act-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
              className={`mt-1 w-auto min-w-[140px] ${INPUT_CLS}`}
            >
              <option value="last12m">최근 1년</option>
              <option value="year">{currentYear}년</option>
              <option value="all">전체</option>
            </select>
          </div>
          <div>
            <label htmlFor="act-type-filter" className="block text-[13px] font-semibold text-[#555e59]">
              활동 유형
            </label>
            <select
              id="act-type-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | ActivityType)}
              className={`mt-1 w-auto min-w-[150px] ${INPUT_CLS}`}
            >
              <option value="all">전체 유형</option>
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {ACTIVITY_TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={filteredActivities.length === 0}
            onClick={handleCsvDownload}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0] disabled:opacity-40"
          >
            실적서 CSV ↓
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white hover:bg-[#143b28]"
          >
            실적서 A4 인쇄
          </button>
          <a
            href={DRIVE_ARCHIVE_LINKS.activities}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
          >
            Drive 공익활동 폴더 ↗
          </a>
        </div>
      </section>

      {/* 교육·행사 원클릭 이관 */}
      {unlinkedEvents.length > 0 && (
        <section className="no-print flex flex-wrap items-end justify-between gap-3 rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] p-4">
          <div className="min-w-[240px] flex-1">
            <label htmlFor="import-ev" className="block text-[14px] font-bold text-[#1b4d35]">
              미연결 교육·행사 실적 불러오기 ({unlinkedEvents.length}건)
            </label>
            <select
              id="import-ev"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className={`mt-1.5 ${INPUT_CLS}`}
            >
              <option value="">불러올 교육·행사를 선택하세요</option>
              {unlinkedEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  [{ev.apply_start}] {ev.title} ({ev.location || '장소 미기재'})
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={isPending || !selectedEventId}
            onClick={() =>
              runAction(
                () => importFromEventAction(selectedEventId),
                () => setSelectedEventId('')
              )
            }
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
          >
            행사 불러오기
          </button>
        </section>
      )}

      {/* 등록 폼 */}
      <section
        id="activities-form"
        className="no-print rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-6"
      >
        <h2 className="text-[18px] font-bold text-[#222222]">공익활동 실적 등록</h2>
        <form
          key={formKey}
          action={(fd) =>
            runAction(
              () => upsertActivityAction(fd),
              () => {
                setFormKey((k) => k + 1);
                setPhotos([]);
              }
            )
          }
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input type="hidden" name="photo_urls" value={JSON.stringify(photos)} />
          <div>
            <label htmlFor="ac-type" className="block text-[14px] font-semibold text-[#222222]">
              활동 유형
            </label>
            <select id="ac-type" name="activity_type" defaultValue="education" className={`mt-1 ${INPUT_CLS}`}>
              {ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {ACTIVITY_TYPE_LABEL[t]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ac-title" className="block text-[14px] font-semibold text-[#222222]">
              사업·활동명 *
            </label>
            <input
              id="ac-title"
              name="title"
              required
              placeholder="예: 2026년 시민 도시숲 수목진단 교육"
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="ac-public" className="block text-[14px] font-semibold text-[#222222]">
              공익활동 인정 여부
            </label>
            <select id="ac-public" name="is_public_benefit" defaultValue="true" className={`mt-1 ${INPUT_CLS}`}>
              <option value="true">예 (공익활동)</option>
              <option value="false">아니오 (내부·기타)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ac-start" className="block text-[14px] font-semibold text-[#222222]">
              시작일 *
            </label>
            <input
              id="ac-start"
              name="start_date"
              type="date"
              required
              defaultValue={todayIso}
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="ac-end" className="block text-[14px] font-semibold text-[#222222]">
              종료일
            </label>
            <input id="ac-end" name="end_date" type="date" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="ac-loc" className="block text-[14px] font-semibold text-[#222222]">
              장소
            </label>
            <input id="ac-loc" name="location" placeholder="예: 서울숲 / 온라인" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="ac-count" className="block text-[14px] font-semibold text-[#222222]">
              참여 인원
            </label>
            <input
              id="ac-count"
              name="participant_count"
              type="number"
              min={0}
              defaultValue={0}
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ac-target" className="block text-[14px] font-semibold text-[#222222]">
              참여 대상
            </label>
            <input
              id="ac-target"
              name="target_group"
              placeholder="예: 일반 시민, 지자체 담당자, 나무의사"
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ac-drive" className="block text-[14px] font-semibold text-[#222222]">
              Drive 증빙 폴더 링크
            </label>
            <input
              id="ac-drive"
              name="drive_url"
              type="url"
              placeholder="https://drive.google.com/..."
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ac-summary" className="block text-[14px] font-semibold text-[#222222]">
              활동 내용 요약
            </label>
            <textarea id="ac-summary" name="summary" rows={2} placeholder="주요 진행 내용" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ac-outcomes" className="block text-[14px] font-semibold text-[#222222]">
              주요 성과
            </label>
            <textarea id="ac-outcomes" name="outcomes" rows={2} placeholder="수료 인원, 만족도, 정책 건의 등" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ac-press" className="block text-[14px] font-semibold text-[#222222]">
              보도자료·기사 링크
            </label>
            <input
              id="ac-press"
              name="press_url"
              type="url"
              placeholder="https://..."
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div className="sm:col-span-2">
            <span className="block text-[14px] font-semibold text-[#222222]">
              현장 사진 첨부 (최대 3장, 각 5MB 이하)
            </span>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]">
                {uploading ? '업로드 중...' : '사진 선택'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading || photos.length >= 3}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[13px] text-[#555e59]">{photos.length} / 3장 첨부됨</span>
            </div>
            {photos.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {photos.map((url, idx) => (
                  <div key={url} className="relative h-20 w-24 overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`첨부 사진 ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`사진 ${idx + 1} 삭제`}
                      className="absolute top-0.5 right-0.5 rounded-[2px] bg-[#222222]/80 px-1.5 py-0.5 text-[11px] font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-end justify-end sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={isPending || uploading}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-6 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
            >
              실적 등록
            </button>
          </div>
        </form>
      </section>

      {/* 실적 목록 */}
      <section className="no-print space-y-3">
        <h2 className="text-[18px] font-bold text-[#222222]">
          공익활동 실적 목록 ({filteredActivities.length}건)
        </h2>
        {filteredActivities.length === 0 ? (
          <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
            조건에 해당하는 공익활동 실적이 없습니다. 위 폼에서 직접 등록하거나 교육·행사를 불러오세요.
          </p>
        ) : (
          <ul className="divide-y divide-[#d8ddd9] rounded-[4px] border-t-2 border-[#222222] border-x border-b border-[#d8ddd9] bg-white">
            {filteredActivities.map((a) => (
              <li key={a.id} className="space-y-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 text-[13px] font-semibold text-[#1b4d35]">
                        {ACTIVITY_TYPE_LABEL[a.activity_type]}
                      </span>
                      <span
                        className={`rounded-[4px] border px-2 py-0.5 text-[12px] font-semibold ${
                          a.is_public_benefit
                            ? 'border-[#1b4d35]/30 bg-white text-[#1b4d35]'
                            : 'border-[#d8ddd9] bg-[#f6f7f6] text-[#555e59]'
                        }`}
                      >
                        {a.is_public_benefit ? '공익활동' : '내부·기타'}
                      </span>
                      {a.event_id && (
                        <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-2 py-0.5 text-[12px] font-medium text-[#555e59]">
                          행사 연동
                        </span>
                      )}
                      <h3 className="text-[17px] font-bold text-[#222222]">{a.title}</h3>
                    </div>
                    <p className="font-mono text-[14px] text-[#555e59] tabular-nums">
                      {a.start_date}
                      {a.end_date && a.end_date !== a.start_date ? ` ~ ${a.end_date}` : ''} ·{' '}
                      {a.location || '장소 미기재'} · 대상 {a.target_group || '-'} · 참여{' '}
                      {a.participant_count.toLocaleString('ko-KR')}명
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {a.drive_url && (
                      <a
                        href={a.drive_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-3 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
                      >
                        Drive ↗
                      </a>
                    )}
                    {a.press_url && (
                      <a
                        href={a.press_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
                      >
                        보도 ↗
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => {
                        if (!window.confirm(`"${a.title}" 실적을 삭제하시겠습니까?`)) return;
                        runAction(() => deleteActivityAction(a.id));
                      }}
                      className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
                    >
                      삭제
                    </button>
                  </div>
                </div>

                {a.photo_urls.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {a.photo_urls.map((url, idx) => (
                      <a
                        key={`${url}-${idx}`}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="block h-20 w-28 overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={`${a.title} 사진 ${idx + 1}`} className="h-full w-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}

                {(a.summary || a.outcomes) && (
                  <div className="grid gap-3 border-t border-[#d8ddd9] pt-3 text-[15px] leading-[1.6] sm:grid-cols-2">
                    <div>
                      <span className="block text-[13px] font-bold text-[#555e59]">활동 내용</span>
                      <p className="mt-0.5 whitespace-pre-wrap text-[#222222]">{a.summary || '-'}</p>
                    </div>
                    <div>
                      <span className="block text-[13px] font-bold text-[#555e59]">주요 성과</span>
                      <p className="mt-0.5 whitespace-pre-wrap text-[#222222]">{a.outcomes || '-'}</p>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 등록 체크리스트 */}
      <NpoRegistrationChecklist
        stats={{
          ...checklistStats,
          last12mPublicCount,
          spanMonths,
        }}
      />

      {/* A4 인쇄용 실적서 */}
      <ActivityReportPrintView
        activities={filteredActivities}
        periodLabel={periodLabel}
        totalParticipants={totalParticipants}
        spanMonths={spanMonths}
      />
    </div>
  );
}
