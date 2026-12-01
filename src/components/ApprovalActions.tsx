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
          className="rounded-md border border-stone-300 bg-white px-4 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
        >
          A4 인쇄 / PDF 저장
        </button>
      </div>

      {canAct && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-sm font-semibold text-emerald-950">결재 처리 (본인 차례)</p>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="결재 의견 또는 반려 사유 (선택)"
            className="mt-2 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
          />
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => act('rejected')}
              className="rounded-md border border-red-300 bg-white px-4 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              반려
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => act('approved')}
              className="rounded-md bg-emerald-800 px-5 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? '처리 중...' : '승인'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
