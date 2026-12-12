'use client';

import { useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { uploadSiteImageAction } from '@/app/intranet/admin/site/actions';
import {
  createEventAction,
  deleteEventAction,
  updateEventAction,
  updateRegistrationStatusAction,
  type AdminEventResult,
} from '@/app/intranet/admin/events/actions';
import {
  EVENT_CATEGORIES,
  EVENT_STATUS_OVERRIDE_LABEL,
  REG_STATUS_BADGE,
  REG_STATUS_LABEL,
  buildUtf8BomCsv,
  computeEventStatus,
  type EventRegistrationRow,
  type EventRow,
  type EventStatusOverride,
  type RegistrationStatus,
} from '@/lib/events-members';
import { formatDate } from '@/lib/types';

interface Props {
  events: EventRow[];
  registrations: EventRegistrationRow[];
  eventsTableReady: boolean;
}

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export default function AdminEventManager({
  events,
  registrations,
  eventsTableReady,
}: Props) {
  const router = useRouter();
  const createFormRef = useRef<HTMLFormElement>(null);
  const [newPosterUrl, setNewPosterUrl] = useState('');
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id ?? '');
  const [feedback, setFeedback] = useState<AdminEventResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const today = new Date().toISOString().slice(0, 10);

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
      setNewPosterUrl(res.url);
    }
    setFeedback({ ok: res.ok, message: res.message });
  }

  function handleCreate(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await createEventAction(formData);
      setFeedback(res);
      if (res.ok) {
        createFormRef.current?.reset();
        setNewPosterUrl('');
        router.refresh();
      }
    });
  }

  function handleUpdate(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateEventAction(formData);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function handleDelete(ev: EventRow) {
    if (!window.confirm(`"${ev.title}" 공고와 신청 내역을 모두 삭제하시겠습니까?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteEventAction(ev.id);
      setFeedback(res);
      if (res.ok) {
        if (selectedEventId === ev.id) setSelectedEventId('');
        router.refresh();
      }
    });
  }

  function handleRegStatus(reg: EventRegistrationRow, status: RegistrationStatus) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateRegistrationStatusAction(reg.id, reg.event_id, status);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function downloadCsv(ev: EventRow, list: EventRegistrationRow[]) {
    const csv = buildUtf8BomCsv(
      ['번호', '성명', '연락처', '이메일', '자격·활동분야', '상태', '비고', '신청일'],
      list.map((r, idx) => [
        idx + 1,
        r.name,
        r.phone,
        r.email,
        r.specialty,
        REG_STATUS_LABEL[r.status],
        r.note,
        formatDate(r.created_at),
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.title.replace(/[^\w가-힣-]+/g, '_')}_신청자명단.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const activeRegsByEvent = new Map<string, number>();
  for (const r of registrations) {
    if (r.status === 'applied' || r.status === 'confirmed') {
      activeRegsByEvent.set(r.event_id, (activeRegsByEvent.get(r.event_id) ?? 0) + 1);
    }
  }

  const selectedEvent = events.find((e) => e.id === selectedEventId) ?? events[0] ?? null;
  const selectedRegs = selectedEvent
    ? registrations.filter((r) => r.event_id === selectedEvent.id)
    : [];

  return (
    <div className="space-y-8">
      {!eventsTableReady && (
        <div
          role="status"
          className="rounded-2xl border border-sol-amber/30 bg-sol-sun-soft p-4 text-xs leading-relaxed text-sol-amber"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/003_events_members.sql</code>을 실행해 주세요.
        </div>
      )}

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

      {/* 신규 공고 등록 */}
      <section className="rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <h2 className="text-lg font-bold text-sol-deep">새 교육·행사 공고 등록</h2>
        <form ref={createFormRef} action={handleCreate} className="mt-5 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-3">
            <label htmlFor="ev-title" className="block text-xs font-semibold text-sol-muted">
              공고 제목
            </label>
            <input id="ev-title" name="title" required placeholder="예: 2027 도시숲 수목관리 실무 세미나" className={INPUT_CLS} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ev-cat" className="block text-xs font-semibold text-sol-muted">
              구분
            </label>
            <select id="ev-cat" name="category" defaultValue={EVENT_CATEGORIES[0]} className={INPUT_CLS}>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ev-cap" className="block text-xs font-semibold text-sol-muted">
              정원 (0=무제한)
            </label>
            <input id="ev-cap" name="capacity" type="number" min={0} defaultValue={30} className={INPUT_CLS} />
          </div>

          <div>
            <label htmlFor="ev-start" className="block text-xs font-semibold text-sol-muted">
              접수 시작일
            </label>
            <input id="ev-start" name="apply_start" type="date" required defaultValue={today} className={INPUT_CLS} />
          </div>
          <div>
            <label htmlFor="ev-end" className="block text-xs font-semibold text-sol-muted">
              접수 마감일
            </label>
            <input id="ev-end" name="apply_end" type="date" required defaultValue={today} className={INPUT_CLS} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ev-date" className="block text-xs font-semibold text-sol-muted">
              행사 일시
            </label>
            <input id="ev-date" name="event_date" placeholder="예: 2027.03.15(토) 14:00~17:00" className={INPUT_CLS} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ev-loc" className="block text-xs font-semibold text-sol-muted">
              장소
            </label>
            <input id="ev-loc" name="location" placeholder="예: 수원시 장안구 연수원 대강당" className={INPUT_CLS} />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="ev-summary" className="block text-xs font-semibold text-sol-muted">
              한 줄 요약
            </label>
            <input id="ev-summary" name="summary" placeholder="목록 카드에 표시될 요약 문구" className={INPUT_CLS} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ev-override" className="block text-xs font-semibold text-sol-muted">
              상태 제어
            </label>
            <select id="ev-override" name="status_override" defaultValue="auto" className={INPUT_CLS}>
              {(Object.keys(EVENT_STATUS_OVERRIDE_LABEL) as EventStatusOverride[]).map((k) => (
                <option key={k} value={k}>
                  {EVENT_STATUS_OVERRIDE_LABEL[k]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="ev-poster" className="block text-xs font-semibold text-sol-muted">
              포스터 이미지 URL (선택)
            </label>
            <input
              id="ev-poster"
              name="poster_url"
              type="url"
              value={newPosterUrl}
              onChange={(e) => setNewPosterUrl(e.target.value)}
              placeholder="https://... (우측 업로드 버튼으로 자동 입력)"
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-end sm:col-span-2">
            <label
              htmlFor="ev-poster-file"
              className={`cursor-pointer rounded-full border border-sol-forest bg-sol-recess px-4 py-2 text-xs font-semibold text-sol-forest hover:bg-sol-mint/40 ${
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
            <label htmlFor="ev-content" className="block text-xs font-semibold text-sol-muted">
              상세 안내 내용
            </label>
            <textarea id="ev-content" name="content" rows={4} placeholder="세부 일정, 준비물, 안내사항 등을 입력하세요" className={INPUT_CLS} />
          </div>

          <div className="flex justify-end sm:col-span-6">
            <button
              type="submit"
              disabled={isPending || !eventsTableReady}
              className="rounded-full bg-sol-forest px-6 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep disabled:opacity-50"
            >
              {isPending ? '저장 중...' : '+ 행사 공고 등록'}
            </button>
          </div>
        </form>
      </section>

      {/* 공고 목록 및 빠른 수정 */}
      <section className="space-y-4 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <h2 className="text-lg font-bold text-sol-deep">등록된 교육·행사 ({events.length}건)</h2>

        {events.length === 0 ? (
          <p className="rounded-2xl border border-sol-border bg-sol-bg p-6 text-sm text-sol-muted">
            등록된 교육·행사가 없습니다.
          </p>
        ) : (
          <div className="space-y-4">
            {events.map((ev) => {
              const activeCount = activeRegsByEvent.get(ev.id) ?? 0;
              const statusInfo = computeEventStatus(ev, activeCount);
              const isSelected = selectedEvent?.id === ev.id;
              return (
                <div
                  key={ev.id}
                  className={`rounded-2xl border p-5 ${
                    isSelected ? 'border-sol-forest bg-sol-recess/35' : 'border-sol-border bg-sol-bg/60'
                  }`}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-sol-border/70 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badge}`}>
                        {statusInfo.label}
                      </span>
                      <span className="font-mono text-xs text-sol-forest tabular-nums">
                        유효 신청 {activeCount}
                        {ev.capacity > 0 ? ` / ${ev.capacity}명` : '명'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedEventId(ev.id)}
                        className="font-semibold text-sol-deep underline-offset-4 hover:text-sol-forest hover:underline"
                      >
                        신청자 명단 보기 ({registrations.filter((r) => r.event_id === ev.id).length})
                      </button>
                      <Link
                        href={`/events/${ev.id}`}
                        className="font-semibold text-sol-forest hover:underline underline-offset-4"
                      >
                        상세 페이지 ↗
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(ev)}
                        className="font-semibold text-sol-crimson hover:underline disabled:opacity-50"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  <form action={handleUpdate} className="grid gap-3 sm:grid-cols-6">
                    <input type="hidden" name="id" value={ev.id} />
                    <input type="hidden" name="summary" value={ev.summary} />
                    <input type="hidden" name="content" value={ev.content} />
                    <input type="hidden" name="poster_url" value={ev.poster_url ?? ''} />

                    <div className="sm:col-span-2">
                      <label htmlFor={`u-title-${ev.id}`} className="block text-xs font-semibold text-sol-muted">제목</label>
                      <input id={`u-title-${ev.id}`} name="title" required defaultValue={ev.title} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-cat-${ev.id}`} className="block text-xs font-semibold text-sol-muted">구분</label>
                      <select id={`u-cat-${ev.id}`} name="category" defaultValue={ev.category} className={INPUT_CLS}>
                        {EVENT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`u-start-${ev.id}`} className="block text-xs font-semibold text-sol-muted">시작일</label>
                      <input id={`u-start-${ev.id}`} name="apply_start" type="date" required defaultValue={ev.apply_start} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-end-${ev.id}`} className="block text-xs font-semibold text-sol-muted">마감일</label>
                      <input id={`u-end-${ev.id}`} name="apply_end" type="date" required defaultValue={ev.apply_end} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-cap-${ev.id}`} className="block text-xs font-semibold text-sol-muted">정원</label>
                      <input id={`u-cap-${ev.id}`} name="capacity" type="number" min={0} defaultValue={ev.capacity} className={INPUT_CLS} />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor={`u-date-${ev.id}`} className="block text-xs font-semibold text-sol-muted">행사 일시</label>
                      <input id={`u-date-${ev.id}`} name="event_date" defaultValue={ev.event_date} className={INPUT_CLS} />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor={`u-loc-${ev.id}`} className="block text-xs font-semibold text-sol-muted">장소</label>
                      <input id={`u-loc-${ev.id}`} name="location" defaultValue={ev.location} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-ovr-${ev.id}`} className="block text-xs font-semibold text-sol-muted">상태</label>
                      <select id={`u-ovr-${ev.id}`} name="status_override" defaultValue={ev.status_override} className={INPUT_CLS}>
                        {(Object.keys(EVENT_STATUS_OVERRIDE_LABEL) as EventStatusOverride[]).map((k) => (
                          <option key={k} value={k}>
                            {EVENT_STATUS_OVERRIDE_LABEL[k]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={isPending}
                        className="w-full rounded-full bg-sol-forest px-4 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep disabled:opacity-50"
                      >
                        저장
                      </button>
                    </div>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 선택 행사 신청자 목록 + CSV 다운로드 */}
      {selectedEvent && (
        <section className="space-y-4 rounded-3xl border border-sol-mint bg-sol-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                APPLICANTS
              </p>
              <h2 className="mt-1 text-lg font-bold text-sol-deep">
                {selectedEvent.title} · 신청자 명단 ({selectedRegs.length}명)
              </h2>
            </div>
            <button
              type="button"
              disabled={selectedRegs.length === 0}
              onClick={() => downloadCsv(selectedEvent, selectedRegs)}
              className="rounded-full border border-sol-forest bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-mint/40 disabled:opacity-40"
            >
              엑셀 호환 CSV 다운로드 ↓
            </button>
          </div>

          {selectedRegs.length === 0 ? (
            <p className="rounded-2xl border border-sol-border bg-sol-bg p-6 text-sm text-sol-muted">
              아직 신청자가 없습니다.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-sol-border">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="border-b border-sol-border bg-sol-recess/80 text-sol-muted">
                  <tr>
                    <th className="px-3.5 py-3 font-semibold">성명</th>
                    <th className="px-3.5 py-3 font-semibold">연락처</th>
                    <th className="px-3.5 py-3 font-semibold">이메일</th>
                    <th className="px-3.5 py-3 font-semibold">자격분야</th>
                    <th className="px-3.5 py-3 font-semibold">메모</th>
                    <th className="px-3.5 py-3 font-semibold">신청일</th>
                    <th className="px-3.5 py-3 font-semibold">상태</th>
                    <th className="px-3.5 py-3 font-semibold">처리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sol-border/70">
                  {selectedRegs.map((r) => (
                    <tr key={r.id} className="hover:bg-sol-bg/60">
                      <td className="px-3.5 py-3 font-semibold text-sol-deep">{r.name}</td>
                      <td className="px-3.5 py-3 font-mono text-sol-muted">{r.phone}</td>
                      <td className="px-3.5 py-3 font-mono text-sol-muted">{r.email}</td>
                      <td className="px-3.5 py-3 text-sol-deep">{r.specialty || '-'}</td>
                      <td className="max-w-[200px] truncate px-3.5 py-3 text-sol-muted" title={r.note}>
                        {r.note || '-'}
                      </td>
                      <td className="px-3.5 py-3 font-mono text-sol-muted tabular-nums">
                        {formatDate(r.created_at)}
                      </td>
                      <td className="px-3.5 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${REG_STATUS_BADGE[r.status]}`}>
                          {REG_STATUS_LABEL[r.status]}
                        </span>
                      </td>
                      <td className="px-3.5 py-3">
                        <div className="flex gap-1.5">
                          {(['applied', 'confirmed', 'cancelled'] as RegistrationStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={isPending || r.status === st}
                              onClick={() => handleRegStatus(r, st)}
                              className="rounded-full border border-sol-border bg-sol-bg px-2.5 py-0.5 text-[11px] font-medium text-sol-deep hover:border-sol-forest disabled:opacity-35"
                            >
                              {REG_STATUS_LABEL[st]}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
