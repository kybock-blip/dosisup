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
    <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-stone-200 bg-white p-6">
      {/* 양식 선택 */}
      <div>
        <label className="block text-sm font-medium text-stone-700">결재 양식</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {(Object.keys(DOC_TYPE_LABEL) as DocType[]).map((k) => (
            <button
              type="button"
              key={k}
              onClick={() => setType(k)}
              className={`rounded-md px-3.5 py-1.5 text-sm ${
                type === k
                  ? 'bg-emerald-800 font-medium text-white'
                  : 'border border-stone-300 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {DOC_TYPE_LABEL[k]}
            </button>
          ))}
        </div>
      </div>

      {/* 결재선 */}
      <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-stone-800">결재선 (순서대로 결재)</span>
          <button
            type="button"
            onClick={applyPreset}
            className="rounded border border-emerald-700 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-50"
          >
            기본 결재선 적용 (국장 → 이사장)
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded bg-stone-200 px-2.5 py-1 text-xs text-stone-700">기안자 (본인)</span>
          {approvers.map((id, idx) => {
            const p = profiles.find((m) => m.id === id);
            return (
              <span key={id} className="flex items-center gap-1.5 rounded bg-emerald-100 px-2.5 py-1 text-xs text-emerald-900">
                <span>→ {idx + 1}. {p?.name} ({p?.position})</span>
                <button
                  type="button"
                  onClick={() => setApprovers(approvers.filter((x) => x !== id))}
                  className="text-emerald-700 hover:text-red-600"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>

        <div className="mt-3 flex gap-2">
          <select
            value={pickId}
            onChange={(e) => setPickId(e.target.value)}
            className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm"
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
            className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm hover:bg-stone-100"
          >
            추가
          </button>
        </div>
      </div>

      {/* 제목 */}
      <div>
        <label className="block text-sm font-medium text-stone-700">제목</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`[${DOC_TYPE_LABEL[type]}] 제목을 입력하세요`}
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
        />
      </div>

      {/* 양식별 입력 필드 */}
      {type === 'expense' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-stone-600">지급처</label>
              <input
                type="text"
                required
                value={payee}
                onChange={(e) => setPayee(e.target.value)}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600">입금 계좌 / 결제수단</label>
              <input
                type="text"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="은행 계좌번호 또는 법인카드"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600">집행예정일</label>
              <input
                type="date"
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-stone-700">지출 내역</label>
              <button
                type="button"
                onClick={() => setItems([...items, { item: '', amount: 0, note: '' }])}
                className="text-xs font-medium text-emerald-800 hover:underline"
              >
                + 행 추가
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {items.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input
                    placeholder="항목명"
                    required
                    value={row.item}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].item = e.target.value;
                      setItems(next);
                    }}
                    className="col-span-5 rounded border border-stone-300 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="금액(원)"
                    required
                    value={row.amount || ''}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].amount = Number(e.target.value);
                      setItems(next);
                    }}
                    className="col-span-3 rounded border border-stone-300 px-2.5 py-1.5 text-sm"
                  />
                  <input
                    placeholder="비고"
                    value={row.note}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx].note = e.target.value;
                      setItems(next);
                    }}
                    className="col-span-3 rounded border border-stone-300 px-2.5 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                    className="col-span-1 text-xs text-stone-400 hover:text-red-600 disabled:opacity-30"
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-right text-sm font-semibold text-emerald-900">
              합계: {formatKRW(totalAmount)}
            </p>
          </div>
        </div>
      )}

      {type === 'proposal' && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-stone-600">사업명</label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600">소요예산 (원)</label>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600">추진일정</label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="예: 2026.12 ~ 2027.02"
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
            />
          </div>
        </div>
      )}

      {type === 'trip' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-600">출장 시작일</label>
            <input
              type="date"
              required
              value={tripStart}
              onChange={(e) => setTripStart(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600">출장 종료일</label>
            <input
              type="date"
              required
              value={tripEnd}
              onChange={(e) => setTripEnd(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600">출장지</label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="mt-1 w-full rounded-md border border-stone-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600">동행자 / 여비(원)</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                placeholder="동행자"
                value={companions}
                onChange={(e) => setCompanions(e.target.value)}
                className="w-1/2 rounded-md border border-stone-300 px-3 py-1.5 text-sm"
              />
              <input
                type="number"
                placeholder="여비(원)"
                value={tripExpense}
                onChange={(e) => setTripExpense(e.target.value)}
                className="w-1/2 rounded-md border border-stone-300 px-3 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* 본문 */}
      <div>
        <label className="block text-sm font-medium text-stone-700">
          {type === 'trip' ? '출장 목적 및 결과 요약' : '상세 내용'}
        </label>
        <textarea
          rows={6}
          required={type !== 'expense'}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
        />
      </div>

      {/* 첨부파일 */}
      <div>
        <label className="block text-sm font-medium text-stone-700">첨부파일 (영수증·증빙 등, 선택)</label>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-1 block text-sm text-stone-600"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md border border-stone-300 px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-emerald-800 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? '상신 중...' : '결재 상신'}
        </button>
      </div>
    </form>
  );
}
