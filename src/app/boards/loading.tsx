export default function BoardsLoading() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-12 sm:px-8" aria-busy="true" aria-label="자료실 불러오는 중">
      <div className="h-28 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
      <div className="space-y-3">
        <div className="h-24 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
        <div className="h-24 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
        <div className="h-24 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
      </div>
    </div>
  );
}
