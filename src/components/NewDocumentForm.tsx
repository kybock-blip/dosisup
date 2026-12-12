'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import { notifyApprovalAction, recordSubmittedLogAction } from '@/app/intranet/actions';
import { formatFileSize, isSafeHttpUrl, MAX_FILE_BYTES, MAX_IMAGE_BYTES } from '@/lib/boards';
import {
  BUDGET_CATEGORIES,
  DOC_TYPE_LABEL,
  LINE_TYPE_LABEL,
  formatKRW,
  sanitizeDocAttachments,
  type DocAttachment,
  type DocType,
  type DocumentRow,
  type ExpenseItem,
  type LineType,
  type Profile,
} from '@/lib/types';

interface LineDraft {
  approver_id: string;
  line_type: LineType;
}

interface Props {
  currentUserId: string;
  profiles: Profile[];
  initialDoc?: DocumentRow;
}

function getDefaultLine(profiles: Profile[], currentUserId: string): LineDraft[] {
  const director = profiles.find((p) => p.position.includes('국장') && p.id !== currentUserId);
  const chair = profiles.find((p) => p.position.includes('이사장') && p.id !== currentUserId);
  return [director?.id, chair?.id]
    .filter((v): v is string => Boolean(v))
    .map((approver_id) => ({ approver_id, line_type: 'approve' }));
}

function buildSafeStorageKey(userId: string, fileName: string): string {
  const rawExt = (fileName.split('.').pop() ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const ext = rawExt || 'bin';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${userId}/${Date.now()}-${rand}.${ext}`;
}

const INPUT_CLS =
  'mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export default function NewDocumentForm({ currentUserId, profiles, initialDoc }: Props) {
  const router = useRouter();
  const isEdit = Boolean(initialDoc);
  const initPayload = (initialDoc?.payload ?? {}) as Record<string, unknown>;

  const [type, setType] = useState<DocType>(initialDoc?.type ?? 'expense');
  const [title, setTitle] = useState(initialDoc?.title ?? '');

  // 지출결의서
  const [budgetCategory, setBudgetCategory] = useState(
    initialDoc?.budget_category ?? String(initPayload.budgetCategory ?? '')
  );
  const [items, setItems] = useState<ExpenseItem[]>(() => {
    const raw = initPayload.items;
    return Array.isArray(raw) && raw.length > 0
      ? (raw as ExpenseItem[])
      : [{ item: '', amount: 0, note: '' }];
  });
  const [payee, setPayee] = useState(String(initPayload.payee ?? ''));
  const [account, setAccount] = useState(String(initPayload.account ?? ''));
  const [payDate, setPayDate] = useState(String(initPayload.payDate ?? ''));

  // 품의서
  const [projectName, setProjectName] = useState(String(initPayload.projectName ?? ''));
  const [budget, setBudget] = useState(
    initPayload.budget !== undefined ? String(initPayload.budget) : ''
  );
  const [schedule, setSchedule] = useState(String(initPayload.schedule ?? ''));

  // 출장보고서
  const [tripStart, setTripStart] = useState(String(initPayload.tripStart ?? ''));
  const [tripEnd, setTripEnd] = useState(String(initPayload.tripEnd ?? ''));
  const [destination, setDestination] = useState(String(initPayload.destination ?? ''));
  const [companions, setCompanions] = useState(String(initPayload.companions ?? ''));
  const [tripExpense, setTripExpense] = useState(
    initPayload.tripExpense !== undefined ? String(initPayload.tripExpense) : ''
  );

  // 기안서·공문
  const [recipient, setRecipient] = useState(String(initPayload.recipient ?? ''));
  const [via, setVia] = useState(String(initPayload.via ?? ''));
  const [enforcedDate, setEnforcedDate] = useState(String(initPayload.enforcedDate ?? ''));
  const [docCategory, setDocCategory] = useState(String(initPayload.docCategory ?? '대외 공문'));

  // 출장·휴가 신청서
  const [leaveType, setLeaveType] = useState(String(initPayload.leaveType ?? '출장'));
  const [leaveStart, setLeaveStart] = useState(String(initPayload.leaveStart ?? ''));
  const [leaveEnd, setLeaveEnd] = useState(String(initPayload.leaveEnd ?? ''));
  const [leaveDays, setLeaveDays] = useState(
    initPayload.leaveDays !== undefined ? String(initPayload.leaveDays) : '1'
  );
  const [leavePlace, setLeavePlace] = useState(String(initPayload.leavePlace ?? ''));
  const [emergencyContact, setEmergencyContact] = useState(
    String(initPayload.emergencyContact ?? '')
  );

  // 공통 본문
  const [content, setContent] = useState(String(initPayload.content ?? ''));
  const [resubmitComment, setResubmitComment] = useState('');

  // 결재선 (기본값: 국장 -> 이사장)
  const [lines, setLines] = useState<LineDraft[]>(() => {
    if (initialDoc?.approval_lines && initialDoc.approval_lines.length > 0) {
      return [...initialDoc.approval_lines]
        .sort((a, b) => a.step_order - b.step_order)
        .map((l) => ({
          approver_id: l.approver_id,
          line_type: l.line_type === 'agree' ? 'agree' : 'approve',
        }));
    }
    return getDefaultLine(profiles, currentUserId);
  });
  const [pickId, setPickId] = useState('');
  const [pickLineType, setPickLineType] = useState<LineType>('approve');

  // 참조자
  const [referenceIds, setReferenceIds] = useState<string[]>(initialDoc?.reference_ids ?? []);
  const [pickRefId, setPickRefId] = useState('');

  // 다중 첨부파일 & 외부 URL
  const [attachments, setAttachments] = useState<DocAttachment[]>(() => {
    const list = sanitizeDocAttachments(initialDoc?.attachments);
    if (list.length > 0) return list;
    if (initialDoc?.attachment_path && initialDoc?.attachment_name) {
      return [{ name: initialDoc.attachment_name, path: initialDoc.attachment_path }];
    }
    return [];
  });
  const [extLabel, setExtLabel] = useState('');
  const [extUrl, setExtUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = items.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  function addApprover() {
    if (!pickId || lines.some((l) => l.approver_id === pickId)) return;
    setLines([...lines, { approver_id: pickId, line_type: pickLineType }]);
    setPickId('');
  }

  function applyPreset() {
    const preset = getDefaultLine(profiles, currentUserId);
    if (preset.length === 0) {
      setError('직책에 "국장" 또는 "이사장"이 등록된 임직원이 없습니다. 자유 선택을 이용하세요.');
      return;
    }
    setError('');
    setLines(preset);
  }

  function moveLine(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= lines.length) return;
    const next = [...lines];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    setLines(next);
  }

  function toggleLineType(idx: number) {
    setLines(
      lines.map((l, i) =>
        i === idx ? { ...l, line_type: l.line_type === 'approve' ? 'agree' : 'approve' } : l
      )
    );
  }

  function addReference() {
    if (!pickRefId || referenceIds.includes(pickRefId)) return;
    setReferenceIds([...referenceIds, pickRefId]);
    setPickRefId('');
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    for (const f of files) {
      const limit = f.type.startsWith('image/') ? MAX_IMAGE_BYTES : MAX_FILE_BYTES;
      if (f.size > limit) {
        setError(
          f.type.startsWith('image/')
            ? `"${f.name}" 이미지는 5MB 이하만 업로드할 수 있습니다.`
            : `"${f.name}" 파일은 10MB 이하만 업로드할 수 있습니다. 대용량 파일은 외부 링크를 이용하세요.`
        );
        return;
      }
    }

    setError('');
    setUploading(true);
    try {
      const supabase = createClient();
      const uploaded: DocAttachment[] = [];
      for (const f of files) {
        const path = buildSafeStorageKey(currentUserId, f.name);
        const { error: uploadErr } = await supabase.storage
          .from('attachments')
          .upload(path, f, { contentType: f.type || undefined, upsert: false });
        if (uploadErr) throw new Error(uploadErr.message);
        uploaded.push({ name: f.name, path, size: f.size });
      }
      setAttachments((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(`첨부파일 업로드 실패: ${err instanceof Error ? err.message : '오류'}`);
    } finally {
      setUploading(false);
    }
  }

  function addExternalLink() {
    const trimmedUrl = extUrl.trim();
    if (!trimmedUrl) return;
    if (!isSafeHttpUrl(trimmedUrl)) {
      setError('외부 링크는 http:// 또는 https:// 로 시작하는 올바른 URL이어야 합니다.');
      return;
    }
    setError('');
    setAttachments((prev) => [
      ...prev,
      { name: extLabel.trim() || trimmedUrl, url: trimmedUrl },
    ]);
    setExtLabel('');
    setExtUrl('');
  }

  function buildPayload(): Record<string, unknown> {
    if (type === 'expense') {
      return { items, totalAmount, payee, account, payDate, budgetCategory, content };
    }
    if (type === 'proposal') {
      return { projectName, budget: Number(budget) || 0, schedule, content };
    }
    if (type === 'trip') {
      return {
        tripStart,
        tripEnd,
        destination,
        companions,
        tripExpense: Number(tripExpense) || 0,
        content,
      };
    }
    if (type === 'official') {
      return { recipient, via, enforcedDate, docCategory, content };
    }
    if (type === 'leave_trip') {
      return {
        leaveType,
        leaveStart,
        leaveEnd,
        leaveDays: Number(leaveDays) || 1,
        leavePlace,
        emergencyContact,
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
    const cleanBudgetCat = type === 'expense' ? budgetCategory.trim() || null : null;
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
      className="space-y-7 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8"
    >
      {/* 01 양식 선택 */}
      <div>
        <span className="block text-xs font-bold tracking-wider text-sol-forest uppercase">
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
              className={`rounded-full px-4 py-2 text-sm transition-all duration-[350ms] ease-[var(--ease-sol)] ${
                type === k
                  ? 'bg-sol-forest font-semibold text-sol-surface'
                  : 'border border-sol-border bg-sol-bg text-sol-deep hover:border-sol-forest disabled:opacity-40'
              }`}
            >
              {DOC_TYPE_LABEL[k]}
            </button>
          ))}
        </div>
      </div>

      {/* 02 결재선 & 참조자 */}
      <div className="space-y-4 rounded-2xl border border-sol-mint/70 bg-sol-bg/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-sol-forest uppercase">
            02 · 결재선 (순서대로 결재 · 합의)
          </span>
          <button
            type="button"
            onClick={applyPreset}
            className="rounded-full border border-sol-forest bg-sol-surface px-3.5 py-1 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess"
          >
            기본 결재선 적용 (국장 → 이사장)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sol-recess px-3 py-1 text-xs font-medium text-sol-deep">
            기안자 (본인)
          </span>
          {lines.map((l, idx) => {
            const p = profiles.find((m) => m.id === l.approver_id);
            return (
              <span
                key={l.approver_id}
                className="flex items-center gap-1.5 rounded-full border border-sol-forest/30 bg-sol-mint/35 px-3 py-1 text-xs font-semibold text-sol-deep"
              >
                <button
                  type="button"
                  onClick={() => toggleLineType(idx)}
                  title="클릭하여 결재/합의 전환"
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    l.line_type === 'agree'
                      ? 'bg-sol-sun text-sol-deep'
                      : 'bg-sol-forest text-sol-surface'
                  }`}
                >
                  {LINE_TYPE_LABEL[l.line_type]}
                </button>
                <span>
                  {idx + 1}. {p?.name} ({p?.position})
                </span>
                <button
                  type="button"
                  aria-label="앞으로 이동"
                  disabled={idx === 0}
                  onClick={() => moveLine(idx, -1)}
                  className="text-sol-muted hover:text-sol-deep disabled:opacity-30"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="뒤로 이동"
                  disabled={idx === lines.length - 1}
                  onClick={() => moveLine(idx, 1)}
                  className="text-sol-muted hover:text-sol-deep disabled:opacity-30"
                >
                  ›
                </button>
                <button
                  type="button"
                  aria-label={`${p?.name ?? '결재자'} 제거`}
                  onClick={() => setLines(lines.filter((x) => x.approver_id !== l.approver_id))}
                  className="ml-0.5 text-sol-forest hover:text-sol-crimson"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={pickLineType}
            aria-label="결재 구분"
            onChange={(e) => setPickLineType(e.target.value as LineType)}
            className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1.5 text-xs font-semibold text-sol-deep focus:border-sol-forest focus:outline-none"
          >
            <option value="approve">결재</option>
            <option value="agree">합의</option>
          </select>
          <select
            value={pickId}
            aria-label="결재자 선택"
            onChange={(e) => setPickId(e.target.value)}
            className="rounded-xl border border-sol-border bg-sol-surface px-3.5 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none"
          >
            <option value="">결재·합의자 추가 선택...</option>
            {profiles
              .filter((p) => !lines.some((l) => l.approver_id === p.id))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.position})
                </option>
              ))}
          </select>
          <button
            type="button"
            onClick={addApprover}
            className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
          >
            추가
          </button>
        </div>

        {/* 참조자 */}
        <div className="border-t border-sol-border/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-sol-muted">참조자 (열람 공유, 선택):</span>
            {referenceIds.map((rid) => {
              const p = profiles.find((m) => m.id === rid);
              return (
                <span
                  key={rid}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sol-border bg-sol-surface px-3 py-0.5 text-xs text-sol-deep"
                >
                  {p?.name} ({p?.position})
                  <button
                    type="button"
                    aria-label={`${p?.name ?? '참조자'} 제거`}
                    onClick={() => setReferenceIds(referenceIds.filter((x) => x !== rid))}
                    className="text-sol-muted hover:text-sol-crimson"
                  >
                    ×
                  </button>
                </span>
              );
            })}
            <select
              value={pickRefId}
              aria-label="참조자 선택"
              onChange={(e) => setPickRefId(e.target.value)}
              className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1 text-xs text-sol-deep focus:border-sol-forest focus:outline-none"
            >
              <option value="">참조자 선택...</option>
              {profiles
                .filter((p) => p.id !== currentUserId && !referenceIds.includes(p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.position})
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={addReference}
              className="rounded-full border border-sol-border bg-sol-surface px-3 py-1 text-xs font-semibold text-sol-deep hover:border-sol-forest"
            >
              참조 추가
            </button>
          </div>
        </div>
      </div>

      {/* 03 제목 */}
      <div>
        <label htmlFor="doc-title" className="block text-xs font-bold tracking-wider text-sol-forest uppercase">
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
      {type === 'expense' && (
        <div className="space-y-5 border-t border-sol-border pt-6">
          <div>
            <label htmlFor="exp-budget-cat" className="block text-xs font-semibold text-sol-muted">
              사업비 카테고리 (회계 연동)
            </label>
            <select
              id="exp-budget-cat"
              required
              value={budgetCategory}
              onChange={(e) => setBudgetCategory(e.target.value)}
              className={INPUT_CLS}
            >
              <option value="">예산 항목을 선택하세요...</option>
              {BUDGET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="exp-payee" className="block text-xs font-semibold text-sol-muted">지급처</label>
              <input
                id="exp-payee"
                type="text"
                required
                value={payee}
                onChange={(e) => setPayee(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="exp-account" className="block text-xs font-semibold text-sol-muted">입금 계좌 / 결제수단</label>
              <input
                id="exp-account"
                type="text"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="은행 계좌번호 또는 법인카드"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="exp-date" className="block text-xs font-semibold text-sol-muted">집행예정일</label>
              <input
                id="exp-date"
                type="date"
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sol-forest uppercase">지출 내역</span>
              <button
                type="button"
                onClick={() => setItems([...items, { item: '', amount: 0, note: '' }])}
                className="text-xs font-semibold text-sol-forest underline-offset-4 hover:underline"
              >
                + 행 추가
              </button>
            </div>
            <div className="mt-2.5 space-y-2.5">
              {items.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-sol-border/70 p-2.5 sm:grid-cols-12 sm:border-0 sm:p-0"
                >
                  <input
                    aria-label={`항목명 ${idx + 1}`}
                    placeholder="항목명"
                    required
                    value={row.item}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...next[idx], item: e.target.value };
                      setItems(next);
                    }}
                    className="rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none sm:col-span-5"
                  />
                  <input
                    aria-label={`금액(원) ${idx + 1}`}
                    type="number"
                    placeholder="금액(원)"
                    required
                    value={row.amount || ''}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...next[idx], amount: Number(e.target.value) };
                      setItems(next);
                    }}
                    className="rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 font-mono text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none sm:col-span-3"
                  />
                  <input
                    aria-label={`비고 ${idx + 1}`}
                    placeholder="비고"
                    value={row.note}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...next[idx], note: e.target.value };
                      setItems(next);
                    }}
                    className="rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none sm:col-span-3"
                  />
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                    className="py-1 text-right text-xs font-medium text-sol-muted hover:text-sol-crimson disabled:opacity-30 sm:col-span-1 sm:text-center"
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-right font-mono text-sm font-bold text-sol-forest tabular-nums">
              합계: {formatKRW(totalAmount)}
            </p>
          </div>
        </div>
      )}

      {type === 'proposal' && (
        <div className="grid gap-4 border-t border-sol-border pt-6 sm:grid-cols-3">
          <div>
            <label htmlFor="prop-name" className="block text-xs font-semibold text-sol-muted">사업명</label>
            <input
              id="prop-name"
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="prop-budget" className="block text-xs font-semibold text-sol-muted">소요예산 (원)</label>
            <input
              id="prop-budget"
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="prop-schedule" className="block text-xs font-semibold text-sol-muted">추진일정</label>
            <input
              id="prop-schedule"
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="예: 2026.12 ~ 2027.02"
              className={INPUT_CLS}
            />
          </div>
        </div>
      )}

      {type === 'trip' && (
        <div className="grid gap-4 border-t border-sol-border pt-6 sm:grid-cols-2">
          <div>
            <label htmlFor="trip-start" className="block text-xs font-semibold text-sol-muted">출장 시작일</label>
            <input
              id="trip-start"
              type="date"
              required
              value={tripStart}
              onChange={(e) => setTripStart(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="trip-end" className="block text-xs font-semibold text-sol-muted">출장 종료일</label>
            <input
              id="trip-end"
              type="date"
              required
              value={tripEnd}
              onChange={(e) => setTripEnd(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="trip-dest" className="block text-xs font-semibold text-sol-muted">출장지</label>
            <input
              id="trip-dest"
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <span className="block text-xs font-semibold text-sol-muted">동행자 / 여비(원)</span>
            <div className="mt-1.5 flex gap-2">
              <input
                aria-label="동행자"
                type="text"
                placeholder="동행자"
                value={companions}
                onChange={(e) => setCompanions(e.target.value)}
                className="w-1/2 rounded-xl border border-sol-border bg-sol-bg px-3 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
              />
              <input
                aria-label="여비(원)"
                type="number"
                placeholder="여비(원)"
                value={tripExpense}
                onChange={(e) => setTripExpense(e.target.value)}
                className="w-1/2 rounded-xl border border-sol-border bg-sol-bg px-3 py-2 font-mono text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {type === 'official' && (
        <div className="grid gap-4 border-t border-sol-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="off-recipient" className="block text-xs font-semibold text-sol-muted">
              수신처
            </label>
            <input
              id="off-recipient"
              type="text"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="예: 광명시장(정원도시과장)"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="off-via" className="block text-xs font-semibold text-sol-muted">
              경유 (선택)
            </label>
            <input
              id="off-via"
              type="text"
              value={via}
              onChange={(e) => setVia(e.target.value)}
              placeholder="경유 기관/부서 (선택)"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="off-date" className="block text-xs font-semibold text-sol-muted">
              시행 예정일
            </label>
            <input
              id="off-date"
              type="date"
              value={enforcedDate}
              onChange={(e) => setEnforcedDate(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="off-cat" className="block text-xs font-semibold text-sol-muted">
              문서 분류
            </label>
            <select
              id="off-cat"
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className={INPUT_CLS}
            >
              <option value="대외 공문">대외 공문</option>
              <option value="협조 요청">협조 요청</option>
              <option value="내부 기안">내부 기안</option>
              <option value="결과 보고">결과 보고</option>
            </select>
          </div>
        </div>
      )}

      {type === 'leave_trip' && (
        <div className="grid gap-4 border-t border-sol-border pt-6 sm:grid-cols-3">
          <div>
            <label htmlFor="lt-type" className="block text-xs font-semibold text-sol-muted">
              신청 구분
            </label>
            <select
              id="lt-type"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              className={INPUT_CLS}
            >
              <option value="출장">출장</option>
              <option value="연차 휴가">연차 휴가</option>
              <option value="반차">반차</option>
              <option value="공가·병가">공가·병가</option>
            </select>
          </div>
          <div>
            <label htmlFor="lt-start" className="block text-xs font-semibold text-sol-muted">
              시작일
            </label>
            <input
              id="lt-start"
              type="date"
              required
              value={leaveStart}
              onChange={(e) => setLeaveStart(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="lt-end" className="block text-xs font-semibold text-sol-muted">
              종료일
            </label>
            <input
              id="lt-end"
              type="date"
              required
              value={leaveEnd}
              onChange={(e) => setLeaveEnd(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="lt-days" className="block text-xs font-semibold text-sol-muted">
              일수
            </label>
            <input
              id="lt-days"
              type="number"
              step="0.5"
              min="0.5"
              value={leaveDays}
              onChange={(e) => setLeaveDays(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="lt-place" className="block text-xs font-semibold text-sol-muted">
              행선지 / 사유
            </label>
            <input
              id="lt-place"
              type="text"
              required
              value={leavePlace}
              onChange={(e) => setLeavePlace(e.target.value)}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label htmlFor="lt-contact" className="block text-xs font-semibold text-sol-muted">
              비상 연락처
            </label>
            <input
              id="lt-contact"
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="010-0000-0000"
              className={INPUT_CLS}
            />
          </div>
        </div>
      )}

      {/* 04 본문 */}
      <div className="border-t border-sol-border pt-6">
        <label htmlFor="doc-content" className="block text-xs font-bold tracking-wider text-sol-forest uppercase">
          04 · {type === 'trip' ? '출장 목적 및 결과 요약' : '상세 내용'}
        </label>
        <textarea
          id="doc-content"
          rows={6}
          required={type !== 'expense'}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={INPUT_CLS}
        />
      </div>

      {/* 05 다중 첨부파일 & 외부 링크 */}
      <div className="space-y-4 rounded-2xl border border-sol-border bg-sol-bg/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-sol-forest uppercase">
            05 · 첨부파일 (다중 · 문서 10MB / 이미지 5MB 이하) &amp; 외부 링크
          </span>
          <label
            htmlFor="doc-files"
            className={`cursor-pointer rounded-full border border-sol-forest bg-sol-surface px-4 py-1 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess ${
              uploading ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            {uploading ? '업로드 중...' : '+ 파일 첨부'}
          </label>
          <input
            id="doc-files"
            type="file"
            multiple
            disabled={uploading}
            onChange={handleFileSelect}
            className="sr-only"
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-12">
          <input
            aria-label="외부 자료 이름"
            type="text"
            value={extLabel}
            onChange={(e) => setExtLabel(e.target.value)}
            placeholder="외부 링크 이름 (예: 대용량 증빙 PDF)"
            className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none sm:col-span-4"
          />
          <input
            aria-label="외부 자료 URL"
            type="url"
            value={extUrl}
            onChange={(e) => setExtUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
            className="rounded-xl border border-sol-border bg-sol-surface px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none sm:col-span-6"
          />
          <button
            type="button"
            onClick={addExternalLink}
            className="rounded-full border border-sol-border bg-sol-surface px-3 py-1.5 text-xs font-semibold text-sol-forest hover:border-sol-forest sm:col-span-2"
          >
            링크 추가
          </button>
        </div>

        {attachments.length > 0 && (
          <ul className="space-y-2">
            {attachments.map((att, idx) => (
              <li
                key={`${att.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-sol-border bg-sol-surface px-3.5 py-2 text-xs"
              >
                <span className="truncate font-medium text-sol-deep">
                  {att.url ? '[외부 링크] ' : ''}
                  {att.name}
                  {att.size ? (
                    <span className="ml-2 font-mono text-sol-muted">
                      ({formatFileSize(att.size)})
                    </span>
                  ) : null}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                  className="shrink-0 font-semibold text-sol-crimson hover:underline"
                >
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {isEdit && (
        <div>
          <label htmlFor="resubmit-comment" className="block text-xs font-semibold text-sol-muted">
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
        <p role="alert" className="rounded-2xl border border-sol-crimson/30 bg-sol-crimson-soft px-4 py-2.5 text-sm text-sol-crimson">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2.5 border-t border-sol-border pt-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full border border-sol-border bg-sol-bg px-5 py-2 text-sm font-medium text-sol-deep transition-colors hover:border-sol-forest"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={submitting || uploading}
          className="rounded-full bg-sol-forest px-6 py-2 text-sm font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep disabled:opacity-50"
        >
          {submitting ? '처리 중...' : isEdit ? '수정 후 재상신' : '결재 상신'}
        </button>
      </div>
    </form>
  );
}
