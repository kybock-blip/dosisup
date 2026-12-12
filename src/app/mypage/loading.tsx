export default function MyPageLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-5 pt-8 sm:px-8 sm:pt-10" aria-busy="true" aria-label="마이페이지 불러오는 중">
      <div className="h-36 animate-pulse rounded-[2rem] border border-sol-border bg-sol-surface" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-64 animate-pulse rounded-3xl border border-sol-border bg-sol-surface lg:col-span-7" />
        <div className="h-64 animate-pulse rounded-3xl border border-sol-border bg-sol-surface lg:col-span-5" />
      </div>
      <div className="h-44 animate-pulse rounded-3xl border border-sol-border bg-sol-surface" />
    </div>
  );
}
