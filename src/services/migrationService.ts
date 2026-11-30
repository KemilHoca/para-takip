import type { Wallet } from '../types/wallet';

import { normalizeAssets } from '../utils/assets';
import { parseLegacyDateTime } from '../utils/date';

// Kayıtlı verinin yapısı her değiştiğinde bu sayı bir artırılır
// ve aşağıdaki MIGRATIONS listesine yeni bir adım eklenir.
// Böylece eski sürümden gelen kullanıcıların verisi bozulmadan
// yeni yapıya taşınır.
export const CURRENT_SCHEMA_VERSION = 2;

type Migration = (wallets: any[]) => any[];

// Anahtar: hedef sürüm. Örn. MIGRATIONS[2], 1 → 2 geçişidir.
const MIGRATIONS: Record<number, Migration> = {
  // 0 → 1: Sürüm bilgisi olmayan (v0.0.9 ve öncesi) veriler.
  // Eksik alanları varsayılanlarla doldurur ve bakiyelerdeki
  // kayan nokta hatalarını yuvarlayarak temizler.
  1: wallets =>
    wallets.map(wallet => {
      const assets = wallet?.assets ?? {};

      return {
        ...wallet,
        profilePic: wallet?.profilePic ?? 'person',
        transactions: Array.isArray(wallet?.transactions)
          ? wallet.transactions
          : [],
        assets: normalizeAssets({
          cash: Number(assets.cash) || 0,
          goldGrams: Number(assets.goldGrams) || 0,
          dollar: Number(assets.dollar) || 0,
          banks: Array.isArray(assets.banks)
            ? assets.banks.map((bank: any) => ({
                ...bank,
                amount: Number(bank?.amount) || 0,
              }))
            : [],
        }),
      };
    }),

  // 1 → 2: İşlemlere ISO biçiminde "timestamp" alanı eklenir.
  // Eski "gg.aa.yyyy" / "ss:dd" metinleri görüntüleme için kalır.
  2: wallets =>
    wallets.map(wallet => ({
      ...wallet,
      transactions: wallet.transactions.map((tx: any) => {
        if (tx.timestamp) return tx;

        const time = parseLegacyDateTime(tx.date, tx.time);

        return time > 0
          ? { ...tx, timestamp: new Date(time).toISOString() }
          : tx;
      }),
    })),
};

export const migrateWallets = (
  wallets: unknown,
  fromVersion: number
): Wallet[] => {
  let migrated: any[] = Array.isArray(wallets) ? wallets : [];

  for (
    let version = fromVersion + 1;
    version <= CURRENT_SCHEMA_VERSION;
    version++
  ) {
    const migration = MIGRATIONS[version];

    if (migration) {
      migrated = migration(migrated);
    }
  }

  return migrated as Wallet[];
};
