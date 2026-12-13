'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { notifySignupPendingAction } from '@/app/signup/actions';
import { MEMBER_DIVISIONS, SPECIALTY_OPTIONS } from '@/lib/events-members';

const INPUT_CLS =
  'mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState<string>(MEMBER_DIVISIONS[0]);
  const [specialty, setSpecialty] = useState<string>(SPECIALTY_OPTIONS[0]);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [doneMsg, setDoneMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setDoneMsg('');

    if (!agreeTerms || !agreePrivacy) {
      setError('이용약관 및 개인정보 수집·이용에 모두 동의해 주세요.');
      return;
    }

    if (password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: signUpErr } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          name: name.trim(),
          phone: phone.trim(),
          division,
          specialty,
          is_staff: false,
        },
      },
    });
    setLoading(false);

    if (signUpErr) {
      setError(`가입 신청 실패: ${signUpErr.message}`);
      return;
    }

    try {
      await notifySignupPendingAction({
        name: name.trim(),
        email: email.trim(),
        division,
        specialty,
      });
    } catch {
      // 알림 실패가 회원가입 흐름을 막지 않음
    }

    if (data.session) {
      router.push('/mypage');
      router.refresh();
      return;
    }

    setDoneMsg(
      '가입 신청이 접수되었습니다. 인증 이메일 확인이 설정된 경우 메일함을 확인한 뒤 로그인해 주세요. 관리자 승인 후 정식 회원 등급이 부여됩니다.',
    );
  }

  if (doneMsg) {
    return (
      <div className="rounded-[4px] border border-[#1b4d35]/30 bg-white p-8">
        <h2 className="text-[22px] font-bold text-[#222222]">회원 가입 신청 완료</h2>
        <p className="mt-3 text-[16px] leading-[1.7] text-[#555e59]">{doneMsg}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/login?next=/mypage"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white hover:bg-[#143b28]"
          >
            로그인 페이지로
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="su-email" className="block text-[14px] font-semibold text-[#222222]">
            이메일 (로그인 아이디)
          </label>
          <input
            id="su-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="su-pw" className="block text-[14px] font-semibold text-[#222222]">
            비밀번호 (6자 이상)
          </label>
          <input
            id="su-pw"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="6자 이상 입력"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="su-name" className="block text-[14px] font-semibold text-[#222222]">
            성명
          </label>
          <input
            id="su-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="홍길동"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="su-phone" className="block text-[14px] font-semibold text-[#222222]">
            연락처
          </label>
          <input
            id="su-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="010-0000-0000"
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="su-div" className="block text-[14px] font-semibold text-[#222222]">
            희망 소속 분과 (5대 분과)
          </label>
          <select
            id="su-div"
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
          <label htmlFor="su-spec" className="block text-[14px] font-semibold text-[#222222]">
            자격·활동 분야 (6대 분야)
          </label>
          <select
            id="su-spec"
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

      <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-4 py-3 text-[14px] leading-relaxed text-[#555e59]">
        가입 즉시 <strong>승인대기</strong> 상태의 일반회원 계정이 생성되며, 관리자 승인 후 정회원·준회원·후원회원·명예회원 등급 및 분과가 확정됩니다.
      </p>

      <div className="space-y-3 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-4 text-[14px] text-[#222222]">
        <p className="font-semibold text-[#222222]">약관 및 개인정보 수집·이용 동의</p>
        <p className="leading-relaxed text-[#555e59]">
          수집 항목: 이메일, 비밀번호, 성명, 연락처, 희망 분과, 자격·활동 분야 · 목적: 회원 승인·분과 배정·연회비 및 안내 · 보유기간: 회원 탈퇴 시까지
        </p>
        <div className="space-y-1 pt-1">
          <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2.5 text-[15px]">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="h-4 w-4 accent-[#1b4d35]"
              />
              <span>[필수] 서비스 이용약관에 동의합니다.</span>
            </span>
            <Link
              href="/terms"
              target="_blank"
              rel="noreferrer"
              className="shrink-0 font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
            >
              내용 보기 ↗
            </Link>
          </label>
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
              내용 보기 ↗
            </Link>
          </label>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] px-4 py-3 text-[15px] text-[#9e2a2b]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d8ddd9] pt-5">
        <Link href="/login" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold text-[#1b4d35] hover:underline underline-offset-4">
          이미 회원이신가요? 로그인 →
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
        >
          {loading ? '신청 중...' : '회원 가입 신청'}
        </button>
      </div>
    </form>
  );
}
