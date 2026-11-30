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
