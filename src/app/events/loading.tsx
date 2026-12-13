export default function EventsLoading() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-12 sm:px-8" aria-busy="true" aria-label="교육·행사 불러오는 중">
      <div className="h-28 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
      <div className="space-y-3">
        <div className="h-20 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
        <div className="h-20 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
        <div className="h-20 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
      </div>
    </div>
  );
}
