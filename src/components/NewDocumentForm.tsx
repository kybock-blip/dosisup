'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { notifyApprovalAction, recordSubmittedLogAction } from '@/app/intranet/actions';
import {
  DOC_TYPE_LABEL,
  sanitizeDocAttachments,
  type DocAttachment,
  type DocType,
  type DocumentRow,
  type ExpenseItem,
  type Profile,
} from '@/lib/types';
import {
  ApprovalLineBuilder,
  getDefaultApprovalLine,
  type LineDraft,
} from './intranet/ApprovalLineBuilder';
import { DocumentAttachmentsField } from './intranet/DocumentAttachmentsField';
import {
  DocumentTypeFields,
  type DocTypeFieldsState,
} from './intranet/DocumentTypeFields';

interface Props {
  currentUserId: string;
  profiles: Profile[];
  initialDoc?: DocumentRow;
}

const INPUT_CLS =
  'mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

function initFields(initialDoc?: DocumentRow): DocTypeFieldsState {
  const p = (initialDoc?.payload ?? {}) as Record<string, unknown>;
  const rawItems = p.items;
  return {
    budgetCategory: initialDoc?.budget_category ?? String(p.budgetCategory ?? ''),
    items:
      Array.isArray(rawItems) && rawItems.length > 0
        ? (rawItems as ExpenseItem[])
        : [{ item: '', amount: 0, note: '' }],
    payee: String(p.payee ?? ''),
    account: String(p.account ?? ''),
    payDate: String(p.payDate ?? ''),
    projectName: String(p.projectName ?? ''),
    budget: p.budget !== undefined ? String(p.budget) : '',
    schedule: String(p.schedule ?? ''),
    tripStart: String(p.tripStart ?? ''),
    tripEnd: String(p.tripEnd ?? ''),
    destination: String(p.destination ?? ''),
    companions: String(p.companions ?? ''),
    tripExpense: p.tripExpense !== undefined ? String(p.tripExpense) : '',
    recipient: String(p.recipient ?? ''),
    via: String(p.via ?? ''),
    enforcedDate: String(p.enforcedDate ?? ''),
    docCategory: String(p.docCategory ?? '대외 공문'),
    leaveType: String(p.leaveType ?? '출장'),
    leaveStart: String(p.leaveStart ?? ''),
    leaveEnd: String(p.leaveEnd ?? ''),
    leaveDays: p.leaveDays !== undefined ? String(p.leaveDays) : '1',
    leavePlace: String(p.leavePlace ?? ''),
    emergencyContact: String(p.emergencyContact ?? ''),
  };
}

export default function NewDocumentForm({ currentUserId, profiles, initialDoc }: Props) {
  const router = useRouter();
  const isEdit = Boolean(initialDoc);
  const initPayload = (initialDoc?.payload ?? {}) as Record<string, unknown>;

  const [type, setType] = useState<DocType>(initialDoc?.type ?? 'expense');
  const [title, setTitle] = useState(initialDoc?.title ?? '');
  const [fields, setFields] = useState<DocTypeFieldsState>(() => initFields(initialDoc));
  const [content, setContent] = useState(String(initPayload.content ?? ''));
  const [resubmitComment, setResubmitComment] = useState('');

  const [lines, setLines] = useState<LineDraft[]>(() => {
    if (initialDoc?.approval_lines && initialDoc.approval_lines.length > 0) {
      return [...initialDoc.approval_lines]
        .sort((a, b) => a.step_order - b.step_order)
        .map((l) => ({
          approver_id: l.approver_id,
          line_type: l.line_type === 'agree' ? 'agree' : 'approve',
        }));
    }
    return getDefaultApprovalLine(profiles, currentUserId);
  });
  const [referenceIds, setReferenceIds] = useState<string[]>(initialDoc?.reference_ids ?? []);

  const [attachments, setAttachments] = useState<DocAttachment[]>(() => {
    const list = sanitizeDocAttachments(initialDoc?.attachments);
    if (list.length > 0) return list;
    if (initialDoc?.attachment_path && initialDoc?.attachment_name) {
      return [{ name: initialDoc.attachment_name, path: initialDoc.attachment_path }];
    }
    return [];
  });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = fields.items.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  function buildPayload(): Record<string, unknown> {
    if (type === 'expense') {
      return {
        items: fields.items,
        totalAmount,
        payee: fields.payee,
        account: fields.account,
        payDate: fields.payDate,
        budgetCategory: fields.budgetCategory,
        content,
      };
    }
    if (type === 'proposal') {
      return {
        projectName: fields.projectName,
        budget: Number(fields.budget) || 0,
        schedule: fields.schedule,
        content,
      };
    }
    if (type === 'trip') {
      return {
        tripStart: fields.tripStart,
        tripEnd: fields.tripEnd,
        destination: fields.destination,
        companions: fields.companions,
        tripExpense: Number(fields.tripExpense) || 0,
        content,
      };
    }
    if (type === 'official') {
      return {
        recipient: fields.recipient,
        via: fields.via,
        enforcedDate: fields.enforcedDate,
        docCategory: fields.docCategory,
        content,
      };
    }
    if (type === 'leave_trip') {
      return {
        leaveType: fields.leaveType,
        leaveStart: fields.leaveStart,
        leaveEnd: fields.leaveEnd,
        leaveDays: Number(fields.leaveDays) || 1,
        leavePlace: fields.leavePlace,
        emergencyContact: fields.emergencyContact,
        content,
      };
    }
    return { content };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (lines.length === 0) {
      setError('최소 1명의 결재자(또는 합의자)를 선택하세요.');
      return;
    }
    if (!lines.some((l) => l.line_type === 'approve')) {
      setError('최소 1명의 최종 결재자(결재)가 포함되어야 합니다.');
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const payload = buildPayload();
    const cleanBudgetCat = type === 'expense' ? fields.budgetCategory.trim() || null : null;
    const firstFile = attachments.find((a) => Boolean(a.path));

    if (isEdit && initialDoc) {
      const { error: rpcErr } = await supabase.rpc('resubmit_document', {
        p_doc_id: initialDoc.id,
        p_title: title,
        p_payload: payload,
        p_budget_category: cleanBudgetCat,
        p_attachments: attachments,
        p_reference_ids: referenceIds,
        p_lines: lines,
        p_comment: resubmitComment,
      });

      if (rpcErr) {
        setError(`재상신 실패: ${rpcErr.message}`);
        setSubmitting(false);
        return;
      }

      await notifyApprovalAction(initialDoc.id, 'resubmitted', resubmitComment);
      router.push(`/intranet/docs/${initialDoc.id}`);
      router.refresh();
      return;
    }

    const { data: doc, error: docErr } = await supabase
      .from('documents')
      .insert({
        doc_no: '',
        type,
        title,
        author_id: currentUserId,
        budget_category: cleanBudgetCat,
        payload,
        attachment_path: firstFile?.path ?? null,
        attachment_name: firstFile?.name ?? null,
        attachments,
        reference_ids: referenceIds,
      })
      .select('id, doc_no')
      .single();

    if (docErr || !doc) {
      setError(`기안 저장 실패: ${docErr?.message ?? '알 수 없는 오류'}`);
      setSubmitting(false);
      return;
    }

    const lineRows = lines.map((l, idx) => ({
      doc_id: doc.id,
      step_order: idx + 1,
      approver_id: l.approver_id,
      line_type: l.line_type,
    }));

    const { error: lineErr } = await supabase.from('approval_lines').insert(lineRows);
    if (lineErr) {
      setError(`결재선 저장 실패: ${lineErr.message}`);
      setSubmitting(false);
      return;
    }

    await recordSubmittedLogAction(doc.id, title, doc.doc_no);
    router.push(`/intranet/docs/${doc.id}`);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-8"
    >
      {/* 01 양식 선택 */}
      <div>
        <span className="block text-[14px] font-bold text-[#1b4d35]">
          01 · 결재 양식 {isEdit ? '(재상신 시 고정)' : ''}
        </span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {(Object.keys(DOC_TYPE_LABEL) as DocType[]).map((k) => (
            <button
              type="button"
              key={k}
              disabled={isEdit && type !== k}
              aria-pressed={type === k}
              onClick={() => !isEdit && setType(k)}
              className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[14px] transition-colors ${
                type === k
                  ? 'bg-[#1b4d35] font-semibold text-white'
                  : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35] disabled:opacity-40'
              }`}
            >
              {DOC_TYPE_LABEL[k]}
            </button>
          ))}
        </div>
      </div>

      {/* 02 결재선 & 참조자 */}
      <ApprovalLineBuilder
        currentUserId={currentUserId}
        profiles={profiles}
        lines={lines}
        setLines={setLines}
        referenceIds={referenceIds}
        setReferenceIds={setReferenceIds}
        onError={setError}
      />

      {/* 03 제목 */}
      <div>
        <label htmlFor="doc-title" className="block text-[14px] font-bold text-[#1b4d35]">
          03 · 제목
        </label>
        <input
          id="doc-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`[${DOC_TYPE_LABEL[type]}] 제목을 입력하세요`}
          className={INPUT_CLS}
        />
      </div>

      {/* 양식별 입력 필드 */}
      <DocumentTypeFields
        type={type}
        fields={fields}
        totalAmount={totalAmount}
        inputClassName={INPUT_CLS}
        onPatch={(patch) => setFields((prev) => ({ ...prev, ...patch }))}
      />

      {/* 04 본문 */}
      <div className="border-t border-[#d8ddd9] pt-6">
        <label htmlFor="doc-content" className="block text-[14px] font-bold text-[#1b4d35]">
          04 · {type === 'trip' ? '출장 목적 및 결과 요약' : '상세 내용'}
        </label>
        <textarea
          id="doc-content"
          rows={6}
          required={type !== 'expense'}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1.5 w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2.5 text-[15px] leading-[1.7] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
        />
      </div>

      {/* 05 다중 첨부파일 & 외부 링크 */}
      <DocumentAttachmentsField
        currentUserId={currentUserId}
        attachments={attachments}
        setAttachments={setAttachments}
        uploading={uploading}
        setUploading={setUploading}
        onError={setError}
      />

      {isEdit && (
        <div>
          <label htmlFor="resubmit-comment" className="block text-[14px] font-semibold text-[#222222]">
            재상신 메모 (선택)
          </label>
          <input
            id="resubmit-comment"
            type="text"
            value={resubmitComment}
            onChange={(e) => setResubmitComment(e.target.value)}
            placeholder="수정 내역을 간단히 남겨주세요"
            className={INPUT_CLS}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] px-4 py-3 text-[15px] text-[#9e2a2b]">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-[#d8ddd9] pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-medium text-[#222222] transition-colors hover:bg-[#f6f7f6]"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={submitting || uploading}
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
        >
          {submitting ? '처리 중...' : isEdit ? '수정 후 재상신' : '결재 상신'}
        </button>
      </div>
    </form>
  );
}
