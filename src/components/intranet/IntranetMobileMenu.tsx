'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export interface IntranetNavLink {
  href: string;
  label: string;
}

export function IntranetMobileMenu({
  links,
  userLabel,
}: {
  links: IntranetNavLink[];
  userLabel: string;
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
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="intranet-mobile-nav"
        aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[#222222] hover:bg-[#f6f7f6]"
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
          id="intranet-mobile-nav"
          className="fixed inset-x-0 top-[65px] z-30 max-h-[calc(100vh-65px)] overflow-y-auto border-b border-[#d8ddd9] bg-white px-4 py-4"
        >
          <p className="border-b border-[#d8ddd9] pb-3 text-[14px] font-semibold text-[#555e59]">
            {userLabel}
          </p>
          <nav aria-label="전자결재 모바일 메뉴" className="flex flex-col divide-y divide-[#d8ddd9]">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center py-2 text-[16px] font-medium text-[#222222] hover:text-[#1b4d35]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
