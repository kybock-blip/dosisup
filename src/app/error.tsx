'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5 py-16">
      <div role="alert" className="w-full max-w-md rounded-[4px] border border-[#9e2a2b]/30 bg-white p-8">
        <span className="inline-block rounded-[4px] bg-[#fbeaea] px-3 py-1 text-[13px] font-semibold text-[#9e2a2b]">
          시스템 안내
        </span>
        <h1 className="mt-3 text-xl font-bold text-[#222222]">
          화면을 불러오는 중 오류가 발생했습니다
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-[#555e59]">
          일시적인 네트워크 또는 서버 지연일 수 있습니다. 아래 버튼으로 다시 시도해 주세요.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 min-h-[44px] rounded-[6px] bg-[#1b4d35] px-5 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28]"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
