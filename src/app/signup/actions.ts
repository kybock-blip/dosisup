'use server';

import { notifyMemberEvent } from '@/lib/notify';

export async function notifySignupPendingAction(input: {
  name: string;
  email: string;
  division?: string;
  specialty?: string;
}): Promise<void> {
  try {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    if (!name || !email.includes('@')) return;

    await notifyMemberEvent({
      action: 'signup_pending',
      name,
      email,
      division: input.division?.trim() || undefined,
      specialty: input.specialty?.trim() || undefined,
    });
  } catch (err) {
    console.error('[signup/actions] notifySignupPendingAction 실패:', err);
  }
}
