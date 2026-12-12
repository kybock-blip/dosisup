import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';

export type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>;

export interface AuthContext {
  supabase: ServerSupabaseClient;
  userId: string;
  email: string;
  name: string;
  position: string;
  role: 'member' | 'admin';
  isStaff: boolean;
}

export async function requireUser(): Promise<AuthContext | null> {
  if (!hasSupabaseEnv()) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  const p = profile as {
    name?: string;
    position?: string;
    role?: 'member' | 'admin';
    is_staff?: boolean;
  } | null;

  const role: 'member' | 'admin' = p?.role === 'admin' ? 'admin' : 'member';
  const isStaff = p
    ? typeof p.is_staff === 'boolean'
      ? p.is_staff || role === 'admin'
      : true
    : false;

  return {
    supabase,
    userId: user.id,
    email: user.email ?? '',
    name: p?.name || user.email?.split('@')[0] || '회원',
    position: p?.position || '회원',
    role,
    isStaff,
  };
}

export async function requireMember(): Promise<AuthContext | null> {
  return requireUser();
}

export async function requireStaff(): Promise<AuthContext | null> {
  const ctx = await requireUser();
  if (!ctx) return null;
  return ctx.isStaff || ctx.role === 'admin' ? ctx : null;
}

export async function requireAdmin(): Promise<AuthContext | null> {
  const ctx = await requireUser();
  if (!ctx) return null;
  return ctx.role === 'admin' ? ctx : null;
}
