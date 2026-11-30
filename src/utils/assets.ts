import type { Assets } from '../types/assets';

import { roundGrams, roundMoney } from './currency';

// Bakiyeleri yerinde (in-place) yuvarlar.
// Servisler varlıkları değiştirdikten hemen sonra, işlemlerin
// "kalan bakiye" değerini okumadan önce bu fonksiyonu çağırır.
export const normalizeAssets = (assets: Assets): Assets => {
  assets.cash = roundMoney(assets.cash);
  assets.dollar = roundMoney(assets.dollar);
  assets.goldGrams = roundGrams(assets.goldGrams);

  assets.banks.forEach(bank => {
    bank.amount = roundMoney(bank.amount);
  });

  return assets;
};

export const cloneAssets = (assets: Assets): Assets =>
  JSON.parse(JSON.stringify(assets));

// Bir değişiklik sonrasında eksiye düşen hesapların adlarını
// döndürür. Yalnızca bu değişiklikle azalan hesaplar sayılır;
// böylece eski sürümlerden kalma eksi bir bakiye, o hesabı
// etkilemeyen işlemleri engellemez.
export const findNegativeBalances = (
  before: Assets,
  after: Assets
): string[] => {
  const problems: string[] = [];

  const check = (
    label: string,
    oldValue: number,
    newValue: number
  ) => {
    if (newValue < 0 && newValue < oldValue) {
      problems.push(label);
    }
  };

  check('Nakit', before.cash, after.cash);
  check('Altın', before.goldGrams, after.goldGrams);
  check('Dolar', before.dollar, after.dollar);

  after.banks.forEach(bank => {
    const oldBank = before.banks.find(
      item => item.id === bank.id
    );

    check(
      bank.name || 'İsimsiz hesap',
      oldBank?.amount ?? 0,
      bank.amount
    );
  });

  return problems;
};

export const negativeBalanceMessage = (
  accounts: string[],
  walletName?: string
): string => {
  const where = walletName
    ? `"${walletName}" cüzdanındaki `
    : '';

  return `Bu işlem ${where}${accounts.join(', ')} bakiyesini eksiye düşürür.`;
};
