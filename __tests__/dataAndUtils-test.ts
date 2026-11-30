import { buildBackup, parseBackup } from '../src/services/backupService';
import { CURRENT_SCHEMA_VERSION, migrateWallets } from '../src/services/migrationService';
import { findNegativeAssetInputs } from '../src/services/walletService';
import { normalizeSearch } from '../src/hooks/useTransactionFilter';
import { parseAmount, parseAssetAmount } from '../src/utils/currency';

import { makeAssets, makeWallet } from '../test-utils/helpers';

// Yedekleme servisi dosya/paylaşım modüllerini içe aktarır; bu
// testler yalnızca saf fonksiyonları kullandığı için boş taklitler yeter.
jest.mock('expo-file-system', () => ({}));
jest.mock('expo-sharing', () => ({}));
jest.mock('expo-document-picker', () => ({}));

describe('Tutar okuma', () => {
  test.each([
    ['1.250,50', 1250.5],
    ['10,5', 10.5],
    ['10.50', 10.5],
    ['1.250', 1250],
    ['1.250.000', 1250000],
    ['', 0],
    ['abc', 0],
  ])('parseAmount(%p) = %p', (input, expected) => {
    expect(parseAmount(input)).toBe(expected);
  });

  test('altın gramında tek nokta her zaman ondalıktır', () => {
    expect(parseAssetAmount('1.250')).toBe(1.25);
  });
});

describe('Türkçe arama', () => {
  test('İ/I/ı ve diğer Türkçe harfler birbirini bulur', () => {
    expect(normalizeSearch('İSTANBUL')).toBe(normalizeSearch('istanbul'));
    expect(normalizeSearch('Işık')).toBe('isik');
    expect(normalizeSearch('Çiçekçi Şükrü Göğüs')).toBe('cicekci sukru gogus');
  });
});

describe('Kurulumda eksi bakiye', () => {
  test('eksi bakiye reddedilir', () => {
    expect(findNegativeAssetInputs(makeAssets({ cash: -100 }))).toMatch(/Nakit/);
  });

  test('sıfır ve artı bakiyeler kabul edilir', () => {
    expect(findNegativeAssetInputs(makeAssets({ cash: 0 }))).toBeNull();
  });
});

describe('Şema geçişi', () => {
  test('eski işlemlere tarih/saat metninden zaman damgası eklenir', () => {
    const [wallet] = migrateWallets(
      [
        {
          id: 'w',
          name: 'Eski',
          assets: { cash: '100', banks: [] },
          transactions: [{ id: 't', date: '05.03.2025', time: '14:30', amount: 10 }],
        },
      ],
      0
    );

    expect(wallet.assets.cash).toBe(100);
    expect(wallet.profilePic).toBe('person');

    const timestamp = new Date(wallet.transactions[0].timestamp!);
    expect(timestamp.getFullYear()).toBe(2025);
    expect(timestamp.getMonth()).toBe(2);
    expect(timestamp.getDate()).toBe(5);
    expect(timestamp.getHours()).toBe(14);
    expect(timestamp.getMinutes()).toBe(30);
  });
});

describe('Yedek dosyası', () => {
  const data = {
    wallets: [makeWallet('w1', makeAssets({ cash: 42 }))],
    activeWalletId: 'w1',
    appTheme: 'dark' as const,
    customColors: null,
  };

  test('alınan yedek aynen geri okunur', () => {
    const result = parseBackup(JSON.stringify(buildBackup(data)));

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.wallets[0].assets.cash).toBe(42);
      expect(result.data.activeWalletId).toBe('w1');
      expect(result.data.appTheme).toBe('dark');
    }
  });

  test('başka bir JSON dosyası reddedilir', () => {
    expect(parseBackup('{"foo": 1}').success).toBe(false);
    expect(parseBackup('bozuk').success).toBe(false);
  });

  test('daha yeni sürümle alınmış yedek reddedilir', () => {
    const newer = { ...buildBackup(data), schemaVersion: CURRENT_SCHEMA_VERSION + 1 };
    expect(parseBackup(JSON.stringify(newer)).success).toBe(false);
  });

  test('aktif cüzdan yedekte yoksa ilk cüzdan seçilir', () => {
    const backup = { ...buildBackup(data), activeWalletId: 'yok' };
    const result = parseBackup(JSON.stringify(backup));

    expect(result.success && result.data.activeWalletId).toBe('w1');
  });
});
