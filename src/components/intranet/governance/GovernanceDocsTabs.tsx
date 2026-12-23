'use client';

import { useState } from 'react';
import {
  deleteBylawAction,
  deleteMeetingAction,
  upsertBylawAction,
  upsertMeetingAction,
  type GovernanceResult,
} from '@/app/intranet/admin/governance/actions';
import {
  BYLAW_TYPE_LABEL,
  downloadUtf8Csv,
  MEETING_TYPE_LABEL,
  type BylawType,
  type MeetingMinuteRow,
  type MeetingType,
  type OrgBylawRow,
} from '@/lib/npo-erp';

const INPUT_CLS =
  'min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

export function GovernanceMeetingsTab({
  meetings,
  isPending,
  runAction,
}: {
  meetings: MeetingMinuteRow[];
  isPending: boolean;
  runAction: (fn: () => Promise<GovernanceResult>, onSuccess?: () => void) => void;
}) {
  const [formKey, setFormKey] = useState(0);

  function handleCsvDownload() {
    downloadUtf8Csv(
      `한국도시숲진흥협회_회의록대장_${new Date().toISOString().slice(0, 10)}.csv`,
      ['구분', '회차', '회의명', '개최일', '장소', '성원', '참석', '요약', '의결사항', 'Drive링크'],
      meetings.map((m) => [
        MEETING_TYPE_LABEL[m.meeting_type],
        m.session_no,
        m.title,
        m.meeting_date,
        m.location,
        m.total_members,
        m.attended_members,
        m.summary,
        m.resolutions,
        m.drive_url,
      ])
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-[#555e59]">
          총회·이사회·위원회 회의 결과와 날인 스캔본(Google Drive) 링크를 함께 관리합니다.
        </p>
        <button
          type="button"
          disabled={meetings.length === 0}
          onClick={handleCsvDownload}
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0] disabled:opacity-40"
        >
          회의록 대장 CSV ↓
        </button>
      </div>

      <section className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#222222]">회의록 등록</h2>
        <form
          key={formKey}
          action={(fd) =>
            runAction(
              () => upsertMeetingAction(fd),
              () => setFormKey((k) => k + 1)
            )
          }
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="mt-type" className="block text-[14px] font-semibold text-[#222222]">회의 구분</label>
            <select id="mt-type" name="meeting_type" defaultValue="board" className={`mt-1 ${INPUT_CLS}`}>
              {(['general_assembly', 'board', 'committee'] as MeetingType[]).map((t) => (
                <option key={t} value={t}>{MEETING_TYPE_LABEL[t]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mt-session" className="block text-[14px] font-semibold text-[#222222]">회차</label>
            <input id="mt-session" name="session_no" placeholder="예: 제1차" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="mt-date" className="block text-[14px] font-semibold text-[#222222]">개최일 *</label>
            <input
              id="mt-date"
              name="meeting_date"
              type="date"
              required
              defaultValue={new Date().toISOString().slice(0, 10)}
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="mt-loc" className="block text-[14px] font-semibold text-[#222222]">장소</label>
            <input id="mt-loc" name="location" placeholder="회의실 / 온라인" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="mt-title" className="block text-[14px] font-semibold text-[#222222]">회의명 *</label>
            <input id="mt-title" name="title" required placeholder="예: 2027년도 제1차 정기총회" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="mt-total" className="block text-[14px] font-semibold text-[#222222]">재적(성원) 인원</label>
            <input id="mt-total" name="total_members" type="number" min={0} defaultValue={0} className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="mt-att" className="block text-[14px] font-semibold text-[#222222]">출석 인원</label>
            <input id="mt-att" name="attended_members" type="number" min={0} defaultValue={0} className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="mt-summary" className="block text-[14px] font-semibold text-[#222222]">안건 요약</label>
            <textarea id="mt-summary" name="summary" rows={2} placeholder="주요 보고·심의 안건" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="mt-res" className="block text-[14px] font-semibold text-[#222222]">의결사항</label>
            <textarea id="mt-res" name="resolutions" rows={2} placeholder="원안 가결 등 의결 내용" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="mt-drive" className="block text-[14px] font-semibold text-[#222222]">Drive 날인본 링크</label>
            <input id="mt-drive" name="drive_url" type="url" placeholder="https://drive.google.com/..." className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="flex items-end justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
            >
              회의록 등록
            </button>
          </div>
        </form>
      </section>

      {meetings.length === 0 ? (
        <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
          등록된 회의록이 없습니다.
        </p>
      ) : (
        <ul className="divide-y divide-[#d8ddd9] rounded-[4px] border-t-2 border-[#222222] border-x border-b border-[#d8ddd9] bg-white">
          {meetings.map((m) => (
            <li key={m.id} className="space-y-2 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 text-[13px] font-semibold text-[#1b4d35]">
                      {MEETING_TYPE_LABEL[m.meeting_type]}
                    </span>
                    {m.session_no && (
                      <span className="text-[14px] font-medium text-[#555e59]">{m.session_no}</span>
                    )}
                    <h3 className="text-[17px] font-bold text-[#222222]">{m.title}</h3>
                  </div>
                  <p className="font-mono text-[14px] text-[#555e59] tabular-nums">
                    {m.meeting_date} · {m.location || '장소 미기재'} · 참석 {m.attended_members}
                    {m.total_members > 0 ? ` / ${m.total_members}명` : '명'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {m.drive_url && (
                    <a
                      href={m.drive_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-3 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
                    >
                      날인본 ↗
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      if (!window.confirm(`"${m.title}" 회의록을 삭제하시겠습니까?`)) return;
                      runAction(() => deleteMeetingAction(m.id));
                    }}
                    className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
                  >
                    삭제
                  </button>
                </div>
              </div>
              {(m.summary || m.resolutions) && (
                <div className="grid gap-3 border-t border-[#d8ddd9] pt-3 text-[15px] leading-[1.6] sm:grid-cols-2">
                  <div>
                    <span className="block text-[13px] font-bold text-[#555e59]">안건 요약</span>
                    <p className="mt-0.5 whitespace-pre-wrap text-[#222222]">{m.summary || '-'}</p>
                  </div>
                  <div>
                    <span className="block text-[13px] font-bold text-[#555e59]">의결사항</span>
                    <p className="mt-0.5 whitespace-pre-wrap text-[#222222]">{m.resolutions || '-'}</p>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function GovernanceBylawsTab({
  bylaws,
  isPending,
  runAction,
}: {
  bylaws: OrgBylawRow[];
  isPending: boolean;
  runAction: (fn: () => Promise<GovernanceResult>, onSuccess?: () => void) => void;
}) {
  const [formKey, setFormKey] = useState(0);

  return (
    <div className="space-y-6">
      <section className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#222222]">정관·내부 규정 제·개정 등록</h2>
        <form
          key={formKey}
          action={(fd) =>
            runAction(
              () => upsertBylawAction(fd),
              () => setFormKey((k) => k + 1)
            )
          }
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="bl-type" className="block text-[14px] font-semibold text-[#222222]">구분</label>
            <select id="bl-type" name="doc_type" defaultValue="articles" className={`mt-1 ${INPUT_CLS}`}>
              {(['articles', 'regulation'] as BylawType[]).map((t) => (
                <option key={t} value={t}>{BYLAW_TYPE_LABEL[t]}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="bl-title" className="block text-[14px] font-semibold text-[#222222]">문서명 *</label>
            <input id="bl-title" name="title" required placeholder="예: 사단법인 한국도시숲진흥협회 정관" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="bl-ver" className="block text-[14px] font-semibold text-[#222222]">버전</label>
            <input id="bl-ver" name="version_label" placeholder="예: v1.0 (제정)" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="bl-enacted" className="block text-[14px] font-semibold text-[#222222]">제·개정일 *</label>
            <input
              id="bl-enacted"
              name="enacted_date"
              type="date"
              required
              defaultValue={new Date().toISOString().slice(0, 10)}
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="bl-auth" className="block text-[14px] font-semibold text-[#222222]">주무관청 허가일</label>
            <input id="bl-auth" name="approved_by_authority_date" type="date" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="bl-curr" className="block text-[14px] font-semibold text-[#222222]">적용 상태</label>
            <select id="bl-curr" name="is_current" defaultValue="true" className={`mt-1 ${INPUT_CLS}`}>
              <option value="true">현행</option>
              <option value="false">구버전(이력)</option>
            </select>
          </div>
          <div>
            <label htmlFor="bl-drive" className="block text-[14px] font-semibold text-[#222222]">Drive 전문 링크</label>
            <input id="bl-drive" name="drive_url" type="url" placeholder="https://drive.google.com/..." className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="bl-sum" className="block text-[14px] font-semibold text-[#222222]">개정 사유·주요 내용</label>
            <input id="bl-sum" name="summary" placeholder="제·개정 요지" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="flex items-end justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
            >
              등록
            </button>
          </div>
        </form>
      </section>

      {bylaws.length === 0 ? (
        <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
          등록된 정관·규정 이력이 없습니다.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[4px] border border-[#d8ddd9] bg-white">
          <table className="w-full min-w-[720px] border-collapse border-t-2 border-[#222222] text-left text-[14px]">
            <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
              <tr>
                <th className="px-3.5 py-3 font-semibold">구분 / 상태</th>
                <th className="px-3.5 py-3 font-semibold">문서명 / 버전</th>
                <th className="px-3.5 py-3 font-semibold">제·개정일 / 허가일</th>
                <th className="px-3.5 py-3 font-semibold">요지</th>
                <th className="px-3.5 py-3 font-semibold">처리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d8ddd9]">
              {bylaws.map((b) => (
                <tr key={b.id} className="hover:bg-[#f6f7f6]">
                  <td className="whitespace-nowrap px-3.5 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-2 py-0.5 text-[12px] font-semibold text-[#222222]">
                        {BYLAW_TYPE_LABEL[b.doc_type]}
                      </span>
                      <span
                        className={`rounded-[4px] border px-2 py-0.5 text-[12px] font-semibold ${
                          b.is_current
                            ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
                            : 'border-[#d8ddd9] bg-white text-[#555e59]'
                        }`}
                      >
                        {b.is_current ? '현행' : '구버전'}
                      </span>
                    </div>
                  </td>
                  <td className="px-3.5 py-3">
                    <div className="font-bold text-[#222222]">{b.title}</div>
                    {b.version_label && <div className="text-[#555e59]">{b.version_label}</div>}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 font-mono text-[#555e59] tabular-nums">
                    <div>제·개정: {b.enacted_date}</div>
                    <div>허가일: {b.approved_by_authority_date || '-'}</div>
                  </td>
                  <td className="px-3.5 py-3 text-[#222222]">{b.summary || '-'}</td>
                  <td className="px-3.5 py-3">
                    <div className="flex flex-wrap gap-2">
                      {b.drive_url && (
                        <a
                          href={b.drive_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-3 text-[13px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
                        >
                          전문 ↗
                        </a>
                      )}
                      <form action={(fd) => runAction(() => upsertBylawAction(fd))}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="doc_type" value={b.doc_type} />
                        <input type="hidden" name="title" value={b.title} />
                        <input type="hidden" name="version_label" value={b.version_label} />
                        <input type="hidden" name="enacted_date" value={b.enacted_date} />
                        <input type="hidden" name="approved_by_authority_date" value={b.approved_by_authority_date ?? ''} />
                        <input type="hidden" name="summary" value={b.summary} />
                        <input type="hidden" name="drive_url" value={b.drive_url} />
                        <input type="hidden" name="is_current" value={b.is_current ? 'false' : 'true'} />
                        <button
                          type="submit"
                          disabled={isPending}
                          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[13px] font-semibold text-[#222222] hover:border-[#1b4d35] disabled:opacity-50"
                        >
                          {b.is_current ? '구버전 전환' : '현행 지정'}
                        </button>
                      </form>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          if (!window.confirm(`"${b.title}" 이력을 삭제하시겠습니까?`)) return;
                          runAction(() => deleteBylawAction(b.id));
                        }}
                        className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[13px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
