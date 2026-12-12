'use client';

import { useState } from 'react';
import { LINE_TYPE_LABEL, type LineType, type Profile } from '@/lib/types';

export interface LineDraft {
  approver_id: string;
  line_type: LineType;
}

export function getDefaultApprovalLine(profiles: Profile[], currentUserId: string): LineDraft[] {
  const director = profiles.find((p) => p.position.includes('국장') && p.id !== currentUserId);
  const chair = profiles.find((p) => p.position.includes('이사장') && p.id !== currentUserId);
  return [director?.id, chair?.id]
    .filter((v): v is string => Boolean(v))
    .map((approver_id) => ({ approver_id, line_type: 'approve' }));
}

export function ApprovalLineBuilder({
  currentUserId,
  profiles,
  lines,
  setLines,
  referenceIds,
  setReferenceIds,
  onError,
}: {
  currentUserId: string;
  profiles: Profile[];
  lines: LineDraft[];
  setLines: (next: LineDraft[]) => void;
  referenceIds: string[];
  setReferenceIds: (next: string[]) => void;
  onError: (msg: string) => void;
}) {
  const [pickId, setPickId] = useState('');
  const [pickLineType, setPickLineType] = useState<LineType>('approve');
  const [pickRefId, setPickRefId] = useState('');

  function addApprover() {
    if (!pickId || lines.some((l) => l.approver_id === pickId)) return;
    setLines([...lines, { approver_id: pickId, line_type: pickLineType }]);
    setPickId('');
  }

  function applyPreset() {
    const preset = getDefaultApprovalLine(profiles, currentUserId);
    if (preset.length === 0) {
      onError('직책에 "국장" 또는 "이사장"이 등록된 임직원이 없습니다. 자유 선택을 이용하세요.');
      return;
    }
    onError('');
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
        i === idx ? { ...l, line_type: l.line_type === 'approve' ? 'agree' : 'approve' } : l,
      ),
    );
  }

  function addReference() {
    if (!pickRefId || referenceIds.includes(pickRefId)) return;
    setReferenceIds([...referenceIds, pickRefId]);
    setPickRefId('');
  }

  return (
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
  );
}
