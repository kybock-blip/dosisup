import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase-server';
import { formatDate, type Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const [{ data: profiles }, { data: notices }] = await Promise.all([
    supabase.from('profiles').select('id, name, position, role').order('name'),
    supabase.from('notices').select('id, title, created_at').order('created_at', { ascending: false }),
  ]);

  async function updateMember(formData: FormData) {
    'use server';
    const sb = await createClient();
    await sb
      .from('profiles')
      .update({
        name: String(formData.get('name') ?? ''),
        position: String(formData.get('position') ?? '담당자'),
        role: String(formData.get('role') ?? 'member'),
      })
      .eq('id', String(formData.get('id')));
    revalidatePath('/intranet/admin');
  }

  async function addNotice(formData: FormData) {
    'use server';
    const sb = await createClient();
    const { data: { user: u } } = await sb.auth.getUser();
    await sb.from('notices').insert({
      title: String(formData.get('title') ?? ''),
      content: String(formData.get('content') ?? ''),
      author_id: u?.id,
      is_public: true,
    });
    revalidatePath('/');
    revalidatePath('/intranet/admin');
  }

  async function deleteNotice(formData: FormData) {
    'use server';
    const sb = await createClient();
    await sb.from('notices').delete().eq('id', String(formData.get('id')));
    revalidatePath('/');
    revalidatePath('/intranet/admin');
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          PERSONNEL &amp; ROLES
        </p>
        <h1 className="mt-1 text-xl font-bold text-sol-deep">임직원 직책·권한 관리</h1>
        <p className="mt-1.5 text-xs text-sol-muted">
          직책에 &quot;국장&quot;, &quot;이사장&quot;을 입력하면 기안 시 기본 결재선(국장 → 이사장)으로 자동 선택됩니다.
        </p>
        <div className="mt-6 divide-y divide-sol-border">
          {((profiles ?? []) as Profile[]).map((m) => (
            <form key={m.id} action={updateMember} className="flex flex-wrap items-center gap-2.5 py-3">
              <input type="hidden" name="id" value={m.id} />
              <input
                name="name"
                aria-label="이름"
                defaultValue={m.name}
                className="w-32 rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
              />
              <input
                name="position"
                aria-label="직책"
                defaultValue={m.position}
                placeholder="직책 (담당자/국장/이사장)"
                className="w-40 rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
              />
              <select
                name="role"
                aria-label="권한"
                defaultValue={m.role}
                className="rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
              >
                <option value="member">일반</option>
                <option value="admin">관리자</option>
              </select>
              <button
                type="submit"
                className="rounded-full bg-sol-forest px-4 py-1.5 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
              >
                저장
              </button>
            </form>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          PUBLIC NOTICES
        </p>
        <h2 className="mt-1 text-xl font-bold text-sol-deep">홈페이지 공지사항 관리</h2>
        <form action={addNotice} className="mt-5 space-y-3">
          <input
            name="title"
            aria-label="공지 제목"
            required
            placeholder="공지 제목"
            className="w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
          />
          <textarea
            name="content"
            aria-label="공지 내용"
            required
            rows={4}
            placeholder="공지 내용"
            className="w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-sol-forest px-5 py-2 text-sm font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
          >
            공지 등록
          </button>
        </form>

        <ul className="mt-8 divide-y divide-sol-border border-t border-sol-border text-sm">
          {(notices ?? []).map((n) => (
            <li key={n.id} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-sol-muted tabular-nums">
                  {formatDate(n.created_at)}
                </span>
                <span className="font-medium text-sol-deep">{n.title}</span>
              </div>
              <form action={deleteNotice}>
                <input type="hidden" name="id" value={n.id} />
                <button
                  type="submit"
                  className="text-xs font-semibold text-sol-crimson underline-offset-4 hover:underline"
                >
                  삭제
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
