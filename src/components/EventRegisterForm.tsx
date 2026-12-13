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
  'mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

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
      <div className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] p-6 sm:p-8">
        <h2 className="text-[20px] font-bold text-[#222222]">
          {submitted ? '접수가 완료되었습니다' : '이미 신청하신 행사입니다'}
        </h2>
        <p className="mt-2 text-[16px] leading-[1.7] text-[#555e59]">
          &ldquo;{eventTitle}&rdquo; 신청 내역이 등록되었습니다. 로그인 회원은 마이페이지에서 진행 상태(접수·확정·취소)를 확인할 수 있습니다.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/mypage"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white hover:bg-[#143b28]"
          >
            마이페이지에서 확인
          </Link>
          <Link
            href="/events"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
          >
            다른 교육·행사 보기
          </Link>
        </div>
      </div>
    );
  }

  if (!canApply) {
    return (
      <div className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[16px] font-semibold text-[#555e59]">
        현재 온라인 접수가 마감되었거나 접수 기간이 아닙니다. ({statusLabel})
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
      className="space-y-6 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8"
    >
      <h2 className="border-b border-[#d8ddd9] pb-3 text-[20px] font-bold text-[#222222]">
        온라인 신청서 작성
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-name" className="block text-[14px] font-semibold text-[#222222]">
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
          <label htmlFor="reg-phone" className="block text-[14px] font-semibold text-[#222222]">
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
          <label htmlFor="reg-email" className="block text-[14px] font-semibold text-[#222222]">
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
          <label htmlFor="reg-spec" className="block text-[14px] font-semibold text-[#222222]">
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
        <label htmlFor="reg-note" className="block text-[14px] font-semibold text-[#222222]">
          소속·문의사항 (선택)
        </label>
        <textarea
          id="reg-note"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="소속 기관명 또는 전달 사항을 입력하세요"
          className="mt-1.5 w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2.5 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
        />
      </div>

      <div className="space-y-3 rounded-[4px] border border-[#d8ddd9] bg-white p-4 text-[14px] text-[#222222]">
        <p className="leading-relaxed text-[#555e59]">
          수집 항목: 성명, 연락처, 이메일, 자격·활동 분야, 소속·문의사항 · 목적: 교육·행사 접수 확인 및 안내 · 보유기간: 행사 종료 후 1년
        </p>
        <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5 text-[15px]">
            <input
              type="checkbox"
              checked={agreePrivacy}
              onChange={(e) => setAgreePrivacy(e.target.checked)}
              className="h-4 w-4 accent-[#1b4d35]"
            />
            <span>[필수] 개인정보 수집 및 이용에 동의합니다.</span>
          </span>
          <Link
            href="/privacy"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
          >
            개인정보처리방침 ↗
          </Link>
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] px-4 py-3 text-[15px] text-[#9e2a2b]">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
        >
          {isPending ? '접수 중...' : '신청 접수하기'}
        </button>
      </div>
    </form>
  );
}
