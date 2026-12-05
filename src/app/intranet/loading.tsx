export default function IntranetLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="결재 화면 불러오는 중">
      <div className="h-12 w-48 animate-pulse rounded-2xl bg-sol-recess" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-2xl border border-sol-border bg-sol-surface" />
        <div className="h-24 animate-pulse rounded-2xl border border-sol-border bg-sol-surface" />
        <div className="h-24 animate-pulse rounded-2xl border border-sol-border bg-sol-surface" />
      </div>
      <div className="space-y-2.5 rounded-2xl border border-sol-border bg-sol-surface p-5">
        <div className="h-9 animate-pulse rounded-xl bg-sol-recess" />
        <div className="h-11 animate-pulse rounded-xl bg-sol-bg" />
        <div className="h-11 animate-pulse rounded-xl bg-sol-bg" />
        <div className="h-11 animate-pulse rounded-xl bg-sol-bg" />
      </div>
    </div>
  );
}
