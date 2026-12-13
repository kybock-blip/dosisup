'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { cancelMyRegistrationAction } from '@/app/events/actions';
import {
  FEE_STATUS_BADGE,
  FEE_STATUS_LABEL,
  MEMBER_DIVISIONS,
  MEMBER_GRADE_BADGE,
  MEMBER_GRADE_LABEL,
  REG_STATUS_BADGE,
  REG_STATUS_LABEL,
  SPECIALTY_OPTIONS,
  type EventRegistrationRow,
  type FullProfile,
} from '@/lib/events-members';
import { formatDate } from '@/lib/types';

interface Props {
  profile: FullProfile;
  email: string;
  registrations: EventRegistrationRow[];
}

const INPUT_CLS =
  'mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

export default function MyPageClient({ profile, email, registrations }: Props) {
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [division, setDivision] = useState(profile.division || MEMBER_DIVISIONS[0]);
  const [specialty, setSpecialty] = useState(profile.specialty || SPECIALTY_OPTIONS[0]);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase
        .from('profiles')
        .update({
          name: name.trim(),
          phone: phone.trim(),
          division,
          specialty,
        })
        .eq('id', profile.id);

      if (error) {
        setFeedback({ ok: false, message: `저장 실패: ${error.message}` });
        return;
      }
      setFeedback({ ok: true, message: '회원 정보를 저장했습니다.' });
      router.refresh();
    });
  }

  function handleCancelReg(regId: string) {
    if (!window.confirm('이 교육·행사 신청을 취소하시겠습니까?')) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await cancelMyRegistrationAction(regId);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* 회원 요약 머리글 */}
      <section className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#222222] pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-[14px]">
            <span className={`rounded-[4px] px-2.5 py-0.5 font-semibold ${MEMBER_GRADE_BADGE[profile.member_grade]}`}>
              {MEMBER_GRADE_LABEL[profile.member_grade]}
            </span>
            <span className={`rounded-[4px] px-2.5 py-0.5 font-semibold ${FEE_STATUS_BADGE[profile.fee_status]}`}>
              연회비: {FEE_STATUS_LABEL[profile.fee_status]}
            </span>
            {profile.division && (
              <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-2.5 py-0.5 font-semibold text-[#1b4d35]">
                {profile.division}
              </span>
            )}
          </div>
          <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222] sm:text-[34px]">
            {profile.name}님 마이페이지
          </h1>
          <p className="font-mono text-[14px] text-[#555e59]">{email}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {profile.is_staff && (
            <Link
              href="/intranet"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white hover:bg-[#143b28]"
            >
              임직원 전자결재 ↗
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
          >
            로그아웃
          </button>
        </div>
      </section>

      {profile.member_grade === 'pending' && (
        <div
          role="status"
          className="rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] px-5 py-4 text-[15px] leading-[1.7] text-[#7a4f0b]"
        >
          <strong>관리자 승인 대기 중입니다.</strong> 협회 사무국에서 확인 후 정회원·준회원 등 회원 등급과 소속 분과를 확정합니다.
        </div>
      )}

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`rounded-[4px] border px-4 py-3 text-[15px] ${
            feedback.ok
              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#222222]'
              : 'border-[#9e2a2b]/30 bg-[#fbeaea] text-[#9e2a2b]'
          }`}
        >
          {feedback.message}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 본인 정보 수정 */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-5 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8 lg:col-span-7"
        >
          <h2 className="border-b border-[#d8ddd9] pb-3 text-[20px] font-bold text-[#222222]">
            회원 정보 및 소속 분과
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mp-name" className="block text-[14px] font-semibold text-[#222222]">
                성명
              </label>
              <input
                id="mp-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="mp-phone" className="block text-[14px] font-semibold text-[#222222]">
                연락처
              </label>
              <input
                id="mp-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="mp-div" className="block text-[14px] font-semibold text-[#222222]">
                소속 분과 (5대 분과)
              </label>
              <select
                id="mp-div"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className={INPUT_CLS}
              >
                {MEMBER_DIVISIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mp-spec" className="block text-[14px] font-semibold text-[#222222]">
                자격·활동 분야
              </label>
              <select
                id="mp-spec"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className={INPUT_CLS}
              >
                {SPECIALTY_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-6 text-[15px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
            >
              {isPending ? '저장 중...' : '정보 저장'}
            </button>
          </div>
        </form>

        {/* 연회비·후원 안내 */}
        <aside className="space-y-4 rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8 lg:col-span-5">
          <h2 className="border-b border-[#d8ddd9] pb-3 text-[20px] font-bold text-[#222222]">
            연회비 · 후원 납부 안내
          </h2>
          <div className="space-y-3 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-4 text-[15px] leading-[1.7] text-[#222222]">
            <p>
              <strong>납부 상태:</strong>{' '}
              <span className={`inline-block rounded-[4px] px-2.5 py-0.5 text-[14px] font-semibold ${FEE_STATUS_BADGE[profile.fee_status]}`}>
                {FEE_STATUS_LABEL[profile.fee_status]}
              </span>
            </p>
            <p>
              <strong>정회원 기준 연회비:</strong> 연 50,000원 (이사회 의결 기준)
            </p>
            <p className="text-[14px] text-[#555e59]">
              법인 설립 허가 완료 후 공지사항을 통해 협회 공식 법인 계좌가 안내됩니다. 계좌이체 시 입금자명에 성명을 기재하시면 사무국 확인 후 납부 상태가 반영됩니다.
            </p>
          </div>
          <Link
            href="/boards/divisions"
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
          >
            분과 소식 게시판 바로가기 →
          </Link>
        </aside>
      </div>

      {/* 교육·행사 신청 내역 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <h2 className="text-[22px] font-bold text-[#222222]">
            나의 교육·행사 신청 내역 ({registrations.length}건)
          </h2>
          <Link
            href="/events"
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
          >
            교육·행사 일정 보기 →
          </Link>
        </div>

        {registrations.length === 0 ? (
          <p className="border-y border-[#d8ddd9] bg-[#f6f7f6] px-6 py-8 text-[16px] text-[#555e59]">
            아직 신청한 교육·행사가 없습니다.
          </p>
        ) : (
          <div className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white">
            {registrations.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-[4px] px-2.5 py-0.5 text-[14px] font-semibold ${REG_STATUS_BADGE[r.status]}`}>
                      {REG_STATUS_LABEL[r.status]}
                    </span>
                    {r.event ? (
                      <Link
                        href={`/events/${r.event.id}`}
                        className="text-[17px] font-bold text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
                      >
                        {r.event.title}
                      </Link>
                    ) : (
                      <span className="text-[17px] font-bold text-[#222222]">교육·행사</span>
                    )}
                  </div>
                  <p className="text-[14px] text-[#555e59]">
                    {r.event?.event_date || '일시 추후 공지'} · {r.event?.location || '장소 추후 공지'} · 신청일{' '}
                    <span className="font-mono tabular-nums">{formatDate(r.created_at)}</span>
                  </p>
                </div>

                {r.status !== 'cancelled' && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleCancelReg(r.id)}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[6px] border border-[#9e2a2b] bg-white px-4 text-[14px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
                  >
                    신청 취소
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
