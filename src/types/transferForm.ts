export type CrossWalletSourceType =
  | 'cash'
  | 'bank';

export interface CrossWalletTransferForm {
  targetWalletId: string | null;

  fromAsset: CrossWalletSourceType;
  fromBankId: string | null;

  // Hedef cüzdanda paranın gireceği hesap
  toAsset: CrossWalletSourceType;
  toBankId: string | null;

  // Transferin günü; saat olarak kaydedildiği anki saat kullanılır.
  date: Date;

  amount: string;
  description: string;
}