'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5 py-16">
      <div role="alert" className="w-full max-w-md border border-rule border-t-2 border-t-crimson bg-surface p-8">
        <p className="font-mono text-xs font-semibold tracking-wider text-crimson uppercase">
          SYSTEM NOTICE
        </p>
        <h1 className="mt-2 font-serif text-xl font-bold text-ink">
          화면을 불러오는 중 오류가 발생했습니다
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          일시적인 네트워크 또는 서버 지연일 수 있습니다. 아래 버튼으로 다시 시도해주세요.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 border border-ink bg-ink px-4 py-2 font-mono text-xs font-medium text-surface transition-colors hover:border-forest hover:bg-forest"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
