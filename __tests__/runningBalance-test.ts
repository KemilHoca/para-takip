import {
  addTransactionFromForm,
  deleteTransaction,
} from '../src/services/transactionService';

import type { Assets } from '../src/types/assets';
import type { Transaction } from '../src/types/transaction';

import { at, makeAssets, makeForm } from '../test-utils/helpers';

jest.mock('../src/utils/id', () => {
  let counter = 0;
  return { generateId: () => `id-${++counter}` };
});

// Sırayla işlem ekleyip son durumu döndürür.
const run = (
  start: Assets,
  steps: Parameters<typeof makeForm>[0][]
) => {
  let assets = start;
  let transactions: Transaction[] = [];

  steps.forEach(step => {
    const result = addTransactionFromForm(makeForm(step), assets, transactions);
    if (!result.success) throw new Error(result.error);
    assets = result.assets;
    transactions = result.transactions;
  });

  return { assets, transactions };
};

const balanceOf = (transactions: Transaction[], txName: string) =>
  transactions.find(tx => tx.txName === txName)?.remainingBalance;

describe('Kalan bakiye', () => {
  test('sırayla girilen işlemlerde her işlem o anki bakiyeyi gösterir', () => {
    const { transactions } = run(makeAssets({ cash: 1000 }), [
      { txName: 'A', amount: '100', ...at(10) },
      { txName: 'B', amount: '200', ...at(11) },
    ]);

    expect(balanceOf(transactions, 'A')).toBe(900);
    expect(balanceOf(transactions, 'B')).toBe(700);
  });

  test('geçmiş tarihli işlem araya doğru yerleşir ve sonrakileri kaydırır', () => {
    const { assets, transactions } = run(makeAssets({ cash: 1000 }), [
      { txName: 'A', amount: '100', ...at(10) },
      { txName: 'C', amount: '300', ...at(20) },
      // Sonradan girilen ama 15'inde yapılmış harcama
      { txName: 'B', amount: '50', ...at(15) },
    ]);

    expect(assets.cash).toBe(550);
    expect(balanceOf(transactions, 'A')).toBe(900);
    expect(balanceOf(transactions, 'B')).toBe(850);
    expect(balanceOf(transactions, 'C')).toBe(550);
  });

  test('aradaki bir işlem silinince sonrakilerin bakiyesi düzelir', () => {
    const { assets, transactions } = run(makeAssets({ cash: 1000 }), [
      { txName: 'A', amount: '100', ...at(10) },
      { txName: 'B', amount: '200', ...at(11) },
      { txName: 'C', amount: '300', ...at(12) },
    ]);

    const txB = transactions.find(tx => tx.txName === 'B')!;
    const result = deleteTransaction(txB, assets, transactions);

    expect(result.assets.cash).toBe(600);
    expect(balanceOf(result.transactions, 'A')).toBe(900);
    expect(balanceOf(result.transactions, 'C')).toBe(600);
  });

  test('başka hesaptaki işlemler etkilenmez', () => {
    const { transactions } = run(makeAssets({ cash: 1000 }), [
      { txName: 'Banka', amount: '20', assetType: 'bank', selectedBankId: 'b1', ...at(20) },
      { txName: 'Nakit', amount: '50', ...at(10) },
    ]);

    expect(balanceOf(transactions, 'Banka')).toBe(80);
    expect(balanceOf(transactions, 'Nakit')).toBe(950);
  });
});
