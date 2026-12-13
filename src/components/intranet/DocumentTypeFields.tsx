'use client';

import {
  BUDGET_CATEGORIES,
  formatKRW,
  type DocType,
  type ExpenseItem,
} from '@/lib/types';

export interface DocTypeFieldsState {
  // 지출결의서
  budgetCategory: string;
  items: ExpenseItem[];
  payee: string;
  account: string;
  payDate: string;
  // 품의서
  projectName: string;
  budget: string;
  schedule: string;
  // 출장보고서
  tripStart: string;
  tripEnd: string;
  destination: string;
  companions: string;
  tripExpense: string;
  // 기안서·공문
  recipient: string;
  via: string;
  enforcedDate: string;
  docCategory: string;
  // 출장·휴가 신청서
  leaveType: string;
  leaveStart: string;
  leaveEnd: string;
  leaveDays: string;
  leavePlace: string;
  emergencyContact: string;
}

export function DocumentTypeFields({
  type,
  fields,
  totalAmount,
  inputClassName,
  onPatch,
}: {
  type: DocType;
  fields: DocTypeFieldsState;
  totalAmount: number;
  inputClassName: string;
  onPatch: (patch: Partial<DocTypeFieldsState>) => void;
}) {
  if (type === 'expense') {
    return (
      <div className="space-y-5 border-t border-[#d8ddd9] pt-6">
        <div>
          <label htmlFor="exp-budget-cat" className="block text-[14px] font-semibold text-[#222222]">
            사업비 카테고리 (회계 연동)
          </label>
          <select
            id="exp-budget-cat"
            required
            value={fields.budgetCategory}
            onChange={(e) => onPatch({ budgetCategory: e.target.value })}
            className={inputClassName}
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
            <label htmlFor="exp-payee" className="block text-[14px] font-semibold text-[#222222]">지급처</label>
            <input
              id="exp-payee"
              type="text"
              required
              value={fields.payee}
              onChange={(e) => onPatch({ payee: e.target.value })}
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="exp-account" className="block text-[14px] font-semibold text-[#222222]">입금 계좌 / 결제수단</label>
            <input
              id="exp-account"
              type="text"
              value={fields.account}
              onChange={(e) => onPatch({ account: e.target.value })}
              placeholder="은행 계좌번호 또는 법인카드"
              className={inputClassName}
            />
          </div>
          <div>
            <label htmlFor="exp-date" className="block text-[14px] font-semibold text-[#222222]">집행예정일</label>
            <input
              id="exp-date"
              type="date"
              value={fields.payDate}
              onChange={(e) => onPatch({ payDate: e.target.value })}
              className={inputClassName}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#1b4d35]">지출 내역</span>
            <button
              type="button"
              onClick={() =>
                onPatch({ items: [...fields.items, { item: '', amount: 0, note: '' }] })
              }
              className="min-h-[44px] px-2 text-[14px] font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
            >
              + 행 추가
            </button>
          </div>
          <div className="mt-2.5 space-y-2.5">
            {fields.items.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-[4px] border border-[#d8ddd9] bg-white p-3 sm:grid-cols-12 sm:border-0 sm:bg-transparent sm:p-0"
              >
                <input
                  aria-label={`항목명 ${idx + 1}`}
                  placeholder="항목명"
                  required
                  value={row.item}
                  onChange={(e) =>
                    onPatch({
                      items: fields.items.map((r, i) =>
                        i === idx ? { ...r, item: e.target.value } : r,
                      ),
                    })
                  }
                  className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:col-span-5"
                />
                <input
                  aria-label={`금액(원) ${idx + 1}`}
                  type="number"
                  placeholder="금액(원)"
                  required
                  value={row.amount || ''}
                  onChange={(e) =>
                    onPatch({
                      items: fields.items.map((r, i) =>
                        i === idx ? { ...r, amount: Number(e.target.value) } : r,
                      ),
                    })
                  }
                  className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 font-mono text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:col-span-3"
                />
                <input
                  aria-label={`비고 ${idx + 1}`}
                  placeholder="비고"
                  value={row.note}
                  onChange={(e) =>
                    onPatch({
                      items: fields.items.map((r, i) =>
                        i === idx ? { ...r, note: e.target.value } : r,
                      ),
                    })
                  }
                  className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:col-span-3"
                />
                <button
                  type="button"
                  disabled={fields.items.length === 1}
                  onClick={() => onPatch({ items: fields.items.filter((_, i) => i !== idx) })}
                  className="min-h-[44px] text-right text-[14px] font-medium text-[#555e59] hover:text-[#9e2a2b] disabled:opacity-30 sm:col-span-1 sm:text-center"
                >
                  삭제
                </button>
              </div>
            ))}
          </div>
          <p className="mt-3 text-right font-mono text-[16px] font-bold text-[#1b4d35] tabular-nums">
            합계: {formatKRW(totalAmount)}
          </p>
        </div>
      </div>
    );
  }

  if (type === 'proposal') {
    return (
        <div className="grid gap-4 border-t border-[#d8ddd9] pt-6 sm:grid-cols-3">
          <div>
            <label htmlFor="prop-name" className="block text-[14px] font-semibold text-[#222222]">사업명</label>
          <input
            id="prop-name"
            type="text"
            required
            value={fields.projectName}
            onChange={(e) => onPatch({ projectName: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="prop-budget" className="block text-[14px] font-semibold text-[#222222]">소요예산 (원)</label>
          <input
            id="prop-budget"
            type="number"
            value={fields.budget}
            onChange={(e) => onPatch({ budget: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="prop-schedule" className="block text-[14px] font-semibold text-[#222222]">추진일정</label>
          <input
            id="prop-schedule"
            type="text"
            value={fields.schedule}
            onChange={(e) => onPatch({ schedule: e.target.value })}
            placeholder="예: 2026.12 ~ 2027.02"
            className={inputClassName}
          />
        </div>
      </div>
    );
  }

  if (type === 'trip') {
    return (
      <div className="grid gap-4 border-t border-[#d8ddd9] pt-6 sm:grid-cols-2">
        <div>
          <label htmlFor="trip-start" className="block text-[14px] font-semibold text-[#222222]">출장 시작일</label>
          <input
            id="trip-start"
            type="date"
            required
            value={fields.tripStart}
            onChange={(e) => onPatch({ tripStart: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="trip-end" className="block text-[14px] font-semibold text-[#222222]">출장 종료일</label>
          <input
            id="trip-end"
            type="date"
            required
            value={fields.tripEnd}
            onChange={(e) => onPatch({ tripEnd: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="trip-dest" className="block text-[14px] font-semibold text-[#222222]">출장지</label>
          <input
            id="trip-dest"
            type="text"
            required
            value={fields.destination}
            onChange={(e) => onPatch({ destination: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <span className="block text-[14px] font-semibold text-[#222222]">동행자 / 여비(원)</span>
          <div className="mt-1.5 flex gap-2">
            <input
              aria-label="동행자"
              type="text"
              placeholder="동행자"
              value={fields.companions}
              onChange={(e) => onPatch({ companions: e.target.value })}
              className="min-h-[44px] w-1/2 rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
            />
            <input
              aria-label="여비(원)"
              type="number"
              placeholder="여비(원)"
              value={fields.tripExpense}
              onChange={(e) => onPatch({ tripExpense: e.target.value })}
              className="min-h-[44px] w-1/2 rounded-[6px] border border-[#d8ddd9] bg-white px-3 font-mono text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
            />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'official') {
    return (
      <div className="grid gap-4 border-t border-[#d8ddd9] pt-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="off-recipient" className="block text-[14px] font-semibold text-[#222222]">
            수신처
          </label>
          <input
            id="off-recipient"
            type="text"
            required
            value={fields.recipient}
            onChange={(e) => onPatch({ recipient: e.target.value })}
            placeholder="예: 광명시장(정원도시과장)"
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="off-via" className="block text-[14px] font-semibold text-[#222222]">
            경유 (선택)
          </label>
          <input
            id="off-via"
            type="text"
            value={fields.via}
            onChange={(e) => onPatch({ via: e.target.value })}
            placeholder="경유 기관/부서 (선택)"
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="off-date" className="block text-[14px] font-semibold text-[#222222]">
            시행 예정일
          </label>
          <input
            id="off-date"
            type="date"
            value={fields.enforcedDate}
            onChange={(e) => onPatch({ enforcedDate: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="off-cat" className="block text-[14px] font-semibold text-[#222222]">
            문서 분류
          </label>
          <select
            id="off-cat"
            value={fields.docCategory}
            onChange={(e) => onPatch({ docCategory: e.target.value })}
            className={inputClassName}
          >
            <option value="대외 공문">대외 공문</option>
            <option value="협조 요청">협조 요청</option>
            <option value="내부 기안">내부 기안</option>
            <option value="결과 보고">결과 보고</option>
          </select>
        </div>
      </div>
    );
  }

  if (type === 'leave_trip') {
    return (
      <div className="grid gap-4 border-t border-[#d8ddd9] pt-6 sm:grid-cols-3">
        <div>
          <label htmlFor="lt-type" className="block text-[14px] font-semibold text-[#222222]">
            신청 구분
          </label>
          <select
            id="lt-type"
            value={fields.leaveType}
            onChange={(e) => onPatch({ leaveType: e.target.value })}
            className={inputClassName}
          >
            <option value="출장">출장</option>
            <option value="연차 휴가">연차 휴가</option>
            <option value="반차">반차</option>
            <option value="공가·병가">공가·병가</option>
          </select>
        </div>
        <div>
          <label htmlFor="lt-start" className="block text-[14px] font-semibold text-[#222222]">
            시작일
          </label>
          <input
            id="lt-start"
            type="date"
            required
            value={fields.leaveStart}
            onChange={(e) => onPatch({ leaveStart: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="lt-end" className="block text-[14px] font-semibold text-[#222222]">
            종료일
          </label>
          <input
            id="lt-end"
            type="date"
            required
            value={fields.leaveEnd}
            onChange={(e) => onPatch({ leaveEnd: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="lt-days" className="block text-[14px] font-semibold text-[#222222]">
            일수
          </label>
          <input
            id="lt-days"
            type="number"
            step="0.5"
            min="0.5"
            value={fields.leaveDays}
            onChange={(e) => onPatch({ leaveDays: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="lt-place" className="block text-[14px] font-semibold text-[#222222]">
            행선지 / 사유
          </label>
          <input
            id="lt-place"
            type="text"
            required
            value={fields.leavePlace}
            onChange={(e) => onPatch({ leavePlace: e.target.value })}
            className={inputClassName}
          />
        </div>
        <div>
          <label htmlFor="lt-contact" className="block text-[14px] font-semibold text-[#222222]">
            비상 연락처
          </label>
          <input
            id="lt-contact"
            type="text"
            value={fields.emergencyContact}
            onChange={(e) => onPatch({ emergencyContact: e.target.value })}
            placeholder="010-0000-0000"
            className={inputClassName}
          />
        </div>
      </div>
    );
  }

  return null;
}
