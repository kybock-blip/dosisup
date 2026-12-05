export default function IntranetLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="결재 화면 불러오는 중">
      <div className="h-12 w-48 animate-pulse bg-recess" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse border border-rule bg-surface" />
        <div className="h-24 animate-pulse border border-rule bg-surface" />
        <div className="h-24 animate-pulse border border-rule bg-surface" />
      </div>
      <div className="space-y-2 border border-rule bg-surface p-5">
        <div className="h-9 animate-pulse bg-recess" />
        <div className="h-11 animate-pulse bg-paper" />
        <div className="h-11 animate-pulse bg-paper" />
        <div className="h-11 animate-pulse bg-paper" />
      </div>
    </div>
  );
}
