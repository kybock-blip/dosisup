'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';

interface Props {
  docId: string;
  canAct: boolean;
}

export default function ApprovalActions({ docId, canAct }: Props) {
  const router = useRouter();
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function act(action: 'approved' | 'rejected') {
    setError('');
    setLoading(true);
    const supabase = createClient();
    const { error: rpcErr } = await supabase.rpc('process_approval', {
      p_doc_id: docId,
      p_action: action,
      p_comment: comment,
    });
    setLoading(false);

    if (rpcErr) {
      setError(rpcErr.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="no-print space-y-4">
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
        >
          A4 인쇄 / PDF 저장
        </button>
      </div>

      {canAct && (
        <div className="rounded-2xl border border-sol-mint bg-gradient-to-r from-sol-recess/80 to-sol-sun-soft/50 p-5">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-sol-sun" />
            <p className="text-xs font-bold tracking-wider text-sol-forest uppercase">
              결재 처리 · 본인 결재 차례
            </p>
          </div>
          <textarea
            aria-label="결재 의견 또는 반려 사유"
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="결재 의견 또는 반려 사유 (선택)"
            className="mt-3 w-full rounded-xl border border-sol-border bg-sol-surface px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-2 text-xs text-sol-crimson">
              {error}
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => act('rejected')}
              className="rounded-full border border-sol-crimson bg-sol-surface px-5 py-1.5 text-sm font-semibold text-sol-crimson transition-colors hover:bg-sol-crimson-soft disabled:opacity-50"
            >
              반려
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => act('approved')}
              className="rounded-full bg-sol-forest px-6 py-1.5 text-sm font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
            >
              {loading ? '처리 중...' : '승인'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
