'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-browser';
import {
  DOC_TYPE_LABEL,
  formatKRW,
  type DocType,
  type ExpenseItem,
  type Profile,
} from '@/lib/types';

interface Props {
  currentUserId: string;
  profiles: Profile[];
}

function getDefaultLine(profiles: Profile[], currentUserId: string): string[] {
  const director = profiles.find((p) => p.position.includes('국장') && p.id !== currentUserId);
  const chair = profiles.find((p) => p.position.includes('이사장') && p.id !== currentUserId);
  return [director?.id, chair?.id].filter((v): v is string => Boolean(v));
}

const INPUT_CLS =
  'mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export default function NewDocumentForm({ currentUserId, profiles }: Props) {
  const router = useRouter();
  const [type, setType] = useState<DocType>('expense');
  const [title, setTitle] = useState('');

  // 지출결의서
  const [items, setItems] = useState<ExpenseItem[]>([{ item: '', amount: 0, note: '' }]);
  const [payee, setPayee] = useState('');
  const [account, setAccount] = useState('');
  const [payDate, setPayDate] = useState('');

  // 품의서
  const [projectName, setProjectName] = useState('');
  const [budget, setBudget] = useState('');
  const [schedule, setSchedule] = useState('');

  // 출장보고서
  const [tripStart, setTripStart] = useState('');
  const [tripEnd, setTripEnd] = useState('');
  const [destination, setDestination] = useState('');
  const [companions, setCompanions] = useState('');
  const [tripExpense, setTripExpense] = useState('');

  // 공통 본문
  const [content, setContent] = useState('');

  // 결재선 (기본값: 국장 -> 이사장)
  const [approvers, setApprovers] = useState<string[]>(() =>
    getDefaultLine(profiles, currentUserId)
  );
  const [pickId, setPickId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = items.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  function addApprover() {
    if (!pickId || approvers.includes(pickId)) return;
    setApprovers([...approvers, pickId]);
    setPickId('');
  }

  function applyPreset() {
    const preset = getDefaultLine(profiles, currentUserId);
    if (preset.length === 0) {
      setError('직책에 "국장" 또는 "이사장"이 등록된 임직원이 없습니다. 자유 선택을 이용하세요.');
      return;
    }
    setError('');
    setApprovers(preset);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (approvers.length === 0) {
      setError('최소 1명의 결재자를 선택하세요.');
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    let attachment_path: string | null = null;
    let attachment_name: string | null = null;

    if (file) {
      const ext = file.name.split('.').pop() || 'bin';
      const path = `${currentUserId}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('attachments').upload(path, file);
      if (uploadErr) {
        setError(`첨부파일 업로드 실패: ${uploadErr.message}`);
        setSubmitting(false);
        return;
      }
      attachment_path = path;
      attachment_name = file.name;
    }

    const payload =
      type === 'expense'
        ? { items, totalAmount, payee, account, payDate, content }
        : type === 'proposal'
        ? { projectName, budget: Number(budget) || 0, schedule, content }
        : type === 'trip'
        ? { tripStart, tripEnd, destination, companions, tripExpense: Number(tripExpense) || 0, content }
        : { content };

    const { data: doc, error: docErr } = await supabase
      .from('documents')
      .insert({
        doc_no: '',
        type,
        title,
        author_id: currentUserId,
        payload,
        attachment_path,
        attachment_name,
      })
      .select('id')
      .single();

    if (docErr || !doc) {
      setError(`기안 저장 실패: ${docErr?.message ?? '알 수 없는 오류'}`);
      setSubmitting(false);
      return;
    }

    const lineRows = approvers.map((approver_id, idx) => ({
      doc_id: doc.id,
      step_order: idx + 1,
      approver_id,
    }));

    const { error: lineErr } = await supabase.from('approval_lines').insert(lineRows);
    if (lineErr) {
      setError(`결재선 저장 실패: ${lineErr.message}`);
      setSubmitting(false);
      return;
    }

    router.push(`/intranet/docs/${doc.id}`);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8"
    >
      {/* 양식 선택 */}
      <div>
        <span className="block text-xs font-bold tracking-wider text-sol-forest uppercase">
          01 · 결재 양식
        </span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {(Object.keys(DOC_TYPE_LABEL) as DocType[]).map((k) => (
            <button
              type="button"
              key={k}
              aria-pressed={type === k}
              onClick={() => setType(k)}
              className={`rounded-full px-4 py-2 text-sm transition-all duration-[350ms] ease-[var(--ease-sol)] ${
                type === k
                  ? 'bg-sol-forest font-semibold text-sol-surface'
                  : 'border border-sol-border bg-sol-bg text-sol-deep hover:border-sol-forest'
              }`}
            >
              {DOC_TYPE_LABEL[k]}
            </button>
          ))}
        </div>
      </div>

      {/* 결재선 */}
      <div className="rounded-2xl border border-sol-mint/70 bg-sol-bg/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wider text-sol-forest uppercase">
            02 · 결재선 (순서대로 결재)
          </span>
          <button
            type="button"
            onClick={applyPreset}
            className="rounded-full border border-sol-forest bg-sol-surface px-3.5 py-1 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-recess"
          >
            기본 결재선 적용 (국장 → 이사장)
          </button>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-sol-recess px-3 py-1 text-xs font-medium text-sol-deep">
            기안자 (본인)
          </span>
          {approvers.map((id, idx) => {
            const p = profiles.find((m) => m.id === id);
            return (
              <span
                key={id}
                className="flex items-center gap-2 rounded-full border border-sol-forest/30 bg-sol-mint/35 px-3 py-1 text-xs font-semibold text-sol-deep"
              >
                <span>
                  → {idx + 1}. {p?.name} ({p?.position})
                </span>
                <button
                  type="button"
                  aria-label={`${p?.name ?? '결재자'} 제거`}
                  onClick={() => setApprovers(approvers.filter((x) => x !== id))}
                  className="text-sol-forest hover:text-sol-crimson"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          <select
            value={pickId}
            aria-label="결재자 선택"
            onChange={(e) => setPickId(e.target.value)}
            className="rounded-xl border border-sol-border bg-sol-surface px-3.5 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:outline-none"
          >
            <option value="">결재자 추가 선택...</option>
            {profiles
              .filter((p) => !approvers.includes(p.id))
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
      </div>

      {/* 제목 */}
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
                      next[idx].item = e.target.value;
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
                      next[idx].amount = Number(e.target.value);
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
                      next[idx].note = e.target.value;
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

      {/* 본문 */}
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

      {/* 첨부파일 */}
      <div>
        <label htmlFor="doc-file" className="block text-xs font-bold tracking-wider text-sol-forest uppercase">
          05 · 첨부파일 (영수증·증빙 등, 선택)
        </label>
        <input
          id="doc-file"
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-2 block text-sm text-sol-muted file:mr-3 file:rounded-full file:border file:border-sol-border file:bg-sol-recess file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-sol-forest hover:file:bg-sol-mint/50"
        />
      </div>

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
          disabled={submitting}
          className="rounded-full bg-sol-forest px-6 py-2 text-sm font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep disabled:opacity-50"
        >
          {submitting ? '상신 중...' : '결재 상신'}
        </button>
      </div>
    </form>
  );
}
