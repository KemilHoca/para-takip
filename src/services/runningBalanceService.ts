import type { Assets } from '../types/assets';
import type { Transaction } from '../types/transaction';

import { roundGrams, roundMoney } from '../utils/currency';
import { getTransactionTime } from '../utils/date';

// Her işlem, işlendiği andaki hesap bakiyesini "remainingBalance"
// olarak saklar. Geçmiş tarihli bir işlem eklendiğinde, bir işlem
// silindiğinde ya da başka hesaba taşındığında, o andan SONRAKİ
// işlemlerin kalan bakiyeleri bu farka göre kaydırılır.
//
// Bakiyeyi baştan hesaplamak yerine fark uygulanır; çünkü
// "Bakiyeleri Düzenle" ile yapılan elle düzeltmeler işlem olarak
// kaydedilmez ve baştan hesaplama onları kaybederdi.
//
// Sıralama: önce işlem zamanı; zaman eşitse listede daha önde
// duran (yani daha sonra eklenmiş) işlem daha yeni sayılır.

const accountKey = (tx: Transaction): string =>
  tx.assetType === 'bank'
    ? `bank:${tx.selectedBankId ?? ''}`
    : tx.assetType;

const balanceEffect = (tx: Transaction): number =>
  tx.type === 'gider'
    ? -(Number(tx.amount) || 0)
    : Number(tx.amount) || 0;

const roundFor = (tx: Transaction, value: number): number =>
  tx.assetType === 'gold' ? roundGrams(value) : roundMoney(value);

const isLater = (
  a: Transaction,
  aIndex: number,
  b: Transaction,
  bIndex: number
): boolean => {
  const aTime = getTransactionTime(a);
  const bTime = getTransactionTime(b);

  return aTime > bTime || (aTime === bTime && aIndex < bIndex);
};

const shiftLaterBalances = (
  list: Transaction[],
  ref: Transaction,
  refIndex: number,
  delta: number
): Transaction[] => {
  if (delta === 0) return list;

  const key = accountKey(ref);

  return list.map((tx, index) =>
    index !== refIndex &&
    accountKey(tx) === key &&
    tx.remainingBalance !== undefined &&
    isLater(tx, index, ref, refIndex)
      ? { ...tx, remainingBalance: roundFor(tx, tx.remainingBalance + delta) }
      : tx
  );
};

// Aynı hesapta, verilen işlemden hemen sonra gelen işlem.
const findNextOnAccount = (
  list: Transaction[],
  ref: Transaction,
  refIndex: number
): Transaction | null => {
  const key = accountKey(ref);
  let next: { tx: Transaction; index: number } | null = null;

  list.forEach((tx, index) => {
    if (
      index === refIndex ||
      accountKey(tx) !== key ||
      !isLater(tx, index, ref, refIndex)
    ) {
      return;
    }

    if (!next || isLater(next.tx, next.index, tx, index)) {
      next = { tx, index };
    }
  });

  return next ? (next as { tx: Transaction }).tx : null;
};

// İşlemden sonra gelen bir işlem varsa, kalan bakiye onun
// öncesindeki bakiyedir; yoksa hesabın güncel bakiyesidir.
const remainingFromNext = (
  list: Transaction[],
  tx: Transaction,
  index: number,
  fallback: number | undefined
): number | undefined => {
  const next = findNextOnAccount(list, tx, index);

  if (next && next.remainingBalance !== undefined) {
    return roundFor(tx, next.remainingBalance - balanceEffect(next));
  }

  return fallback;
};

const currentBalance = (
  assets: Assets,
  tx: Transaction
): number | undefined => {
  switch (tx.assetType) {
    case 'cash':
      return assets.cash;
    case 'gold':
      return assets.goldGrams;
    case 'dollar':
      return assets.dollar;
    case 'bank':
      return assets.banks.find(bank => bank.id === tx.selectedBankId)?.amount;
  }
};

// Yeni işlemleri listenin başına ekler ve kalan bakiyeleri düzeltir.
// Yeni işlemlerin kendi "remainingBalance" değeri, oluşturulurken
// hesabın güncel bakiyesi olarak gelmiş olmalıdır.
export const insertTransactions = (
  existing: Transaction[],
  inserted: Transaction[]
): Transaction[] => {
  let list = [...inserted, ...existing];

  inserted.forEach((_, index) => {
    const tx = list[index];

    list = shiftLaterBalances(list, tx, index, balanceEffect(tx));

    const remainingBalance = remainingFromNext(
      list,
      tx,
      index,
      tx.remainingBalance
    );

    list[index] = { ...tx, remainingBalance };
  });

  return list;
};

// Verilen işlemleri listeden çıkarır ve sonraki işlemlerin kalan
// bakiyelerinden bu işlemlerin etkisini geri alır.
export const removeTransactions = (
  transactions: Transaction[],
  idsToRemove: Set<string>
): Transaction[] => {
  let list = transactions;

  transactions.forEach((tx, index) => {
    if (idsToRemove.has(tx.id)) {
      list = shiftLaterBalances(list, tx, index, -balanceEffect(tx));
    }
  });

  return list.filter(tx => !idsToRemove.has(tx.id));
};

// Bir işlem başka hesaba taşındığında: eski hesaptaki sonraki
// işlemlerden etkisi çıkarılır, yeni hesaptakilere eklenir.
// "assets" taşıma sonrasındaki güncel bakiyelerdir.
export const replaceTransaction = (
  transactions: Transaction[],
  updated: Transaction,
  assets: Assets
): Transaction[] => {
  const index = transactions.findIndex(tx => tx.id === updated.id);

  if (index === -1) return transactions;

  const old = transactions[index];

  if (accountKey(old) === accountKey(updated)) {
    // Hesap değişmediyse (yalnızca ad, kategori vb.) bakiyeler aynı kalır.
    const list = [...transactions];
    list[index] = { ...updated, remainingBalance: old.remainingBalance };
    return list;
  }

  let list = [
    ...shiftLaterBalances(transactions, old, index, -balanceEffect(old)),
  ];
  list[index] = updated;

  list = shiftLaterBalances(list, updated, index, balanceEffect(updated));

  list[index] = {
    ...updated,
    remainingBalance: remainingFromNext(
      list,
      updated,
      index,
      currentBalance(assets, updated)
    ),
  };

  return list;
};
