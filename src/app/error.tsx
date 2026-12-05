'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5 py-16">
      <div role="alert" className="w-full max-w-md rounded-3xl border border-sol-crimson/30 bg-sol-surface p-8">
        <span className="inline-block rounded-full bg-sol-crimson-soft px-3 py-0.5 font-mono text-[11px] font-semibold text-sol-crimson">
          SYSTEM NOTICE
        </span>
        <h1 className="mt-3 text-xl font-bold text-sol-deep">
          화면을 불러오는 중 오류가 발생했습니다
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-sol-muted">
          일시적인 네트워크 또는 서버 지연일 수 있습니다. 아래 버튼으로 다시 시도해주세요.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
