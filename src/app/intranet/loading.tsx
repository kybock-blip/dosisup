export default function IntranetLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="결재 화면 불러오는 중">
      <div className="h-12 w-48 animate-pulse rounded-[4px] bg-[#ecefed]" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-white" />
        <div className="h-24 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-white" />
        <div className="h-24 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-white" />
      </div>
      <div className="space-y-2.5 rounded-[4px] border border-[#d8ddd9] bg-white p-5">
        <div className="h-9 animate-pulse rounded-[4px] bg-[#ecefed]" />
        <div className="h-11 animate-pulse rounded-[4px] bg-[#f6f7f6]" />
        <div className="h-11 animate-pulse rounded-[4px] bg-[#f6f7f6]" />
        <div className="h-11 animate-pulse rounded-[4px] bg-[#f6f7f6]" />
      </div>
    </div>
  );
}
