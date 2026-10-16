import type { Assets } from '../types/assets';
import type { NewTransactionForm } from '../types/transactionForm';

import {
  parseAmount,
  parseAssetAmount,
} from '../utils/currency';

import {
  CART_CATEGORIES,
} from '../constants/categories';

export interface TransactionValidationResult {
  isValid: boolean;
  amount: number;
  error?: string;
}

export const validateNewTransaction = (
  form: NewTransactionForm,
  assets: Assets
): TransactionValidationResult => {
  const isCartCategory =
    CART_CATEGORIES.includes(form.category);

  const isExchangeSale =
    form.type === 'gider' &&
    (
      form.assetType === 'gold' ||
      form.assetType === 'dollar'
    );

  const isInvestmentBuy =
    form.type === 'gider' &&
    form.category === 'Yatırım' &&
    !isExchangeSale;

  const isTransfer =
    form.type === 'aktarim';

  let amount = 0;

  if (isTransfer || isInvestmentBuy) {
    amount = parseAmount(form.amount);
  }

  else if (isExchangeSale) {
    amount = parseAssetAmount(form.amount);
  }

  else if (
    form.type === 'gider' &&
    isCartCategory
  ) {
    amount = form.products.reduce(
      (sum, product) =>
        sum + parseAmount(product.price),
      0
    );
  }

  else {
    amount = parseAmount(form.amount);
  }

  if (amount <= 0) {
    return {
      isValid: false,
      amount,
      error: 'Lütfen geçerli bir tutar girin.',
    };
  }

  // Normal gider
  if (
    form.type === 'gider' &&
    !isTransfer &&
    !isInvestmentBuy &&
    !isExchangeSale
  ) {
    if (
      form.assetType === 'cash' &&
      assets.cash < amount
    ) {
      return {
        isValid: false,
        amount,
        error: 'Yetersiz nakit bakiyesi!',
      };
    }

    if (
      form.assetType === 'gold' &&
      assets.goldGrams < amount
    ) {
      return {
        isValid: false,
        amount,
        error: 'Yetersiz altın bakiyesi!',
      };
    }

    if (
      form.assetType === 'dollar' &&
      assets.dollar < amount
    ) {
      return {
        isValid: false,
        amount,
        error: 'Yetersiz dolar bakiyesi!',
      };
    }

    if (form.assetType === 'bank') {
      if (!form.selectedBankId) {
        return {
          isValid: false,
          amount,
          error: 'Lütfen banka hesabı seçin.',
        };
      }

      const bank = assets.banks.find(
        item => item.id === form.selectedBankId
      );

      if (!bank) {
        return {
          isValid: false,
          amount,
          error: 'Banka hesabı bulunamadı.',
        };
      }

      if (bank.amount < amount) {
        return {
          isValid: false,
          amount,
          error: `${bank.name} hesabında yeterli bakiye yok.`,
        };
      }
    }
  }

  // Hesaplar arası aktarım
  if (isTransfer) {
    if (
      !form.transferTo ||
      form.transferFrom === form.transferTo
    ) {
      return {
        isValid: false,
        amount,
        error: 'Geçerli bir hedef hesap seçin.',
      };
    }

    if (form.transferFrom === 'cash') {
      if (assets.cash < amount) {
        return {
          isValid: false,
          amount,
          error: 'Yeterli nakit yok.',
        };
      }
    } else {
      const sourceBank = assets.banks.find(
        bank => bank.id === form.transferFrom
      );

      if (!sourceBank) {
        return {
          isValid: false,
          amount,
          error: 'Kaynak banka hesabı bulunamadı.',
        };
      }

      if (sourceBank.amount < amount) {
        return {
          isValid: false,
          amount,
          error: `${sourceBank.name} hesabında yeterli bakiye yok.`,
        };
      }
    }
  }

  // Yatırım alış
  if (isInvestmentBuy) {
    const receivedAmount =
      parseAssetAmount(form.investAmount);

    if (receivedAmount <= 0) {
      return {
        isValid: false,
        amount,
        error: 'Alınan yatırım miktarını girin.',
      };
    }

    if (form.assetType === 'cash') {
      if (assets.cash < amount) {
        return {
          isValid: false,
          amount,
          error: 'Yatırım için yeterli nakit yok.',
        };
      }
    }

    else if (form.assetType === 'bank') {
      if (!form.selectedBankId) {
        return {
          isValid: false,
          amount,
          error: 'Lütfen banka hesabı seçin.',
        };
      }

      const bank = assets.banks.find(
        item => item.id === form.selectedBankId
      );

      if (!bank) {
        return {
          isValid: false,
          amount,
          error: 'Banka hesabı bulunamadı.',
        };
      }

      if (bank.amount < amount) {
        return {
          isValid: false,
          amount,
          error: `${bank.name} hesabında yatırım için yeterli bakiye yok.`,
        };
      }
    }
  }

  // Bozdurma
  if (isExchangeSale) {
    if (
      form.assetType === 'gold' &&
      assets.goldGrams < amount
    ) {
      return {
        isValid: false,
        amount,
        error: 'Yeterli altın yok.',
      };
    }

    if (
      form.assetType === 'dollar' &&
      assets.dollar < amount
    ) {
      return {
        isValid: false,
        amount,
        error: 'Yeterli dolar yok.',
      };
    }

    if (parseAmount(form.exchangedTL) <= 0) {
      return {
        isValid: false,
        amount,
        error: 'Alınan TL tutarını girin.',
      };
    }
  }

  if (
    !isTransfer &&
    !isExchangeSale &&
    !isInvestmentBuy &&
    !isCartCategory &&
    !form.txName.trim()
  ) {
    return {
      isValid: false,
      amount,
      error: 'Lütfen bir işlem adı girin.',
    };
  }

  return {
    isValid: true,
    amount,
  };
};