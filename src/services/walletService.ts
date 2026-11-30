import type { Wallet } from '../types/wallet';
import type { WalletSetupForm } from '../types/walletForm';

import {
  parseAmount,
  parseAssetAmount,
  toInputAmount,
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

// "Bakiyeleri Düzenle" ekranı için cüzdanı form verisine çevirir.
export const walletToSetupForm = (
  wallet: Wallet
): WalletSetupForm => ({
  name: wallet.name,

  cash: toInputAmount(wallet.assets.cash),
  goldGrams: toInputAmount(wallet.assets.goldGrams),
  dollar: toInputAmount(wallet.assets.dollar),

  banks: wallet.assets.banks.map(bank => ({
    ...bank,
    amount: toInputAmount(bank.amount),
  })),

  profilePic: wallet.profilePic || 'person',
});

export const createWallet = (
  setupData: WalletSetupForm
): Wallet => ({
  id: generateId(),
  name: setupData.name.trim(),
  profilePic: setupData.profilePic || 'person',
  assets: createAssetsFromSetup(setupData),
  transactions: [],
});

// Kurulum ya da "Bakiyeleri Düzenle" ekranında girilen bakiyeler
// eksi olamaz. Sorun varsa kullanıcıya gösterilecek mesajı döndürür.
export const findNegativeAssetInputs = (
  assets: Wallet['assets']
): string | null => {
  const negatives: string[] = [];

  if (assets.cash < 0) negatives.push('Nakit');
  if (assets.goldGrams < 0) negatives.push('Altın');
  if (assets.dollar < 0) negatives.push('Dolar');

  assets.banks.forEach(bank => {
    if (bank.amount < 0) negatives.push(bank.name);
  });

  return negatives.length > 0
    ? `${negatives.join(', ')} bakiyesi eksi olamaz. Lütfen 0 ya da daha büyük bir tutar girin.`
    : null;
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
