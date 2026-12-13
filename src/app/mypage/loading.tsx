export default function MyPageLoading() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-12 sm:px-8" aria-busy="true" aria-label="마이페이지 불러오는 중">
      <div className="h-28 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-64 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] lg:col-span-7" />
        <div className="h-64 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] lg:col-span-5" />
      </div>
      <div className="h-44 animate-pulse rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]" />
    </div>
  );
}
