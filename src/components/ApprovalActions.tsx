'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { notifyApprovalAction } from '@/app/intranet/actions';
import type { LineType } from '@/lib/types';

type ApprovalRpcAction =
  | 'approved'
  | 'rejected'
  | 'revision'
  | 'hold'
  | 'final_approved'
  | 'delegated';

interface Props {
  docId: string;
  canAct: boolean;
  currentLineType?: LineType;
  canDelegate: boolean;
  canEditRevision: boolean;
}

export default function ApprovalActions({
  docId,
  canAct,
  currentLineType = 'approve',
  canDelegate,
  canEditRevision,
}: Props) {
  const router = useRouter();
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function act(action: ApprovalRpcAction) {
    if (action === 'delegated' && !window.confirm('현재 결재자 대신 대결 승인을 진행하시겠습니까?')) {
      return;
    }
    if (action === 'final_approved' && !window.confirm('남은 결재선을 건너뛰고 최종 전결 승인하시겠습니까?')) {
      return;
    }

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

    await notifyApprovalAction(docId, action, comment);
    setComment('');
    router.refresh();
  }

  return (
    <div className="no-print space-y-4">
      <div className="flex flex-wrap justify-end gap-2">
        {canEditRevision && (
          <Link
            href={`/intranet/docs/${docId}/edit`}
            className="rounded-full bg-sol-sun px-5 py-1.5 text-xs font-bold text-sol-deep transition-colors hover:bg-[#ffe14a]"
          >
            수정 후 재상신 →
          </Link>
        )}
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
              결재 처리 · 본인 {currentLineType === 'agree' ? '합의' : '결재'} 차례
            </p>
          </div>
          <textarea
            aria-label="결재 의견 또는 사유"
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="결재 의견, 검토(수정) 요청 또는 반려 사유 (선택)"
            className="mt-3 w-full rounded-xl border border-sol-border bg-sol-surface px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-2 text-xs text-sol-crimson">
              {error}
            </p>
          )}
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => act('rejected')}
              className="rounded-full border border-sol-crimson bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-crimson transition-colors hover:bg-sol-crimson-soft disabled:opacity-50"
            >
              반려
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => act('revision')}
              className="rounded-full border border-sol-amber/50 bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-amber transition-colors hover:bg-sol-sun-soft disabled:opacity-50"
            >
              검토(재상신)
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => act('hold')}
              className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:bg-sol-recess disabled:opacity-50"
            >
              보류
            </button>
            {currentLineType === 'approve' && (
              <button
                type="button"
                disabled={loading}
                onClick={() => act('final_approved')}
                className="rounded-full border border-sol-forest bg-sol-recess px-4 py-1.5 text-xs font-bold text-sol-deep transition-colors hover:bg-sol-mint/50 disabled:opacity-50"
              >
                전결
              </button>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={() => act('approved')}
              className="rounded-full bg-sol-forest px-6 py-1.5 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
            >
              {loading ? '처리 중...' : currentLineType === 'agree' ? '합의 승인' : '승인'}
            </button>
          </div>
        </div>
      )}

      {!canAct && canDelegate && (
        <div className="rounded-2xl border border-sol-border bg-sol-bg/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-sol-deep">
              대결 처리 (부재 시 대신 결재)
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              aria-label="대결 사유"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="대결 사유 입력 (예: 이사장 출장으로 인한 대결)"
              className="min-w-[220px] flex-1 rounded-xl border border-sol-border bg-sol-surface px-3.5 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => act('delegated')}
              className="rounded-full border border-sol-forest bg-sol-surface px-5 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess disabled:opacity-50"
            >
              {loading ? '처리 중...' : '대결 승인'}
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-xs text-sol-crimson">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
