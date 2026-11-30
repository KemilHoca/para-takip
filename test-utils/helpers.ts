import type { Assets } from '../src/types/assets';
import type { NewTransactionForm } from '../src/types/transactionForm';
import type { Wallet } from '../src/types/wallet';

// Testlerde kullanılan küçük yardımcılar.

export const makeAssets = (overrides: Partial<Assets> = {}): Assets => ({
  cash: 0,
  goldGrams: 0,
  dollar: 0,
  banks: [{ id: 'b1', name: 'Ziraat', amount: 100 }],
  ...overrides,
});

export const makeForm = (
  overrides: Partial<NewTransactionForm> = {}
): NewTransactionForm => ({
  type: 'gider',
  assetType: 'cash',
  selectedBankId: null,
  category: 'Diğer',
  txName: 'Test',
  description: '',
  placeName: '',
  products: [],
  amount: '',
  exchangedTL: '',
  exchangeTarget: 'cash',
  exchangePlace: '',
  investTarget: 'gold',
  investAmount: '',
  investPlace: '',
  transferFrom: 'cash',
  transferTo: null,
  date: new Date(2026, 10, 30, 12, 0),
  time: new Date(2026, 10, 30, 12, 0),
  ...overrides,
});

// Belirli bir gün ve saat için form tarihi
export const at = (day: number, hour = 12, minute = 0) => {
  const date = new Date(2026, 10, day, hour, minute);
  return { date, time: date };
};

export const makeWallet = (
  id: string,
  assets: Assets,
  transactions: Wallet['transactions'] = []
): Wallet => ({
  id,
  name: id,
  profilePic: 'person',
  assets,
  transactions,
});
