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
      <main>
        {/* 페이지 머리글 */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h1 className="text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
              회원 안내 및 문의
            </h1>
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.7] text-[#555e59]">
              {membership.pageDesc}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28]"
              >
                온라인 회원가입 신청
              </Link>
              <Link
                href="/mypage"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-6 text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
              >
                회원 마이페이지
              </Link>
            </div>

            {membership.bannerImageUrl && (
              <figure className="mt-8 overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={membership.bannerImageUrl}
                  alt={membership.bannerCaption || '사단법인 한국도시숲진흥협회 회원 안내 이미지'}
                  className="h-64 w-full object-cover sm:h-80"
                />
                {membership.bannerCaption && (
                  <figcaption className="border-t border-[#d8ddd9] px-4 py-3 text-[14px] text-[#555e59]">
                    {membership.bannerCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </section>

        {/* 회원 구분·자격 및 활동 안내 */}
        <section className="border-b border-[#d8ddd9] bg-[#f6f7f6] py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-4 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="border-b-2 border-[#1b4d35] pb-3 text-[22px] font-bold text-[#222222]">
                회원 구분 및 자격
              </h2>
              <p className="mt-4 text-[16px] leading-[1.7] text-[#555e59]">
                {membership.eligibilityDesc}
              </p>

              <dl className="mt-5 divide-y divide-[#d8ddd9] border-t border-b border-[#d8ddd9] bg-white text-[16px]">
                {membership.memberTypes.map((m, i) => (
                  <div key={i} className="px-5 py-4 sm:grid sm:grid-cols-[120px_1fr] sm:gap-4">
                    <dt className="font-bold text-[#1b4d35]">{m.name}</dt>
                    <dd className="mt-1 leading-[1.7] text-[#222222] sm:mt-0">{m.desc}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5">
              <h2 className="border-b-2 border-[#222222] pb-3 text-[22px] font-bold text-[#222222]">
                회원 활동 및 가입 절차
              </h2>
              <ul className="mt-5 list-disc space-y-2.5 pl-5 text-[16px] leading-[1.7] text-[#222222]">
                {membership.activities.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>

              {membership.joinProcessNote && (
                <div className="mt-6 rounded-[4px] border border-[#d8ddd9] bg-white p-4 text-[15px] leading-[1.7] text-[#222222]">
                  {membership.joinProcessNote}
                </div>
              )}
              {membership.transparencyNote && (
                <div className="mt-3 rounded-[4px] border border-[#d8ddd9] bg-[#edf4f0] p-4 text-[15px] leading-[1.7] text-[#222222]">
                  {membership.transparencyNote}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 공지사항 전체 */}
        <section id="notices" className="bg-[#ffffff] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-4">
              <div className="flex items-baseline gap-3">
                <h2 className="text-[24px] leading-[1.35] font-bold text-[#222222]">공지사항</h2>
                <span className="font-mono text-[14px] text-[#555e59] tabular-nums">
                  총 {notices.length}건
                </span>
              </div>
              <Link
                href="/boards/notice"
                className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
              >
                게시판 전체 보기 →
              </Link>
            </div>

            <div className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9]">
              {notices.length === 0 ? (
                <p className="px-4 py-8 text-[16px] text-[#555e59]">
                  등록된 공지사항이 없습니다.
                </p>
              ) : (
                notices.map((n) =>
                  n.source === 'board' ? (
                    <Link
                      key={n.id}
                      href={`/boards/notice/${n.id}`}
                      className="flex min-h-[56px] flex-col justify-between gap-1 px-4 py-4 transition-colors hover:bg-[#f6f7f6] sm:flex-row sm:items-center sm:gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {n.is_pinned && (
                          <span className="shrink-0 rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 text-[13px] font-bold text-[#1b4d35]">
                            공지
                          </span>
                        )}
                        {n.category && (
                          <span className="shrink-0 text-[14px] font-semibold text-[#1b4d35]">
                            [{n.category}]
                          </span>
                        )}
                        <span className="truncate text-[16px] font-medium text-[#222222]">
                          {n.title}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[14px] text-[#555e59] tabular-nums">
                        {formatDate(n.created_at)}
                      </span>
                    </Link>
                  ) : (
                    <details key={n.id} className="group px-4 py-4 open:bg-[#f6f7f6]">
                      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                        <span className="text-[16px] font-medium text-[#222222] group-open:font-bold group-open:text-[#1b4d35]">
                          {n.title}
                        </span>
                        <span className="shrink-0 font-mono text-[14px] text-[#555e59] tabular-nums">
                          {formatDate(n.created_at)}
                        </span>
                      </summary>
                      <p className="mt-3 border-t border-[#d8ddd9] pt-3 whitespace-pre-wrap text-[16px] leading-[1.7] text-[#555e59]">
                        {n.content}
                      </p>
                    </details>
                  ),
                )
              )}
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
