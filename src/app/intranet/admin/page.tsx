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
      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h1 className="text-lg font-bold text-emerald-950">임직원 직책·권한 관리</h1>
        <p className="mt-1 text-xs text-stone-500">
          직책에 &quot;국장&quot;, &quot;이사장&quot;을 입력하면 기안 시 기본 결재선(국장 → 이사장)으로 자동 선택됩니다.
        </p>
        <div className="mt-4 divide-y divide-stone-100">
          {((profiles ?? []) as Profile[]).map((m) => (
            <form key={m.id} action={updateMember} className="flex flex-wrap items-center gap-2 py-2.5">
              <input type="hidden" name="id" value={m.id} />
              <input
                name="name"
                defaultValue={m.name}
                className="w-32 rounded border border-stone-300 px-2.5 py-1 text-sm"
              />
              <input
                name="position"
                defaultValue={m.position}
                placeholder="직책 (담당자/국장/이사장)"
                className="w-36 rounded border border-stone-300 px-2.5 py-1 text-sm"
              />
              <select
                name="role"
                defaultValue={m.role}
                className="rounded border border-stone-300 px-2.5 py-1 text-sm"
              >
                <option value="member">일반</option>
                <option value="admin">관리자</option>
              </select>
              <button
                type="submit"
                className="rounded bg-emerald-800 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
              >
                저장
              </button>
            </form>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-bold text-emerald-950">홈페이지 공지사항 관리</h2>
        <form action={addNotice} className="mt-4 space-y-3">
          <input
            name="title"
            required
            placeholder="공지 제목"
            className="w-full rounded border border-stone-300 px-3 py-2 text-sm"
          />
          <textarea
            name="content"
            required
            rows={4}
            placeholder="공지 내용"
            className="w-full rounded border border-stone-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded bg-emerald-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
          >
            공지 등록
          </button>
        </form>

        <ul className="mt-6 divide-y divide-stone-100 text-sm">
          {(notices ?? []).map((n) => (
            <li key={n.id} className="flex items-center justify-between py-2.5">
              <span>
                {n.title} <span className="ml-2 text-xs text-stone-400">{formatDate(n.created_at)}</span>
              </span>
              <form action={deleteNotice}>
                <input type="hidden" name="id" value={n.id} />
                <button type="submit" className="text-xs text-red-600 hover:underline">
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
