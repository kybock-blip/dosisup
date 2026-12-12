import type { Metadata } from 'next';
import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
import { getLatestNoticePosts } from '@/lib/boards-server';
import { getSiteContent } from '@/lib/site-content';
import { formatDate } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '회원안내',
  description: '정회원·준회원·특별회원·명예회원 자격 및 가입 절차, 회원 활동 안내',
};

export default async function MembershipPage() {
  const [site, notices] = await Promise.all([getSiteContent(), getLatestNoticePosts(20)]);
  const { common, membership } = site;

  return (
    <PublicShell active="/membership" common={common}>
      <main className="mx-auto max-w-6xl space-y-14 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="relative overflow-hidden rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            MEMBERSHIP &amp; NOTICES
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            회원 안내 및 공지사항
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-sol-muted">
            {membership.pageDesc}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/signup"
              className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
            >
              온라인 회원가입 신청 →
            </Link>
            <Link
              href="/mypage"
              className="rounded-full border border-sol-forest bg-sol-surface px-5 py-2 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess"
            >
              회원 마이페이지
            </Link>
          </div>
        </section>

        {membership.bannerImageUrl && (
          <figure className="overflow-hidden rounded-3xl border border-sol-border bg-sol-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={membership.bannerImageUrl}
              alt={membership.bannerCaption || '회원 안내 대표 이미지'}
              className="h-64 w-full object-cover sm:h-80"
            />
            {membership.bannerCaption && (
              <figcaption className="border-t border-sol-border px-6 py-3 text-xs text-sol-muted">
                {membership.bannerCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* 회원 가입 안내 */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              ELIGIBILITY
            </p>
            <h2 className="mt-1 text-xl font-bold text-sol-deep">회원 구분 및 자격</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-sol-muted">
              {membership.eligibilityDesc}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-sol-deep/90">
              {membership.memberTypes.map((m, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                  <span>
                    <strong className="font-semibold text-sol-deep">{m.name}</strong>: {m.desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-sol-mint bg-sol-surface p-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              ACTIVITIES &amp; TRANSPARENCY
            </p>
            <h2 className="mt-1 text-xl font-bold text-sol-deep">회원 활동 및 투명 운영</h2>
            <ul className="mt-5 space-y-2.5 text-sm text-sol-deep/90">
              {membership.activities.map((a, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-sun" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            {membership.joinProcessNote && (
              <p className="mt-5 rounded-2xl border border-sol-border bg-sol-bg px-4 py-3 text-xs leading-relaxed text-sol-deep">
                {membership.joinProcessNote}
              </p>
            )}
            {membership.transparencyNote && (
              <p className="mt-3 rounded-2xl border border-sol-amber/25 bg-sol-sun-soft px-4 py-3 text-xs leading-relaxed text-sol-deep">
                {membership.transparencyNote}
              </p>
            )}
          </div>
        </section>

        {/* 공지사항 전체 */}
        <section id="notices">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                PUBLIC ARCHIVE
              </p>
              <h2 className="mt-1 text-2xl font-bold text-sol-deep">공지사항</h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-sol-recess px-3 py-0.5 font-mono text-xs font-semibold text-sol-forest tabular-nums">
                총 {notices.length}건
              </span>
              <Link
                href="/boards/notice"
                className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
              >
                게시판 전체 보기 →
              </Link>
            </div>
          </div>

          <div className="mt-4 divide-y divide-sol-border overflow-hidden rounded-2xl border border-sol-border bg-sol-surface">
            {notices.length === 0 ? (
              <p className="px-6 py-10 text-sm text-sol-muted">
                등록된 공지사항이 없습니다. (관리자 로그인 후 공지사항을 등록할 수 있습니다.)
              </p>
            ) : (
              notices.map((n) =>
                n.source === 'board' ? (
                  <Link
                    key={n.id}
                    href={`/boards/notice/${n.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-[350ms] hover:bg-sol-bg/70"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="shrink-0 font-mono text-xs text-sol-muted tabular-nums">
                        {formatDate(n.created_at)}
                      </span>
                      {n.is_pinned && (
                        <span className="shrink-0 rounded-full bg-sol-sun px-2 py-0.5 text-[10px] font-bold text-sol-deep">
                          공지
                        </span>
                      )}
                      {n.category && (
                        <span className="shrink-0 rounded-full bg-sol-recess px-2.5 py-0.5 text-[11px] font-semibold text-sol-forest">
                          {n.category}
                        </span>
                      )}
                      <span className="truncate text-[15px] font-medium text-sol-deep">
                        {n.title}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-sol-forest">→</span>
                  </Link>
                ) : (
                  <details
                    key={n.id}
                    className="group px-5 py-4 transition-colors duration-[350ms] open:bg-sol-bg/70"
                  >
                    <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3.5">
                        <span className="shrink-0 font-mono text-xs text-sol-muted tabular-nums">
                          {formatDate(n.created_at)}
                        </span>
                        <span className="text-[15px] font-medium text-sol-deep group-open:font-semibold group-open:text-sol-forest">
                          {n.title}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sol-recess font-mono text-xs text-sol-forest group-open:hidden"
                      >
                        +
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sol-forest font-mono text-xs text-sol-sun group-open:inline-flex"
                      >
                        −
                      </span>
                    </summary>
                    <p className="mt-3.5 rounded-xl border border-sol-mint/50 bg-sol-surface p-4 whitespace-pre-wrap text-sm leading-relaxed text-sol-muted">
                      {n.content}
                    </p>
                  </details>
                )
              )
            )}
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
