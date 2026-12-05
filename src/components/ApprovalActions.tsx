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
          className="border border-ink bg-surface px-4 py-1.5 font-mono text-xs font-medium text-ink transition-colors hover:bg-recess"
        >
          A4 인쇄 / PDF 저장
        </button>
      </div>

      {canAct && (
        <div className="border border-rule border-l-4 border-l-forest bg-forest-soft/60 p-5">
          <p className="font-mono text-xs font-semibold tracking-wider text-forest uppercase">
            APPROVAL ACTION · 본인 결재 차례
          </p>
          <textarea
            aria-label="결재 의견 또는 반려 사유"
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="결재 의견 또는 반려 사유 (선택)"
            className="mt-3 w-full border border-rule bg-surface px-3.5 py-2 text-sm text-ink focus:border-forest focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-2 text-xs text-crimson">
              {error}
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => act('rejected')}
              className="border border-crimson bg-surface px-4 py-1.5 text-sm font-medium text-crimson transition-colors hover:bg-crimson-soft disabled:opacity-50"
            >
              반려
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => act('approved')}
              className="border border-forest bg-forest px-5 py-1.5 text-sm font-semibold text-surface transition-colors hover:bg-forest-hover disabled:opacity-50"
            >
              {loading ? '처리 중...' : '승인'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
