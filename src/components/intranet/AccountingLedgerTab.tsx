'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  deleteFinanceTxAction,
  syncApprovedExpensesToLedgerAction,
  upsertFinanceTxAction,
  type AccountingResult,
} from '@/app/intranet/admin/accounting/actions';
import { BUDGET_CATEGORIES, formatKRW } from '@/lib/types';
import {
  downloadUtf8Csv,
  DRIVE_ARCHIVE_LINKS,
  FUND_SOURCE_LABEL,
  type FinanceTransactionRow,
  type FinanceTxType,
  type FundSource,
} from '@/lib/npo-erp';

const INPUT_CLS =
  'min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

const FUND_SOURCES: FundSource[] = [
  'dues',
  'donation_general',
  'donation_designated',
  'subsidy',
  'business',
  'other',
];

export function AccountingLedgerTab({
  selectedYear,
  transactions,
  unsyncedExpenseCount,
  carryoverAmount,
  budgetCategoryOptions,
  isPending,
  runAction,
}: {
  selectedYear: number;
  transactions: FinanceTransactionRow[];
  unsyncedExpenseCount: number;
  carryoverAmount: number;
  budgetCategoryOptions: string[];
  isPending: boolean;
  runAction: (fn: () => Promise<AccountingResult>, onSuccess?: () => void) => void;
}) {
  const [typeFilter, setTypeFilter] = useState<'all' | FinanceTxType>('all');
  const [fundFilter, setFundFilter] = useState<'all' | FundSource>('all');
  const [keyword, setKeyword] = useState('');
  const [formKey, setFormKey] = useState(0);

  const categoryChoices = useMemo(() => {
    const set = new Set<string>([...BUDGET_CATEGORIES, ...budgetCategoryOptions]);
    return Array.from(set);
  }, [budgetCategoryOptions]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    const byFund = new Map<FundSource, { income: number; expense: number }>();
    const byCategory = new Map<string, number>();

    for (const f of FUND_SOURCES) byFund.set(f, { income: 0, expense: 0 });

    for (const tx of transactions) {
      const amt = Number(tx.amount) || 0;
      const fundEntry = byFund.get(tx.fund_source) ?? { income: 0, expense: 0 };
      if (tx.tx_type === 'income') {
        income += amt;
        incomeCount += 1;
        fundEntry.income += amt;
      } else {
        expense += amt;
        expenseCount += 1;
        fundEntry.expense += amt;
        const cat = tx.budget_category || '미분류';
        byCategory.set(cat, (byCategory.get(cat) ?? 0) + amt);
      }
      byFund.set(tx.fund_source, fundEntry);
    }

    return {
      income,
      expense,
      incomeCount,
      expenseCount,
      balance: carryoverAmount + income - expense,
      fundRows: FUND_SOURCES.map((fund) => ({
        fund,
        income: byFund.get(fund)!.income,
        expense: byFund.get(fund)!.expense,
        net: byFund.get(fund)!.income - byFund.get(fund)!.expense,
      })),
      categoryRows: Array.from(byCategory.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [transactions, carryoverAmount]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.tx_type !== typeFilter) return false;
      if (fundFilter !== 'all' && tx.fund_source !== fundFilter) return false;
      if (!q) return true;
      return (
        tx.description.toLowerCase().includes(q) ||
        tx.counterparty.toLowerCase().includes(q) ||
        tx.budget_category.toLowerCase().includes(q) ||
        tx.note.toLowerCase().includes(q)
      );
    });
  }, [transactions, typeFilter, fundFilter, keyword]);

  function handleLedgerCsv() {
    downloadUtf8Csv(
      `한국도시숲진흥협회_${selectedYear}년_현금출납부.csv`,
      ['거래일', '구분', '재원', '사업항목', '거래처·납부자', '적요', '수입액', '지출액', '증빙링크', '비고'],
      filtered.map((tx) => [
        tx.tx_date,
        tx.tx_type === 'income' ? '수입' : '지출',
        FUND_SOURCE_LABEL[tx.fund_source],
        tx.budget_category,
        tx.counterparty,
        tx.description,
        tx.tx_type === 'income' ? tx.amount : 0,
        tx.tx_type === 'expense' ? tx.amount : 0,
        tx.drive_url,
        tx.note,
      ])
    );
  }

  function handleSettlementCsv() {
    const rows: (string | number)[][] = [
      ['총괄', '전기이월금', carryoverAmount, 0, carryoverAmount],
      ['총괄', '당기수입합계', totals.income, 0, carryoverAmount + totals.income],
      ['총괄', '당기지출합계', 0, totals.expense, totals.balance],
      ['총괄', '차기이월잔액', 0, 0, totals.balance],
      ...totals.fundRows.map((r) => ['재원별', FUND_SOURCE_LABEL[r.fund], r.income, r.expense, r.net]),
      ...totals.categoryRows.map(([cat, amt]) => ['사업별지출', cat, 0, amt, -amt]),
    ];
    downloadUtf8Csv(
      `한국도시숲진흥협회_${selectedYear}년_수지결산서.csv`,
      ['분류', '항목', '수입(원)', '지출(원)', '잔액·차액(원)'],
      rows
    );
  }

  const defaultTxDate =
    selectedYear === new Date().getFullYear()
      ? new Date().toISOString().slice(0, 10)
      : `${selectedYear}-01-01`;

  return (
    <div className="space-y-6">
      {/* KPI 요약 4종 */}
      <section className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">전기이월금</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#222222] tabular-nums">
            {formatKRW(carryoverAmount)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#1b4d35]/30 bg-white p-5">
          <p className="text-[14px] font-semibold text-[#1b4d35]">
            당기 총 수입 ({totals.incomeCount}건)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1b4d35] tabular-nums">
            {formatKRW(totals.income)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">
            당기 총 지출 ({totals.expenseCount}건)
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#222222] tabular-nums">
            {formatKRW(totals.expense)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">차기이월 (현재 잔액)</p>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              totals.balance < 0 ? 'text-[#9e2a2b]' : 'text-[#222222]'
            }`}
          >
            {formatKRW(totals.balance)}
          </p>
        </div>
      </section>

      {/* 도구 바 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => runAction(() => syncApprovedExpensesToLedgerAction(selectedYear))}
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
          >
            승인 지출결의서 일괄 이관 ({unsyncedExpenseCount}건)
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleLedgerCsv}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0] disabled:opacity-40"
          >
            현금출납부 CSV ↓
          </button>
          <button
            type="button"
            onClick={handleSettlementCsv}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
          >
            수지결산서 CSV ↓
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
          >
            수지결산서 A4 인쇄
          </button>
        </div>

        <a
          href={DRIVE_ARCHIVE_LINKS.accounting}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
        >
          Drive 회계증빙 폴더 ↗
        </a>
      </div>

      {/* 수입·지출 전표 등록 폼 */}
      <section className="no-print rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#222222]">수입·지출 전표 등록</h2>
        <p className="mt-1 text-[14px] text-[#555e59]">
          회비·후원금·보조금 입금 내역과 전자결재 외 수기 지출 내역을 단식부기 출납부에 기록합니다.
        </p>

        <form
          key={formKey}
          action={(fd) =>
            runAction(
              () => upsertFinanceTxAction(fd),
              () => setFormKey((k) => k + 1)
            )
          }
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="tx-type" className="block text-[14px] font-semibold text-[#222222]">구분</label>
            <select id="tx-type" name="tx_type" defaultValue="income" className={`mt-1 ${INPUT_CLS}`}>
              <option value="income">수입</option>
              <option value="expense">지출</option>
            </select>
          </div>
          <div>
            <label htmlFor="tx-date" className="block text-[14px] font-semibold text-[#222222]">거래일 *</label>
            <input id="tx-date" name="tx_date" type="date" required defaultValue={defaultTxDate} className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="tx-fund" className="block text-[14px] font-semibold text-[#222222]">재원 유형</label>
            <select id="tx-fund" name="fund_source" defaultValue="dues" className={`mt-1 ${INPUT_CLS}`}>
              {FUND_SOURCES.map((f) => (
                <option key={f} value={f}>{FUND_SOURCE_LABEL[f]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tx-amt" className="block text-[14px] font-semibold text-[#222222]">금액 (원) *</label>
            <input id="tx-amt" name="amount" type="number" min={1} required placeholder="100000" className={`mt-1 font-mono tabular-nums ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="tx-cat" className="block text-[14px] font-semibold text-[#222222]">사업 카테고리</label>
            <select id="tx-cat" name="budget_category" defaultValue="" className={`mt-1 ${INPUT_CLS}`}>
              <option value="">해당 없음 / 일반</option>
              {categoryChoices.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tx-party" className="block text-[14px] font-semibold text-[#222222]">납부자 / 지급처</label>
            <input id="tx-party" name="counterparty" placeholder="홍길동 / ○○인쇄" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tx-desc" className="block text-[14px] font-semibold text-[#222222]">적요 (내용)</label>
            <input id="tx-desc" name="description" placeholder="예: 2027년 상반기 정회원 연회비" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="tx-drive" className="block text-[14px] font-semibold text-[#222222]">Drive 증빙 링크 (영수증·통장사본)</label>
            <input id="tx-drive" name="drive_url" type="url" placeholder="https://drive.google.com/..." className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="tx-note" className="block text-[14px] font-semibold text-[#222222]">비고</label>
            <input id="tx-note" name="note" placeholder="메모" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="flex items-end justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
            >
              전표 등록
            </button>
          </div>
        </form>
      </section>

      {/* 재원별 / 사업별 결산 요약 (2단) */}
      <section className="no-print grid gap-6 lg:grid-cols-2">
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <h2 className="text-[17px] font-bold text-[#222222]">재원별 수입·지출 요약</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse border-t-2 border-[#222222] text-left text-[14px]">
              <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">재원</th>
                  <th className="px-3 py-2.5 text-right font-semibold">수입</th>
                  <th className="px-3 py-2.5 text-right font-semibold">지출</th>
                  <th className="px-3 py-2.5 text-right font-semibold">잔액</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d8ddd9]">
                {totals.fundRows.map((r) => (
                  <tr key={r.fund}>
                    <td className="px-3 py-2.5 font-medium text-[#222222]">{FUND_SOURCE_LABEL[r.fund]}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-[#1b4d35] tabular-nums">
                      {formatKRW(r.income)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-[#222222] tabular-nums">
                      {formatKRW(r.expense)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-2.5 text-right font-mono font-semibold tabular-nums ${
                        r.net < 0 ? 'text-[#9e2a2b]' : 'text-[#222222]'
                      }`}
                    >
                      {formatKRW(r.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <h2 className="text-[17px] font-bold text-[#222222]">사업별 지출 요약</h2>
          {totals.categoryRows.length === 0 ? (
            <p className="mt-3 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-4 text-[14px] text-[#555e59]">
              기록된 지출 내역이 없습니다.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse border-t-2 border-[#222222] text-left text-[14px]">
                <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">사업 카테고리</th>
                    <th className="px-3 py-2.5 text-right font-semibold">지출 합계</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8ddd9]">
                  {totals.categoryRows.map(([cat, amt]) => (
                    <tr key={cat}>
                      <td className="px-3 py-2.5 text-[#222222]">{cat}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono font-semibold text-[#222222] tabular-nums">
                        {formatKRW(amt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* 출납부 상세 내역 */}
      <section className="no-print space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', '전체'],
                ['income', '수입'],
                ['expense', '지출'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTypeFilter(k)}
                className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[14px] font-semibold ${
                  typeFilter === k
                    ? 'bg-[#1b4d35] text-white'
                    : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
                }`}
              >
                {label}
              </button>
            ))}

            <select
              value={fundFilter}
              onChange={(e) => setFundFilter(e.target.value as 'all' | FundSource)}
              aria-label="재원 필터"
              className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] text-[#222222]"
            >
              <option value="all">전체 재원</option>
              {FUND_SOURCES.map((f) => (
                <option key={f} value={f}>{FUND_SOURCE_LABEL[f]}</option>
              ))}
            </select>
          </div>

          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="적요·거래처·사업항목 검색"
            aria-label="출납부 검색"
            className="min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:w-72"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
            {selectedYear}년도 조건에 해당하는 출납 내역이 없습니다.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-[4px] border border-[#d8ddd9] bg-white">
            <table className="w-full min-w-[820px] border-collapse border-t-2 border-[#222222] text-left text-[14px]">
              <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
                <tr>
                  <th className="px-3 py-3 font-semibold">거래일</th>
                  <th className="px-3 py-3 font-semibold">구분 / 재원</th>
                  <th className="px-3 py-3 font-semibold">적요 / 사업항목</th>
                  <th className="px-3 py-3 font-semibold">납부자·지급처</th>
                  <th className="px-3 py-3 text-right font-semibold">금액</th>
                  <th className="px-3 py-3 font-semibold">증빙·관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d8ddd9]">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#f6f7f6]">
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-[#555e59] tabular-nums">
                      {tx.tx_date}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-block rounded-[4px] border px-2 py-0.5 text-[12px] font-semibold ${
                          tx.tx_type === 'income'
                            ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
                            : 'border-[#d8ddd9] bg-[#f6f7f6] text-[#222222]'
                        }`}
                      >
                        {tx.tx_type === 'income' ? '수입' : '지출'}
                      </span>
                      <div className="mt-1 text-[13px] text-[#555e59]">
                        {FUND_SOURCE_LABEL[tx.fund_source]}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-[#222222]">
                        {tx.doc_id ? (
                          <Link
                            href={`/intranet/docs/${tx.doc_id}`}
                            className="underline-offset-4 hover:text-[#1b4d35] hover:underline"
                          >
                            {tx.description || '결재 연동 지출'}
                          </Link>
                        ) : (
                          tx.description || '-'
                        )}
                      </div>
                      {tx.budget_category && (
                        <div className="text-[13px] text-[#555e59]">{tx.budget_category}</div>
                      )}
                    </td>
                    <td className="px-3 py-3 text-[#222222]">{tx.counterparty || '-'}</td>
                    <td
                      className={`whitespace-nowrap px-3 py-3 text-right font-mono font-semibold tabular-nums ${
                        tx.tx_type === 'income' ? 'text-[#1b4d35]' : 'text-[#222222]'
                      }`}
                    >
                      {tx.tx_type === 'income' ? '+' : '-'}
                      {formatKRW(tx.amount)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {tx.drive_url && (
                          <a
                            href={tx.drive_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-2.5 text-[13px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
                          >
                            Drive ↗
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => {
                            if (!window.confirm('이 출납 전표를 삭제하시겠습니까?')) return;
                            runAction(() => deleteFinanceTxAction(tx.id));
                          }}
                          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-2.5 text-[13px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
                        >
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 인쇄 전용 A4 수지결산서 */}
      <section className="hidden print:block print:text-[#111111]">
        <h1 className="text-center text-[20px] font-bold">
          사단법인 한국도시숲진흥협회 {selectedYear}년도 수입·지출 결산서
        </h1>
        <p className="mt-2 text-right text-[12px]">
          작성일: {new Date().toISOString().slice(0, 10)} (단위: 원)
        </p>

        <h2 className="mt-4 text-[14px] font-bold">1. 결산 총괄표</h2>
        <table className="mt-2 w-full border-collapse border border-[#222222] text-[12px]">
          <thead>
            <tr className="bg-[#f2f2f2]">
              <th className="border border-[#222222] px-2 py-1.5">전기이월금</th>
              <th className="border border-[#222222] px-2 py-1.5">당기 총 수입</th>
              <th className="border border-[#222222] px-2 py-1.5">당기 총 지출</th>
              <th className="border border-[#222222] px-2 py-1.5">차기이월잔액</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-[#222222] px-2 py-2 text-right font-mono">{formatKRW(carryoverAmount)}</td>
              <td className="border border-[#222222] px-2 py-2 text-right font-mono">{formatKRW(totals.income)}</td>
              <td className="border border-[#222222] px-2 py-2 text-right font-mono">{formatKRW(totals.expense)}</td>
              <td className="border border-[#222222] px-2 py-2 text-right font-mono font-bold">{formatKRW(totals.balance)}</td>
            </tr>
          </tbody>
        </table>

        <h2 className="mt-5 text-[14px] font-bold">2. 재원별 수입·지출 명세</h2>
        <table className="mt-2 w-full border-collapse border border-[#222222] text-[12px]">
          <thead>
            <tr className="bg-[#f2f2f2]">
              <th className="border border-[#222222] px-2 py-1.5">재원 구분</th>
              <th className="border border-[#222222] px-2 py-1.5">수입</th>
              <th className="border border-[#222222] px-2 py-1.5">지출</th>
              <th className="border border-[#222222] px-2 py-1.5">잔액</th>
            </tr>
          </thead>
          <tbody>
            {totals.fundRows.map((r) => (
              <tr key={r.fund}>
                <td className="border border-[#222222] px-2 py-1.5">{FUND_SOURCE_LABEL[r.fund]}</td>
                <td className="border border-[#222222] px-2 py-1.5 text-right font-mono">{formatKRW(r.income)}</td>
                <td className="border border-[#222222] px-2 py-1.5 text-right font-mono">{formatKRW(r.expense)}</td>
                <td className="border border-[#222222] px-2 py-1.5 text-right font-mono">{formatKRW(r.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="mt-5 text-[14px] font-bold">3. 사업별 지출 명세</h2>
        <table className="mt-2 w-full border-collapse border border-[#222222] text-[12px]">
          <thead>
            <tr className="bg-[#f2f2f2]">
              <th className="border border-[#222222] px-2 py-1.5">사업 카테고리</th>
              <th className="border border-[#222222] px-2 py-1.5">지출 합계</th>
            </tr>
          </thead>
          <tbody>
            {totals.categoryRows.length === 0 ? (
              <tr>
                <td colSpan={2} className="border border-[#222222] px-2 py-2 text-center">지출 내역 없음</td>
              </tr>
            ) : (
              totals.categoryRows.map(([cat, amt]) => (
                <tr key={cat}>
                  <td className="border border-[#222222] px-2 py-1.5">{cat}</td>
                  <td className="border border-[#222222] px-2 py-1.5 text-right font-mono">{formatKRW(amt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
