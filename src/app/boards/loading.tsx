export default function BoardsLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-5 pt-8 sm:px-8 sm:pt-10" aria-busy="true" aria-label="게시판 불러오는 중">
      <div className="h-40 animate-pulse rounded-[2rem] border border-sol-border bg-sol-surface" />
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="h-44 animate-pulse rounded-3xl border border-sol-border bg-sol-surface" />
        <div className="h-44 animate-pulse rounded-3xl border border-sol-border bg-sol-surface" />
        <div className="h-44 animate-pulse rounded-3xl border border-sol-border bg-sol-surface" />
        <div className="h-44 animate-pulse rounded-3xl border border-sol-border bg-sol-surface" />
      </div>
    </div>
  );
}
