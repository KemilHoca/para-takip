import type { Wallet } from '../types/wallet';
import type { Transaction } from '../types/transaction';
import type { CrossWalletTransferForm } from '../types/transferForm';

import { parseAmount } from '../utils/currency';
import {
  combineDateAndTime,
  formatDate,
  formatTime,
} from '../utils/date';
import { insertTransactions } from './runningBalanceService';
import { generateId } from '../utils/id';
import { normalizeAssets } from '../utils/assets';

export type CrossWalletTransferResult =
  | {
      success: true;
      wallets: Wallet[];
    }
  | {
      success: false;
      error: string;
    };

export const createCrossWalletTransfer = (
  wallets: Wallet[],
  activeWalletId: string,
  form: CrossWalletTransferForm
): CrossWalletTransferResult => {
  const amount = parseAmount(form.amount);

  if (amount <= 0) {
    return {
      success: false,
      error: 'Geçerli bir tutar girin.',
    };
  }

  if (!form.targetWalletId) {
    return {
      success: false,
      error: 'Hedef cüzdan seçin.',
    };
  }

  if (form.targetWalletId === activeWalletId) {
    return {
      success: false,
      error: 'Kaynak ve hedef cüzdan aynı olamaz.',
    };
  }

  const sourceWallet = wallets.find(
    wallet => wallet.id === activeWalletId
  );

  if (!sourceWallet) {
    return {
      success: false,
      error: 'Kaynak cüzdan bulunamadı.',
    };
  }

  const targetWallet = wallets.find(
    wallet => wallet.id === form.targetWalletId
  );

  if (!targetWallet) {
    return {
      success: false,
      error: 'Hedef cüzdan bulunamadı.',
    };
  }

  const sourceAssets = JSON.parse(
    JSON.stringify(sourceWallet.assets)
  );

  const targetAssets = JSON.parse(
    JSON.stringify(targetWallet.assets)
  );

  // Kaynak hesaptan parayı düş
  if (form.fromAsset === 'bank') {
    if (!form.fromBankId) {
      return {
        success: false,
        error: 'Kaynak banka hesabı seçilmedi.',
      };
    }

    const sourceBank = sourceAssets.banks.find(
      (bank: {
        id: string;
        name: string;
        amount: number;
      }) => bank.id === form.fromBankId
    );

    if (!sourceBank) {
      return {
        success: false,
        error: 'Kaynak banka hesabı bulunamadı.',
      };
    }

    if (sourceBank.amount < amount) {
      return {
        success: false,
        error: `${sourceBank.name ?? 'Banka'} hesabında yeterli bakiye yok.`,
      };
    }

    sourceBank.amount -= amount;
  } else {
    if (sourceAssets.cash < amount) {
      return {
        success: false,
        error: 'Yeterli nakit yok.',
      };
    }

    sourceAssets.cash -= amount;
  }

  // Hedef cüzdanda seçilen hesaba ekle
  if (form.toAsset === 'bank') {
    const targetBank = targetAssets.banks.find(
      (bank: { id: string }) => bank.id === form.toBankId
    );

    if (!targetBank) {
      return {
        success: false,
        error: 'Hedef cüzdandaki banka hesabı bulunamadı.',
      };
    }

    targetBank.amount += amount;
  } else {
    targetAssets.cash += amount;
  }

  normalizeAssets(sourceAssets);
  normalizeAssets(targetAssets);

  // Seçilen gün, şu anki saatle birleştirilir.
  const now = new Date();
  const day = form.date ?? now;

  const date = formatDate(day);
  const time = formatTime(now);
  const timestamp = combineDateAndTime(day, now);

  const groupId = generateId();

  const sourceTransaction: Transaction = {
    id: generateId(),
    groupId,

    type: 'gider',
    assetType: form.fromAsset,

    selectedBankId:
      form.fromAsset === 'bank'
        ? form.fromBankId
        : null,

    category: 'Cüzdan Transferi',

    txName: `${targetWallet.name} Cüzdanına Aktarım`,
    description: form.description,

    amount,
    date,
    time,
    timestamp,

    remainingBalance:
      form.fromAsset === 'bank'
        ? sourceAssets.banks.find(
            (bank: { id: string }) =>
              bank.id === form.fromBankId
          )?.amount ?? 0
        : sourceAssets.cash,
  };

  const targetTransaction: Transaction = {
    id: generateId(),
    groupId,

    type: 'gelir',
    assetType: form.toAsset,

    selectedBankId:
      form.toAsset === 'bank'
        ? form.toBankId
        : null,

    category: 'Cüzdan Transferi',

    txName: `${sourceWallet.name} Cüzdanından Gelen`,
    description: form.description,

    amount,
    date,
    time,
    timestamp,

    remainingBalance:
      form.toAsset === 'bank'
        ? targetAssets.banks.find(
            (bank: { id: string }) =>
              bank.id === form.toBankId
          )?.amount ?? 0
        : targetAssets.cash,
  };

  const updatedWallets = wallets.map(wallet => {
    if (wallet.id === sourceWallet.id) {
      return {
        ...wallet,
        assets: sourceAssets,
        transactions: insertTransactions(
          wallet.transactions,
          [sourceTransaction]
        ),
      };
    }

    if (wallet.id === targetWallet.id) {
      return {
        ...wallet,
        assets: targetAssets,
        transactions: insertTransactions(
          wallet.transactions,
          [targetTransaction]
        ),
      };
    }

    return wallet;
  });

  return {
    success: true,
    wallets: updatedWallets,
  };
};