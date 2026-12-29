-- 전자결재 문서 삭제 권한 (관리자 전체 + 첫 결재 진행 전 기안자 본인)
grant delete on public.documents to authenticated;

drop policy if exists "documents_delete_admin_or_unacted_author" on public.documents;
create policy "documents_delete_admin_or_unacted_author" on public.documents
  for delete to authenticated
  using (
    public.is_admin()
    or (
      author_id = auth.uid()
      and status = 'pending'
      and not exists (
        select 1
        from public.approval_lines al
        where al.doc_id = documents.id
          and al.status <> 'waiting'
      )
    )
  );
