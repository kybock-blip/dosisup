import Link from 'next/link';
import { KufpaLockup } from '@/components/KufpaLogo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-14">
      <div className="w-full max-w-lg rounded-[2rem] border border-sol-mint bg-sol-surface p-8 text-center shadow-[0_16px_40px_-24px_rgba(27,67,50,0.3)] sm:p-10">
        <div className="flex justify-center">
          <KufpaLockup variant="color" lang="en" size="sm" />
        </div>
        <p className="mt-6 font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          404 · PAGE NOT FOUND
        </p>
        <h1 className="mt-2 text-2xl font-bold text-sol-deep sm:text-3xl">
          요청하신 페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-sol-muted">
          주소가 변경되었거나 삭제된 게시글·페이지일 수 있습니다. 아래 메뉴에서 원하는 안내 화면으로 이동해 보세요.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/"
            className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
          >
            홈으로 이동
          </Link>
          <Link
            href="/boards"
            className="rounded-full border border-sol-border bg-sol-bg px-5 py-2 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest"
          >
            게시판 보기
          </Link>
          <Link
            href="/events"
            className="rounded-full border border-sol-border bg-sol-bg px-5 py-2 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest"
          >
            교육·행사 보기
          </Link>
        </div>
      </div>
    </div>
  );
}
