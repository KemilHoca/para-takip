import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Wallet } from '../types/wallet';
import type {
  AppTheme,
  CustomColors,
} from '../types/ui';

import {
  parseBackupInfo,
  type BackupInfo,
} from './backupReminderService';
import {
  CURRENT_SCHEMA_VERSION,
  migrateWallets,
} from './migrationService';

const STORAGE_KEYS = {
  wallets: 'wallets',
  activeWalletId: 'activeWalletId',
  appTheme: 'appTheme',
  customColors: 'customColors',
  schemaVersion: 'schemaVersion',
  backupInfo: 'backupInfo',
} as const;

export interface StoredAppData {
  wallets: Wallet[];
  activeWalletId: string | null;
  appTheme: AppTheme | null;
  customColors: CustomColors | null;
}

const VALID_THEMES: AppTheme[] = [
  'system',
  'light',
  'dark',
  'custom',
];

export const loadAppData = async (): Promise<StoredAppData> => {
  const savedWallets = await AsyncStorage.getItem(
    STORAGE_KEYS.wallets
  );

  const savedActiveId = await AsyncStorage.getItem(
    STORAGE_KEYS.activeWalletId
  );

  const savedTheme = await AsyncStorage.getItem(
    STORAGE_KEYS.appTheme
  );

  const savedCustomColors = await AsyncStorage.getItem(
    STORAGE_KEYS.customColors
  );

  const savedSchemaVersion = await AsyncStorage.getItem(
    STORAGE_KEYS.schemaVersion
  );

  // Sürüm bilgisi yoksa veri v0.0.9 veya öncesine aittir (sürüm 0).
  const schemaVersion =
    Number(savedSchemaVersion) || 0;

  const appTheme =
    savedTheme &&
    VALID_THEMES.includes(savedTheme as AppTheme)
      ? (savedTheme as AppTheme)
      : null;

  return {
    wallets: migrateWallets(
      savedWallets ? JSON.parse(savedWallets) : [],
      schemaVersion
    ),

    activeWalletId:
      savedActiveId || null,

    appTheme,

    // Tema renkleri bozulmuşsa varsayılana dönmek yeterli;
    // cüzdan verisinin aksine kaybı önemli değildir.
    customColors: parseOptionalJson(savedCustomColors),
  };
};

const parseOptionalJson = (value: string | null) => {
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export const saveAppData = async (
  wallets: Wallet[],
  activeWalletId: string | null,
  appTheme: AppTheme,
  customColors: CustomColors
): Promise<void> => {
  // Tüm anahtarlar tek çağrıda yazılır; böylece cüzdanlar ile
  // şema sürümü birbirinden kopuk kaydedilmez.
  await AsyncStorage.multiSet([
    [STORAGE_KEYS.wallets, JSON.stringify(wallets)],
    [STORAGE_KEYS.activeWalletId, activeWalletId || ''],
    [STORAGE_KEYS.appTheme, appTheme],
    [STORAGE_KEYS.customColors, JSON.stringify(customColors)],
    [STORAGE_KEYS.schemaVersion, String(CURRENT_SCHEMA_VERSION)],
  ]);
};

// Yedek bilgisi (son yedek tarihi, erteleme) cüzdan verisinden ayrı
// tutulur ve yedek dosyasına yazılmaz: başka bir telefona geri
// yüklenen yedek, o telefonun hatırlatmasını etkilememelidir.
export const loadBackupInfo = async (): Promise<BackupInfo> => {
  const saved = await AsyncStorage.getItem(STORAGE_KEYS.backupInfo);
  return parseBackupInfo(parseOptionalJson(saved));
};

export const saveBackupInfo = async (info: BackupInfo): Promise<void> => {
  await AsyncStorage.setItem(
    STORAGE_KEYS.backupInfo,
    JSON.stringify(info)
  );
};
