'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { deleteDocumentAction, notifyApprovalAction } from '@/app/intranet/actions';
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
  docLabel?: string;
  canAct: boolean;
  currentLineType?: LineType;
  canDelegate: boolean;
  canEditRevision: boolean;
  canDelete?: boolean;
}

export default function ApprovalActions({
  docId,
  docLabel,
  canAct,
  currentLineType = 'approve',
  canDelegate,
  canEditRevision,
  canDelete = false,
}: Props) {
  const router = useRouter();
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    const promptMsg = `${docLabel ? `${docLabel}\n` : ''}이 결재 문서를 삭제하시겠습니까? 삭제된 문서와 결재 이력은 복구할 수 없습니다.`;
    if (!window.confirm(promptMsg)) return;

    setError('');
    setDeleting(true);
    const res = await deleteDocumentAction(docId);
    if (!res.ok) {
      setDeleting(false);
      setError(res.message ?? '삭제에 실패했습니다.');
      return;
    }

    router.push('/intranet');
    router.refresh();
  }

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
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white hover:bg-[#143b28]"
          >
            수정 후 재상신 →
          </Link>
        )}
        {canDelete && (
          <button
            type="button"
            disabled={loading || deleting}
            onClick={handleDelete}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#9e2a2b]/40 bg-white px-4 text-[14px] font-semibold text-[#9e2a2b] transition-colors hover:border-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
          >
            {deleting ? '삭제 중...' : '문서 삭제'}
          </button>
        )}
        <button
          type="button"
          disabled={loading || deleting}
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6] disabled:opacity-50"
        >
          A4 인쇄 / PDF 저장
        </button>
      </div>

      {error && !canAct && !canDelegate && (
        <p
          role="alert"
          className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] px-4 py-2.5 text-[14px] font-medium text-[#9e2a2b]"
        >
          {error}
        </p>
      )}

      {canAct && (
        <div className="rounded-[4px] border border-[#1b4d35]/40 bg-[#edf4f0] p-5">
          <p className="text-[15px] font-bold text-[#1b4d35]">
            결재 처리 · 본인 {currentLineType === 'agree' ? '합의' : '결재'} 차례
          </p>
          <textarea
            aria-label="결재 의견 또는 사유"
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="결재 의견, 검토(수정) 요청 또는 반려 사유 (선택)"
            className="mt-3 w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2.5 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-2 text-[14px] text-[#9e2a2b]">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => act('rejected')}
              className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#9e2a2b] bg-white px-4 text-[14px] font-semibold text-[#9e2a2b] transition-colors hover:bg-[#fbeaea] disabled:opacity-50"
            >
              반려
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => act('revision')}
              className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#7a4f0b]/50 bg-white px-4 text-[14px] font-semibold text-[#7a4f0b] transition-colors hover:bg-[#fbf6ec] disabled:opacity-50"
            >
              검토(재상신)
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => act('hold')}
              className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6] disabled:opacity-50"
            >
              보류
            </button>
            {currentLineType === 'approve' && (
              <button
                type="button"
                disabled={loading}
                onClick={() => act('final_approved')}
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-bold text-[#1b4d35] transition-colors hover:bg-[#f6f7f6] disabled:opacity-50"
              >
                전결
              </button>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={() => act('approved')}
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
            >
              {loading ? '처리 중...' : currentLineType === 'agree' ? '합의 승인' : '승인'}
            </button>
          </div>
        </div>
      )}

      {!canAct && canDelegate && (
        <div className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5">
          <p className="text-[15px] font-bold text-[#222222]">
            대결 처리 (부재 시 대신 결재)
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              aria-label="대결 사유"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="대결 사유 입력 (예: 이사장 출장으로 인한 대결)"
              className="min-h-[44px] flex-1 rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => act('delegated')}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[6px] border border-[#1b4d35] bg-white px-5 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] disabled:opacity-50"
            >
              {loading ? '처리 중...' : '대결 승인'}
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-[14px] text-[#9e2a2b]">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
