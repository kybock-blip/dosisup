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
    <div className="space-y-4 rounded-[4px] border border-[#d8ddd9] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[14px] font-bold text-[#1b4d35]">
          02 · 결재선 (순서대로 결재 · 합의)
        </span>
        <button
          type="button"
          onClick={applyPreset}
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0]"
        >
          기본 결재선 적용 (국장 → 이사장)
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-3 py-1.5 text-[14px] font-medium text-[#222222]">
          기안자 (본인)
        </span>
        {lines.map((l, idx) => {
          const p = profiles.find((m) => m.id === l.approver_id);
          return (
            <span
              key={l.approver_id}
              className="flex items-center gap-2 rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-3 py-1.5 text-[14px] font-semibold text-[#222222]"
            >
              <button
                type="button"
                onClick={() => toggleLineType(idx)}
                title="클릭하여 결재/합의 전환"
                className={`rounded-[4px] px-2 py-0.5 text-[12px] font-bold ${
                  l.line_type === 'agree'
                    ? 'border border-[#7a4f0b]/40 bg-[#fbf6ec] text-[#7a4f0b]'
                    : 'bg-[#1b4d35] text-white'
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
                className="px-1 text-[#555e59] hover:text-[#222222] disabled:opacity-30"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="뒤로 이동"
                disabled={idx === lines.length - 1}
                onClick={() => moveLine(idx, 1)}
                className="px-1 text-[#555e59] hover:text-[#222222] disabled:opacity-30"
              >
                ›
              </button>
              <button
                type="button"
                aria-label={`${p?.name ?? '결재자'} 제거`}
                onClick={() => setLines(lines.filter((x) => x.approver_id !== l.approver_id))}
                className="ml-0.5 px-1 text-[#1b4d35] hover:text-[#9e2a2b]"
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
          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] font-semibold text-[#222222] focus:border-[#1b4d35] focus:outline-none"
        >
          <option value="approve">결재</option>
          <option value="agree">합의</option>
        </select>
        <select
          value={pickId}
          aria-label="결재자 선택"
          onChange={(e) => setPickId(e.target.value)}
          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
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
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
        >
          추가
        </button>
      </div>

      {/* 참조자 */}
      <div className="border-t border-[#d8ddd9] pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[14px] font-semibold text-[#555e59]">참조자 (열람 공유, 선택):</span>
          {referenceIds.map((rid) => {
            const p = profiles.find((m) => m.id === rid);
            return (
              <span
                key={rid}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-3 py-1 text-[14px] text-[#222222]"
              >
                {p?.name} ({p?.position})
                <button
                  type="button"
                  aria-label={`${p?.name ?? '참조자'} 제거`}
                  onClick={() => setReferenceIds(referenceIds.filter((x) => x !== rid))}
                  className="text-[#555e59] hover:text-[#9e2a2b]"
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
            className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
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
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
          >
            참조 추가
          </button>
        </div>
      </div>
    </div>
  );
}
