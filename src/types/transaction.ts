export type TransactionType = 'gelir' | 'gider';

export type AssetType =
  | 'cash'
  | 'bank'
  | 'gold'
  | 'dollar';

export interface TransactionProduct {
  id: string;
  name: string;
  price: string;
}

export interface Transaction {
  id: string;

  groupId?: string;

  type: TransactionType;
  assetType: AssetType;

  selectedBankId?: string | null;

  category: string;
  txName: string;

  description?: string;
  placeName?: string;

  products?: TransactionProduct[];

  amount: number;

  isCart?: boolean;
  isExchange?: boolean;

  exchangedTL?: number;

  // Görüntüleme için "gg.aa.yyyy" ve "ss:dd" metinleri.
  date: string;
  time: string;

  // İşlemin asıl zamanı (ISO 8601). Sıralama ve hesaplamalar
  // bunu kullanır. Şema sürüm 2 öncesi kayıtlarda bulunmayabilir.
  timestamp?: string;

  remainingBalance?: number;
}