import Link from 'next/link';
import { KufpaLockup } from '@/components/KufpaLogo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f7f6] px-4 py-12">
      <div className="w-full max-w-lg rounded-[4px] border border-[#d8ddd9] bg-white p-8 sm:p-10">
        <KufpaLockup variant="color" lang="en" size="sm" />
        <h1 className="mt-6 text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
          요청하신 페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 text-[16px] leading-[1.7] text-[#555e59]">
          주소가 변경되었거나 삭제된 게시글·페이지일 수 있습니다. 아래 버튼에서 원하는 안내 화면으로 이동해 보세요.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28]"
          >
            홈으로 이동
          </Link>
          <Link
            href="/boards"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
          >
            자료실 보기
          </Link>
          <Link
            href="/events"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
          >
            교육·행사 보기
          </Link>
        </div>
      </div>
    </div>
  );
}
