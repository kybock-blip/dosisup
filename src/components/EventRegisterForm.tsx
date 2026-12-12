'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerForEventAction } from '@/app/events/actions';
import { SPECIALTY_OPTIONS } from '@/lib/events-members';

interface Props {
  eventId: string;
  eventTitle: string;
  canApply: boolean;
  statusLabel: string;
  defaults: {
    name: string;
    email: string;
    phone: string;
    specialty: string;
  };
  alreadyApplied: boolean;
}

const INPUT_CLS =
  'mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export default function EventRegisterForm({
  eventId,
  eventTitle,
  canApply,
  statusLabel,
  defaults,
  alreadyApplied,
}: Props) {
  const router = useRouter();
  const [name, setName] = useState(defaults.name);
  const [phone, setPhone] = useState(defaults.phone);
  const [email, setEmail] = useState(defaults.email);
  const [specialty, setSpecialty] = useState(defaults.specialty || SPECIALTY_OPTIONS[0]);
  const [note, setNote] = useState('');
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  if (submitted || alreadyApplied) {
    return (
      <div className="rounded-3xl border border-sol-mint bg-sol-recess/60 p-7">
        <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          REGISTRATION CONFIRMED
        </p>
        <h2 className="mt-1.5 text-xl font-bold text-sol-deep">
          {submitted ? '접수가 완료되었습니다' : '이미 신청하신 행사입니다'}
        </h2>
        <p className="mt-2 text-sm text-sol-muted">
          &ldquo;{eventTitle}&rdquo; 신청 내역이 등록되었습니다. 로그인 회원은 마이페이지에서 진행 상태(접수·확정·취소)를 확인할 수 있습니다.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href="/mypage"
            className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep"
          >
            마이페이지에서 확인 →
          </Link>
          <Link
            href="/events"
            className="rounded-full border border-sol-border bg-sol-surface px-5 py-2 text-xs font-semibold text-sol-deep hover:border-sol-forest"
          >
            다른 교육·행사 보기
          </Link>
        </div>
      </div>
    );
  }

  if (!canApply) {
    return (
      <div className="rounded-3xl border border-sol-border bg-sol-bg p-7 text-center">
        <p className="text-sm font-semibold text-sol-deep">
          현재 온라인 접수가 마감되었거나 접수 기간이 아닙니다. ({statusLabel})
        </p>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!agreePrivacy) {
      setError('개인정보 수집 및 이용에 동의해 주세요.');
      return;
    }
    const fd = new FormData();
    fd.set('event_id', eventId);
    fd.set('name', name);
    fd.set('phone', phone);
    fd.set('email', email);
    fd.set('specialty', specialty);
    fd.set('note', note);
    fd.set('privacy_agreed', 'true');

    startTransition(async () => {
      const res = await registerForEventAction(fd);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setSubmitted(true);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-sol-mint bg-sol-surface p-6 sm:p-8"
    >
      <div>
        <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          ONLINE APPLICATION
        </p>
        <h2 className="mt-1 text-xl font-bold text-sol-deep">온라인 신청서 작성</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-sol-muted">
            성명
          </label>
          <input
            id="reg-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="reg-phone" className="block text-xs font-semibold text-sol-muted">
            연락처
          </label>
          <input
            id="reg-phone"
            type="tel"
            required
            placeholder="010-0000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-sol-muted">
            이메일
          </label>
          <input
            id="reg-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="reg-spec" className="block text-xs font-semibold text-sol-muted">
            자격·활동 분야 (6대 분야)
          </label>
          <select
            id="reg-spec"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className={INPUT_CLS}
          >
            {SPECIALTY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="reg-note" className="block text-xs font-semibold text-sol-muted">
          소속·문의사항 (선택)
        </label>
        <textarea
          id="reg-note"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="소속 기관명 또는 전달 사항을 입력하세요"
          className={INPUT_CLS}
        />
      </div>

      <div className="space-y-2 rounded-2xl border border-sol-mint/70 bg-sol-bg/70 p-4 text-xs text-sol-deep">
        <p className="leading-relaxed text-sol-muted">
          수집 항목: 성명, 연락처, 이메일, 자격·활동 분야, 소속·문의사항 · 목적: 교육·행사 접수 확인 및 안내 · 보유기간: 행사 종료 후 1년
        </p>
        <label className="flex cursor-pointer items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={agreePrivacy}
              onChange={(e) => setAgreePrivacy(e.target.checked)}
              className="h-4 w-4 accent-sol-forest"
            />
            <span>[필수] 개인정보 수집 및 이용에 동의합니다.</span>
          </span>
          <Link
            href="/privacy"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 font-semibold text-sol-forest underline-offset-4 hover:underline"
          >
            개인정보처리방침 ↗
          </Link>
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border border-sol-crimson/30 bg-sol-crimson-soft px-4 py-2.5 text-sm text-sol-crimson">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-sol-forest px-7 py-2.5 text-sm font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
        >
          {isPending ? '접수 중...' : '신청 접수하기'}
        </button>
      </div>
    </form>
  );
}
