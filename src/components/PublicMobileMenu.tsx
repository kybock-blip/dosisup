'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export interface MobileNavItem {
  href: string;
  label: string;
  isActive: boolean;
}

export function PublicMobileMenu({
  navItems,
  isLoggedIn,
  isStaff,
  active,
}: {
  navItems: MobileNavItem[];
  isLoggedIn: boolean;
  isStaff: boolean;
  active?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-primary-nav"
        aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[#222222] transition-colors hover:bg-[#f6f7f6]"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {open ? (
            <>
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </>
          ) : (
            <>
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </>
          )}
        </svg>
      </button>

      {open && (
        <div
          id="mobile-primary-nav"
          className="fixed inset-x-0 top-[73px] z-30 border-b border-[#d8ddd9] bg-white px-4 py-4"
        >
          <nav aria-label="모바일 주 메뉴" className="flex flex-col divide-y divide-[#d8ddd9]">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.isActive ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={`flex min-h-[44px] items-center py-2 text-[16px] ${
                  item.isActive
                    ? 'font-bold text-[#1b4d35]'
                    : 'font-medium text-[#222222] hover:text-[#1b4d35]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-[#d8ddd9] pt-4">
            {isLoggedIn ? (
              <>
                <Link
                  href="/mypage"
                  aria-current={active === '/mypage' ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-4 text-[15px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
                >
                  마이페이지
                </Link>
                {isStaff && (
                  <Link
                    href="/intranet"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-4 text-[15px] font-semibold text-white hover:bg-[#143b28]"
                  >
                    임직원 전자결재
                  </Link>
                )}
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-4 text-[15px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
                  >
                    로그인
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[15px] font-semibold text-[#1b4d35] hover:bg-[#f6f7f6]"
                  >
                    회원가입
                  </Link>
                </div>
                <Link
                  href="/intranet"
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-4 text-[15px] font-semibold text-white hover:bg-[#143b28]"
                >
                  임직원 전자결재
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
