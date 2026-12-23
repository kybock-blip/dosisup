'use client';

import Link from 'next/link';
import {
  ACTIVITY_TYPE_LABEL,
  DRIVE_ARCHIVE_LINKS,
  type PublicActivityRow,
} from '@/lib/npo-erp';

export interface ChecklistStats {
  activeMemberCount: number;
  last12mPublicCount: number;
  spanMonths: number;
  currentArticlesCount: number;
  activeOfficerCount: number;
  meetingCount: number;
  financeTxCount: number;
}

export function NpoRegistrationChecklist({ stats }: { stats: ChecklistStats }) {
  const items = [
    {
      label: '상시 구성원 100인 이상',
      detail: `현행 회원명부 ${stats.activeMemberCount}명 등록 (온라인 승인 + 오프라인 포함)`,
      ok: stats.activeMemberCount >= 100,
      href: '/intranet/admin/governance',
      cta: '회원명부 관리',
    },
    {
      label: '최근 1년 이상 공익활동 실적',
      detail: `최근 1년 공익활동 ${stats.last12mPublicCount}건 · 누적 기간 ${stats.spanMonths}개월`,
      ok: stats.last12mPublicCount >= 1 && stats.spanMonths >= 12,
      href: '#activities-form',
      cta: '실적 등록',
    },
    {
      label: '현행 정관·내부 규정',
      detail: `현행 정관 ${stats.currentArticlesCount}건 등록`,
      ok: stats.currentArticlesCount >= 1,
      href: '/intranet/admin/governance',
      cta: '정관 관리',
    },
    {
      label: '현임 임원 명부',
      detail: `재임 임원 ${stats.activeOfficerCount}명 등록`,
      ok: stats.activeOfficerCount >= 1,
      href: '/intranet/admin/governance',
      cta: '임원 관리',
    },
    {
      label: '총회·이사회 회의록',
      detail: `회의록 ${stats.meetingCount}건 등록`,
      ok: stats.meetingCount >= 1,
      href: '/intranet/admin/governance',
      cta: '회의록 관리',
    },
    {
      label: '회계 출납부·수지결산서',
      detail: `출납 거래 ${stats.financeTxCount}건 기록`,
      ok: stats.financeTxCount >= 1,
      href: '/intranet/admin/accounting',
      cta: '회계 관리',
    },
  ];

  const okCount = items.filter((i) => i.ok).length;

  return (
    <section className="no-print rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d8ddd9] pb-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#222222]">
            비영리민간단체 등록 구비서류 체크리스트
          </h2>
          <p className="mt-1 text-[14px] text-[#555e59]">
            「비영리민간단체 지원법」 등록 요건 기준 실시간 DB 집계 ({okCount} / {items.length} 항목 충족)
          </p>
        </div>
        <a
          href={DRIVE_ARCHIVE_LINKS.submission}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
        >
          Drive 등록제출서류 폴더 ↗
        </a>
      </div>

      <ul className="mt-4 divide-y divide-[#d8ddd9] rounded-[4px] border border-[#d8ddd9] bg-white">
        {items.map((item) => (
          <li
            key={item.label}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-[4px] border px-2 py-0.5 text-[12px] font-semibold ${
                    item.ok
                      ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
                      : 'border-[#7a4f0b]/30 bg-[#fbf6ec] text-[#7a4f0b]'
                  }`}
                >
                  {item.ok ? '충족' : '준비 중'}
                </span>
                <span className="text-[15px] font-bold text-[#222222]">{item.label}</span>
              </div>
              <p className="font-mono text-[13px] text-[#555e59] tabular-nums">{item.detail}</p>
            </div>
            <Link
              href={item.href}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[13px] font-semibold text-[#222222] hover:border-[#1b4d35] hover:text-[#1b4d35]"
            >
              {item.cta} →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ActivityReportPrintView({
  activities,
  periodLabel,
  totalParticipants,
  spanMonths,
}: {
  activities: PublicActivityRow[];
  periodLabel: string;
  totalParticipants: number;
  spanMonths: number;
}) {
  const photos = activities.flatMap((a) =>
    a.photo_urls.slice(0, 2).map((url) => ({ url, title: a.title, date: a.start_date }))
  );

  return (
    <section className="hidden bg-white text-[#222222] print:block">
      <div className="border-b-2 border-[#222222] pb-4 text-center">
        <h1 className="text-[22px] font-bold">사단법인 한국도시숲진흥협회 공익활동 실적서</h1>
        <p className="mt-1 text-[13px] text-[#555e59]">
          집계 기간: {periodLabel} · 출력일: {new Date().toISOString().slice(0, 10)}
        </p>
      </div>

      <table className="mt-4 w-full border-collapse border border-[#222222] text-[12px]">
        <tbody>
          <tr className="bg-[#f6f7f6]">
            <th className="border border-[#d8ddd9] px-3 py-2 font-semibold">공익활동 건수</th>
            <td className="border border-[#d8ddd9] px-3 py-2 text-center font-mono tabular-nums">
              {activities.length}건
            </td>
            <th className="border border-[#d8ddd9] px-3 py-2 font-semibold">누적 참여 인원</th>
            <td className="border border-[#d8ddd9] px-3 py-2 text-center font-mono tabular-nums">
              {totalParticipants.toLocaleString('ko-KR')}명
            </td>
            <th className="border border-[#d8ddd9] px-3 py-2 font-semibold">활동 지속 기간</th>
            <td className="border border-[#d8ddd9] px-3 py-2 text-center font-mono tabular-nums">
              {spanMonths}개월
            </td>
          </tr>
        </tbody>
      </table>

      <table className="mt-5 w-full border-collapse border-t-2 border-b border-[#222222] text-left text-[11px]">
        <thead className="bg-[#ecefed]">
          <tr>
            <th className="border border-[#d8ddd9] px-2 py-2 text-center font-semibold">연번</th>
            <th className="border border-[#d8ddd9] px-2 py-2 font-semibold">기간</th>
            <th className="border border-[#d8ddd9] px-2 py-2 font-semibold">유형</th>
            <th className="border border-[#d8ddd9] px-2 py-2 font-semibold">사업·활동명</th>
            <th className="border border-[#d8ddd9] px-2 py-2 font-semibold">장소</th>
            <th className="border border-[#d8ddd9] px-2 py-2 font-semibold">대상</th>
            <th className="border border-[#d8ddd9] px-2 py-2 text-right font-semibold">인원</th>
            <th className="border border-[#d8ddd9] px-2 py-2 font-semibold">주요 성과</th>
          </tr>
        </thead>
        <tbody>
          {activities.length === 0 ? (
            <tr>
              <td colSpan={8} className="border border-[#d8ddd9] px-3 py-6 text-center text-[#555e59]">
                해당 기간의 활동 실적이 없습니다.
              </td>
            </tr>
          ) : (
            activities.map((a, idx) => (
              <tr key={a.id} className="break-inside-avoid">
                <td className="border border-[#d8ddd9] px-2 py-2 text-center font-mono tabular-nums">
                  {idx + 1}
                </td>
                <td className="whitespace-nowrap border border-[#d8ddd9] px-2 py-2 font-mono tabular-nums">
                  {a.start_date}
                  {a.end_date && a.end_date !== a.start_date ? ` ~ ${a.end_date}` : ''}
                </td>
                <td className="whitespace-nowrap border border-[#d8ddd9] px-2 py-2">
                  {ACTIVITY_TYPE_LABEL[a.activity_type]}
                </td>
                <td className="border border-[#d8ddd9] px-2 py-2 font-semibold">{a.title}</td>
                <td className="border border-[#d8ddd9] px-2 py-2">{a.location || '-'}</td>
                <td className="border border-[#d8ddd9] px-2 py-2">{a.target_group || '-'}</td>
                <td className="whitespace-nowrap border border-[#d8ddd9] px-2 py-2 text-right font-mono tabular-nums">
                  {a.participant_count.toLocaleString('ko-KR')}명
                </td>
                <td className="border border-[#d8ddd9] px-2 py-2">
                  {a.outcomes || a.summary || '-'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {photos.length > 0 && (
        <div className="mt-6 break-before-auto">
          <h2 className="border-b border-[#222222] pb-1.5 text-[14px] font-bold">대표 활동 사진</h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {photos.slice(0, 9).map((p, i) => (
              <figure key={`${p.url}-${i}`} className="break-inside-avoid border border-[#d8ddd9] p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.title} className="aspect-[4/3] w-full object-cover" />
                <figcaption className="mt-1 truncate text-[10px] text-[#555e59]">
                  {p.date} · {p.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      <p className="mt-8 text-center text-[13px] font-semibold">
        위와 같이 공익활동 실적을 제출합니다.
      </p>
      <p className="mt-3 text-center text-[16px] font-bold">사단법인 한국도시숲진흥협회장</p>
    </section>
  );
}
