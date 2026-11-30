import {
  addTransactionFromForm,
  deleteTransactionAcrossWallets,
  editTransaction,
} from '../src/services/transactionService';
import { createCrossWalletTransfer } from '../src/services/crossWalletTransferService';

import type { Transaction } from '../src/types/transaction';

import { at, makeAssets, makeForm, makeWallet } from '../test-utils/helpers';

jest.mock('../src/utils/id', () => {
  let counter = 0;
  return { generateId: () => `id-${++counter}` };
});

const add = (
  form: Parameters<typeof makeForm>[0],
  assets = makeAssets(),
  transactions: Transaction[] = []
) => addTransactionFromForm(makeForm(form), assets, transactions);

const addOk = (...args: Parameters<typeof add>) => {
  const result = add(...args);
  if (!result.success) throw new Error(result.error);
  return result;
};

describe('İşlem silme: bakiye eksiye düşmez', () => {
  test('harcanmış bir gelir silinemez', () => {
    const income = addOk({ type: 'gelir', amount: '1000' });
    const expense = addOk({ amount: '800' }, income.assets, income.transactions);

    const incomeTx = expense.transactions.find(tx => tx.type === 'gelir')!;
    const result = deleteTransactionAcrossWallets(
      [makeWallet('W', expense.assets, expense.transactions)],
      incomeTx,
      'W'
    );

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toMatch(/Nakit/);
  });

  test('harcanmamış bir gelir silinebilir ve bakiye geri alınır', () => {
    const income = addOk({ type: 'gelir', amount: '1000' }, makeAssets({ cash: 50 }));

    const result = deleteTransactionAcrossWallets(
      [makeWallet('W', income.assets, income.transactions)],
      income.transactions[0],
      'W'
    );

    expect(result.success).toBe(true);
    if (result.success) expect(result.wallets[0].assets.cash).toBe(50);
  });

  test('gider silmek her zaman serbesttir', () => {
    const expense = addOk({ amount: '100' }, makeAssets({ cash: 100 }));

    const result = deleteTransactionAcrossWallets(
      [makeWallet('W', expense.assets, expense.transactions)],
      expense.transactions[0],
      'W'
    );

    expect(result.success).toBe(true);
    if (result.success) expect(result.wallets[0].assets.cash).toBe(100);
  });

  test('altını bozdurulmuş yatırım alışı silinemez', () => {
    const buy = addOk(
      { category: 'Yatırım', amount: '5000', investAmount: '2' },
      makeAssets({ cash: 5000 })
    );
    const sell = addOk(
      { assetType: 'gold', category: 'Bozdurma', amount: '2', exchangedTL: '5200' },
      buy.assets,
      buy.transactions
    );

    const buyTx = sell.transactions.find(
      tx => tx.category === 'Yatırım' && tx.type === 'gider'
    )!;
    const result = deleteTransactionAcrossWallets(
      [makeWallet('W', sell.assets, sell.transactions)],
      buyTx,
      'W'
    );

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toMatch(/Altın/);
  });

  test('karşı cüzdan harcadıysa cüzdan transferi silinemez', () => {
    const transfer = createCrossWalletTransfer(
      [makeWallet('A', makeAssets({ cash: 500 })), makeWallet('B', makeAssets())],
      'A',
      {
        targetWalletId: 'B',
        fromAsset: 'cash',
        fromBankId: null,
        toAsset: 'cash',
        toBankId: null,
        amount: '300',
        description: '',
        date: new Date(),
      }
    );
    if (!transfer.success) throw new Error(transfer.error);

    const [walletA, walletB] = transfer.wallets;
    const spend = addOk({ amount: '300' }, walletB.assets, walletB.transactions);

    const result = deleteTransactionAcrossWallets(
      [walletA, { ...walletB, assets: spend.assets, transactions: spend.transactions }],
      walletA.transactions[0],
      'A'
    );

    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toMatch(/"B" cüzdanındaki Nakit/);
  });
});

describe('İşlem düzenleme: hesap değiştirme', () => {
  test('gider, bakiyesi yetmeyen hesaba taşınamaz', () => {
    const expense = addOk({ amount: '500' }, makeAssets({ cash: 500 }));

    const result = editTransaction(
      { ...expense.transactions[0], assetType: 'bank', selectedBankId: 'b1' },
      expense.assets,
      expense.transactions
    );

    expect(result.success).toBe(false);
  });

  test('gider, bakiyesi yeten hesaba taşınabilir', () => {
    const expense = addOk({ amount: '50' }, makeAssets({ cash: 500 }));

    const result = editTransaction(
      { ...expense.transactions[0], assetType: 'bank', selectedBankId: 'b1' },
      expense.assets,
      expense.transactions
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.assets.cash).toBe(500);
      expect(result.assets.banks[0].amount).toBe(50);
      expect(result.transactions[0].remainingBalance).toBe(50);
    }
  });

  test('harcanmış gelir başka hesaba taşınamaz', () => {
    const income = addOk({ type: 'gelir', amount: '1000' });
    const expense = addOk({ amount: '900' }, income.assets, income.transactions);
    const incomeTx = expense.transactions.find(tx => tx.type === 'gelir')!;

    const result = editTransaction(
      { ...incomeTx, assetType: 'bank', selectedBankId: 'b1' },
      expense.assets,
      expense.transactions
    );

    expect(result.success).toBe(false);
  });

  test('yalnızca ad değişince bakiye kontrolü engel olmaz', () => {
    const expense = addOk({ amount: '500' }, makeAssets({ cash: 500 }));

    const result = editTransaction(
      { ...expense.transactions[0], txName: 'Yeni ad' },
      expense.assets,
      expense.transactions
    );

    expect(result.success).toBe(true);
  });
});

describe('Altın / dolar giderleri', () => {
  test('"Bozdurma" seçilince altın TL\'ye çevrilir', () => {
    const result = addOk(
      { assetType: 'gold', category: 'Bozdurma', amount: '1,5', exchangedTL: '6000' },
      makeAssets({ goldGrams: 3 })
    );

    expect(result.assets.goldGrams).toBe(1.5);
    expect(result.assets.cash).toBe(6000);
    expect(result.transactions).toHaveLength(2);
  });

  test('başka kategori seçilince altınla doğrudan ödeme yapılır', () => {
    const result = addOk(
      { assetType: 'gold', category: 'Diğer', txName: 'Düğün takısı', amount: '0,25' },
      makeAssets({ goldGrams: 3 })
    );

    expect(result.assets.goldGrams).toBe(2.75);
    expect(result.assets.cash).toBe(0);
    expect(result.transactions).toHaveLength(1);
    expect(result.transactions[0].amount).toBe(0.25);
  });

  test('yetersiz altınla doğrudan ödeme yapılamaz', () => {
    const result = add(
      { assetType: 'gold', category: 'Diğer', amount: '5' },
      makeAssets({ goldGrams: 3 })
    );

    expect(result.success).toBe(false);
  });
});

describe('Cüzdanlar arası transfer', () => {
  test('karşı cüzdanın seçilen banka hesabına ve seçilen güne yazılır', () => {
    const result = createCrossWalletTransfer(
      [
        makeWallet('A', makeAssets({ cash: 500 })),
        makeWallet('B', makeAssets({ banks: [{ id: 'bb', name: 'Garanti', amount: 10 }] })),
      ],
      'A',
      {
        targetWalletId: 'B',
        fromAsset: 'cash',
        fromBankId: null,
        toAsset: 'bank',
        toBankId: 'bb',
        amount: '200',
        description: '',
        date: at(15).date,
      }
    );

    expect(result.success).toBe(true);
    if (!result.success) return;

    const walletB = result.wallets[1];
    expect(walletB.assets.cash).toBe(0);
    expect(walletB.assets.banks[0].amount).toBe(210);
    expect(walletB.transactions[0].selectedBankId).toBe('bb');
    expect(walletB.transactions[0].date).toBe('15.11.2026');
  });
});
