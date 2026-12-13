'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  computeEventStatus,
  type EventRegistrationRow,
  type EventRow,
  type EventStatusOverride,
  type RegistrationStatus,
} from '@/lib/events-members';
import { EventCreateForm } from './intranet/EventCreateForm';
import { EventApplicantsPanel } from './intranet/EventApplicantsPanel';

interface Props {
  events: EventRow[];
  registrations: EventRegistrationRow[];
  eventsTableReady: boolean;
}

const INPUT_CLS =
  'mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-[#f6f7f6] px-3 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:bg-white focus:outline-none';

export default function AdminEventManager({
  events,
  registrations,
  eventsTableReady,
}: Props) {
  const router = useRouter();
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id ?? '');
  const [feedback, setFeedback] = useState<AdminEventResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const today = new Date().toISOString().slice(0, 10);

  function runAction(fn: () => Promise<AdminEventResult>, onSuccess?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback(res);
      if (res.ok) {
        onSuccess?.();
        router.refresh();
      }
    });
  }

  function handleDelete(ev: EventRow) {
    if (!window.confirm(`"${ev.title}" 공고와 신청 내역을 모두 삭제하시겠습니까?`)) return;
    runAction(
      () => deleteEventAction(ev.id),
      () => {
        if (selectedEventId === ev.id) setSelectedEventId('');
      },
    );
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
          className="rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] p-4 text-[14px] leading-relaxed text-[#7a4f0b]"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/003_events_members.sql</code>을 실행해 주세요.
        </div>
      )}

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`rounded-[4px] border px-4 py-3 text-[15px] ${
            feedback.ok
              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#143b28]'
              : 'border-[#9e2a2b]/30 bg-[#fbeaea] text-[#9e2a2b]'
          }`}
        >
          {feedback.message}
        </p>
      )}

      <EventCreateForm
        today={today}
        eventsTableReady={eventsTableReady}
        isPending={isPending}
        inputClassName={INPUT_CLS}
        onCreate={(fd, resetFields) => runAction(() => createEventAction(fd), resetFields)}
        onFeedback={setFeedback}
      />

      {/* 공고 목록 및 빠른 수정 */}
      <section className="space-y-4 rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8">
        <h2 className="text-lg font-bold text-[#222222]">등록된 교육·행사 ({events.length}건)</h2>

        {events.length === 0 ? (
          <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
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
                  className={`rounded-[4px] border p-5 ${
                    isSelected ? 'border-[#1b4d35] bg-[#edf4f0]/40' : 'border-[#d8ddd9] bg-[#f6f7f6]'
                  }`}
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#d8ddd9] pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-[4px] px-2.5 py-1 text-[13px] font-semibold ${statusInfo.badge}`}>
                        {statusInfo.label}
                      </span>
                      <span className="font-mono text-[14px] text-[#1b4d35] tabular-nums">
                        유효 신청 {activeCount}
                        {ev.capacity > 0 ? ` / ${ev.capacity}명` : '명'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[14px]">
                      <button
                        type="button"
                        onClick={() => setSelectedEventId(ev.id)}
                        className="min-h-[44px] font-semibold text-[#222222] underline-offset-4 hover:text-[#1b4d35] hover:underline"
                      >
                        신청자 명단 보기 ({registrations.filter((r) => r.event_id === ev.id).length})
                      </button>
                      <Link
                        href={`/events/${ev.id}`}
                        className="inline-flex min-h-[44px] items-center font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
                      >
                        상세 페이지 ↗
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(ev)}
                        className="min-h-[44px] font-semibold text-[#9e2a2b] hover:underline disabled:opacity-50"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  <form
                    action={(fd) => runAction(() => updateEventAction(fd))}
                    className="grid gap-3 sm:grid-cols-6"
                  >
                    <input type="hidden" name="id" value={ev.id} />
                    <input type="hidden" name="summary" value={ev.summary} />
                    <input type="hidden" name="content" value={ev.content} />
                    <input type="hidden" name="poster_url" value={ev.poster_url ?? ''} />

                    <div className="sm:col-span-2">
                      <label htmlFor={`u-title-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">제목</label>
                      <input id={`u-title-${ev.id}`} name="title" required defaultValue={ev.title} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-cat-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">구분</label>
                      <select id={`u-cat-${ev.id}`} name="category" defaultValue={ev.category} className={INPUT_CLS}>
                        {EVENT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`u-start-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">시작일</label>
                      <input id={`u-start-${ev.id}`} name="apply_start" type="date" required defaultValue={ev.apply_start} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-end-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">마감일</label>
                      <input id={`u-end-${ev.id}`} name="apply_end" type="date" required defaultValue={ev.apply_end} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-cap-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">정원</label>
                      <input id={`u-cap-${ev.id}`} name="capacity" type="number" min={0} defaultValue={ev.capacity} className={INPUT_CLS} />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor={`u-date-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">행사 일시</label>
                      <input id={`u-date-${ev.id}`} name="event_date" defaultValue={ev.event_date} className={INPUT_CLS} />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor={`u-loc-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">장소</label>
                      <input id={`u-loc-${ev.id}`} name="location" defaultValue={ev.location} className={INPUT_CLS} />
                    </div>
                    <div>
                      <label htmlFor={`u-ovr-${ev.id}`} className="block text-[14px] font-semibold text-[#222222]">상태</label>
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
                        className="min-h-[44px] w-full rounded-[6px] bg-[#1b4d35] px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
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

      {selectedEvent && (
        <EventApplicantsPanel
          event={selectedEvent}
          registrations={selectedRegs}
          isPending={isPending}
          onStatusChange={(reg, st: RegistrationStatus) =>
            runAction(() => updateRegistrationStatusAction(reg.id, reg.event_id, st))
          }
        />
      )}
    </div>
  );
}
