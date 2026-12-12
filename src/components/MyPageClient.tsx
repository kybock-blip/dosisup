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
  'mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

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
      {/* 회원 요약 배너 */}
      <section className="flex flex-wrap items-start justify-between gap-4 rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-9">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${MEMBER_GRADE_BADGE[profile.member_grade]}`}>
              {MEMBER_GRADE_LABEL[profile.member_grade]}
            </span>
            <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${FEE_STATUS_BADGE[profile.fee_status]}`}>
              연회비: {FEE_STATUS_LABEL[profile.fee_status]}
            </span>
            {profile.division && (
              <span className="rounded-full bg-sol-surface px-3 py-0.5 text-xs font-semibold text-sol-forest ring-1 ring-sol-border">
                {profile.division}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-sol-deep sm:text-3xl">
            {profile.name}님 마이페이지
          </h1>
          <p className="font-mono text-xs text-sol-muted">{email}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {profile.is_staff && (
            <Link
              href="/intranet"
              className="rounded-full bg-sol-forest px-4 py-1.5 text-xs font-semibold text-sol-surface hover:bg-sol-deep"
            >
              임직원 전자결재 ↗
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep hover:border-sol-forest"
          >
            로그아웃
          </button>
        </div>
      </section>

      {profile.member_grade === 'pending' && (
        <div
          role="status"
          className="rounded-2xl border border-sol-amber/30 bg-sol-sun-soft px-5 py-4 text-xs leading-relaxed text-sol-amber"
        >
          <strong>관리자 승인 대기 중입니다.</strong> 협회 사무국에서 확인 후 정회원·준회원 등 회원 등급과 소속 분과를 확정합니다.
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

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 본인 정보 수정 */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8 lg:col-span-7"
        >
          <h2 className="text-lg font-bold text-sol-deep">회원 정보 및 소속 분과</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mp-name" className="block text-xs font-semibold text-sol-muted">성명</label>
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
              <label htmlFor="mp-phone" className="block text-xs font-semibold text-sol-muted">연락처</label>
              <input
                id="mp-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="mp-div" className="block text-xs font-semibold text-sol-muted">소속 분과 (5대 분과)</label>
              <select
                id="mp-div"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                className={INPUT_CLS}
              >
                {MEMBER_DIVISIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mp-spec" className="block text-xs font-semibold text-sol-muted">자격·활동 분야</label>
              <select
                id="mp-spec"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className={INPUT_CLS}
              >
                {SPECIALTY_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-sol-forest px-6 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep disabled:opacity-50"
            >
              {isPending ? '저장 중...' : '정보 저장'}
            </button>
          </div>
        </form>

        {/* 연회비·후원 계좌이체 안내 */}
        <aside className="space-y-4 rounded-3xl border border-sol-mint bg-sol-surface p-6 sm:p-8 lg:col-span-5">
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            MEMBERSHIP FEE &amp; DONATION
          </p>
          <h2 className="text-lg font-bold text-sol-deep">연회비 · 후원 납부 안내</h2>
          <div className="space-y-2 rounded-2xl border border-sol-border bg-sol-bg p-4 text-xs leading-relaxed text-sol-deep">
            <p>
              <strong>납부 상태:</strong>{' '}
              <span className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${FEE_STATUS_BADGE[profile.fee_status]}`}>
                {FEE_STATUS_LABEL[profile.fee_status]}
              </span>
            </p>
            <p>
              <strong>정회원 기준 연회비:</strong> 연 50,000원 (이사회 의결 기준)
            </p>
            <p className="text-sol-muted">
              법인 설립 허가 완료 후 공지사항을 통해 협회 공식 법인 계좌가 안내됩니다. 계좌이체 시 입금자명에 성명을 기재하시면 사무국 확인 후 납부 상태가 반영됩니다.
            </p>
          </div>
          <Link
            href="/boards/divisions"
            className="inline-block text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
          >
            분과 소식 게시판 바로가기 →
          </Link>
        </aside>
      </div>

      {/* 교육·행사 신청 및 이수 내역 */}
      <section className="space-y-4 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-sol-deep">
            나의 교육·행사 신청 내역 ({registrations.length}건)
          </h2>
          <Link
            href="/events"
            className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
          >
            교육·행사 일정 보기 →
          </Link>
        </div>

        {registrations.length === 0 ? (
          <p className="rounded-2xl border border-sol-border bg-sol-bg p-6 text-sm text-sol-muted">
            아직 신청한 교육·행사가 없습니다.
          </p>
        ) : (
          <div className="divide-y divide-sol-border rounded-2xl border border-sol-border">
            {registrations.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${REG_STATUS_BADGE[r.status]}`}>
                      {REG_STATUS_LABEL[r.status]}
                    </span>
                    {r.event ? (
                      <Link
                        href={`/events/${r.event.id}`}
                        className="font-bold text-sol-deep hover:text-sol-forest hover:underline underline-offset-4"
                      >
                        {r.event.title}
                      </Link>
                    ) : (
                      <span className="font-bold text-sol-deep">교육·행사</span>
                    )}
                  </div>
                  <p className="text-xs text-sol-muted">
                    {r.event?.event_date || '일시 추후 공지'} · {r.event?.location || '장소 추후 공지'} · 신청일{' '}
                    <span className="font-mono tabular-nums">{formatDate(r.created_at)}</span>
                  </p>
                </div>

                {r.status !== 'cancelled' && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleCancelReg(r.id)}
                    className="rounded-full border border-sol-crimson/40 px-3.5 py-1 text-xs font-semibold text-sol-crimson hover:bg-sol-crimson-soft disabled:opacity-50"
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
