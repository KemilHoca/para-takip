import type { Wallet } from '../types/wallet';
import type { WalletSetupForm } from '../types/walletForm';

import {
  parseAmount,
  parseAssetAmount,
} from '../utils/currency';
import { generateId } from '../utils/id';

export const updateWalletById = (
  wallets: Wallet[],
  walletId: string,
  updates: Partial<Wallet>
): Wallet[] => {
  return wallets.map(wallet =>
    wallet.id === walletId
      ? { ...wallet, ...updates }
      : wallet
  );
};

export const createWallet = (
  setupData: WalletSetupForm
): Wallet => {
  const validBanks = setupData.banks.filter(
    bank => bank.name.trim() !== ''
  );

  const assets = {
    cash: parseAmount(setupData.cash),
    goldGrams: parseAssetAmount(setupData.goldGrams),
    dollar: parseAssetAmount(setupData.dollar),

    banks: validBanks.map(bank => ({
      id: bank.id || generateId(),
      name: bank.name,
      amount: parseAmount(bank.amount),
    })),
  };

  return {
    id: generateId(),
    name: setupData.name,
    profilePic: 'person',
    assets,
    transactions: [],
  };
};

export const createAssetsFromSetup = (
  setupData: WalletSetupForm
): Wallet['assets'] => {
  const validBanks = setupData.banks.filter(
    bank => bank.name.trim() !== ''
  );

  return {
    cash: parseAmount(setupData.cash),
    goldGrams: parseAssetAmount(setupData.goldGrams),
    dollar: parseAssetAmount(setupData.dollar),

    banks: validBanks.map(bank => ({
      id: bank.id || generateId(),
      name: bank.name,
      amount: parseAmount(bank.amount),
    })),
  };
};

export interface DeleteWalletResult {
  wallets: Wallet[];
  nextActiveWalletId: string | null;
}

export const deleteWalletById = (
  wallets: Wallet[],
  walletId: string
): DeleteWalletResult => {
  const updatedWallets = wallets.filter(
    wallet => wallet.id !== walletId
  );

  return {
    wallets: updatedWallets,
    nextActiveWalletId:
      updatedWallets.length > 0
        ? updatedWallets[0].id
        : null,
  };
};
// Varlık düzenlemesinde kaldırılan (veya adı boşaltılan) banka
// hesaplarından, hâlâ işlemlerde kullanılanların adlarını döndürür.
// Bu hesaplar silinirse o işlemler silindiğinde bakiye geri
// alınamaz; bu yüzden silmeye izin verilmez.
export const findRemovedBanksInUse = (
  oldAssets: Wallet['assets'],
  newAssets: Wallet['assets'],
  transactions: Wallet['transactions']
): string[] => {
  const keptBankIds = new Set(
    newAssets.banks.map(bank => bank.id)
  );

  return oldAssets.banks
    .filter(
      bank =>
        !keptBankIds.has(bank.id) &&
        transactions.some(
          transaction =>
            transaction.selectedBankId === bank.id
        )
    )
    .map(bank => bank.name || 'İsimsiz hesap');
};
