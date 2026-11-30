import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { StoredAppData } from './storageService';
import type { AppTheme } from '../types/ui';

import {
  CURRENT_SCHEMA_VERSION,
  migrateWallets,
} from './migrationService';

// Yedek dosyasının biçimi. "app" alanı, başka bir uygulamanın
// JSON dosyasının yanlışlıkla geri yüklenmesini engeller.
// "schemaVersion" sayesinde eski sürümde alınmış bir yedek,
// yeni sürümde açılırken migration'lardan geçirilir.
const BACKUP_APP_ID = 'panka';

export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  schemaVersion: number;
  exportedAt: string;

  wallets: StoredAppData['wallets'];
  activeWalletId: string | null;
  appTheme: AppTheme | null;
  customColors: StoredAppData['customColors'];
}

export const buildBackup = (
  data: StoredAppData,
  now: Date = new Date()
): BackupFile => ({
  app: BACKUP_APP_ID,
  schemaVersion: CURRENT_SCHEMA_VERSION,
  exportedAt: now.toISOString(),

  wallets: data.wallets,
  activeWalletId: data.activeWalletId,
  appTheme: data.appTheme,
  customColors: data.customColors,
});

export type ParseBackupResult =
  | { success: true; data: StoredAppData }
  | { success: false; error: string };

const VALID_THEMES: AppTheme[] = ['system', 'light', 'dark', 'custom'];

// Yedek dosyasının metnini doğrular ve uygulamanın kullandığı
// veri yapısına çevirir. Ağ, dosya ya da depolama kullanmaz;
// bu yüzden doğrudan test edilebilir.
export const parseBackup = (text: string): ParseBackupResult => {
  let raw: any;

  try {
    raw = JSON.parse(text);
  } catch {
    return {
      success: false,
      error: 'Dosya okunamadı. Geçerli bir Panka yedeği seçin.',
    };
  }

  if (!raw || raw.app !== BACKUP_APP_ID || !Array.isArray(raw.wallets)) {
    return {
      success: false,
      error: 'Bu dosya bir Panka yedeği değil.',
    };
  }

  const schemaVersion = Number(raw.schemaVersion) || 0;

  if (schemaVersion > CURRENT_SCHEMA_VERSION) {
    return {
      success: false,
      error:
        'Bu yedek uygulamanın daha yeni bir sürümüyle alınmış. ' +
        'Geri yüklemek için önce uygulamayı güncelleyin.',
    };
  }

  const wallets = migrateWallets(raw.wallets, schemaVersion);

  const isWalletValid = wallets.every(
    wallet =>
      wallet &&
      typeof wallet.id === 'string' &&
      typeof wallet.name === 'string'
  );

  if (!isWalletValid) {
    return {
      success: false,
      error: 'Yedek dosyası bozuk: cüzdan bilgileri eksik.',
    };
  }

  const activeWalletId = wallets.some(
    wallet => wallet.id === raw.activeWalletId
  )
    ? raw.activeWalletId
    : wallets[0]?.id ?? null;

  const customColors =
    raw.customColors &&
    typeof raw.customColors.bg === 'string' &&
    typeof raw.customColors.btn === 'string'
      ? { bg: raw.customColors.bg, btn: raw.customColors.btn }
      : null;

  return {
    success: true,
    data: {
      wallets,
      activeWalletId,
      appTheme: VALID_THEMES.includes(raw.appTheme) ? raw.appTheme : null,
      customColors,
    },
  };
};

const backupFileName = (now: Date): string => {
  const pad = (value: number) => String(value).padStart(2, '0');

  return (
    `panka-yedek-${now.getFullYear()}-${pad(now.getMonth() + 1)}-` +
    `${pad(now.getDate())}.json`
  );
};

// Yedeği geçici klasöre yazar ve paylaşma penceresini açar.
// Kullanıcı dosyayı Drive'a, e-postaya ya da telefona kaydedebilir.
export const exportBackup = async (data: StoredAppData): Promise<void> => {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Bu cihazda dosya paylaşımı desteklenmiyor.');
  }

  const now = new Date();
  const file = new File(Paths.cache, backupFileName(now));

  if (file.exists) {
    file.delete();
  }

  file.create();
  file.write(JSON.stringify(buildBackup(data, now), null, 2));

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Panka yedeğini kaydet',
  });
};

export type PickBackupResult =
  | ParseBackupResult
  | { success: false; canceled: true };

// Kullanıcıya bir yedek dosyası seçtirir ve içeriğini çözer.
// Veriyi kendisi değiştirmez; onay ve kaydetme çağırana kalır.
export const pickBackup = async (): Promise<PickBackupResult> => {
  const result = await DocumentPicker.getDocumentAsync({
    // Bazı Android dosya yöneticileri .json dosyalarını
    // "application/octet-stream" olarak bildirir; bu yüzden
    // tür filtrelenmez, içerik parseBackup ile doğrulanır.
    type: '*/*',
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.[0]) {
    return { success: false, canceled: true };
  }

  const text = await new File(result.assets[0].uri).text();

  return parseBackup(text);
};
