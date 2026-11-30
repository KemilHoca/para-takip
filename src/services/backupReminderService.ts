import type { Wallet } from '../types/wallet';
import { getTransactionTime } from '../utils/date';

// Son yedekten bu kadar gün geçince hatırlatma gösterilir.
export const BACKUP_REMINDER_DAYS = 30;

// "Sonra" denirse hatırlatma bu kadar gün ertelenir.
export const BACKUP_SNOOZE_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface BackupInfo {
  // Son yedeğin alındığı an (ISO). Hiç alınmadıysa null.
  lastBackupAt: string | null;

  // "Sonra" denince hatırlatmanın susacağı son an (ISO).
  snoozedUntil: string | null;
}

export const EMPTY_BACKUP_INFO: BackupInfo = {
  lastBackupAt: null,
  snoozedUntil: null,
};

export type BackupReminder =
  | { show: false }
  | {
      show: true;
      // Son yedekten bu yana geçen gün; hiç yedek yoksa null.
      daysSinceBackup: number | null;
    };

const toTime = (value: string | null): number | null => {
  if (!value) return null;

  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
};

// Bütün cüzdanlardaki en eski işlemin zamanı; hiç işlem yoksa null.
const oldestTransactionTime = (wallets: Wallet[]): number | null => {
  let oldest: number | null = null;

  for (const wallet of wallets) {
    for (const tx of wallet.transactions) {
      const time = getTransactionTime(tx);

      if (time > 0 && (oldest === null || time < oldest)) {
        oldest = time;
      }
    }
  }

  return oldest;
};

// Yedek hatırlatmasının gösterilip gösterilmeyeceğine karar verir.
//
// - Hiç işlem yoksa kaybedilecek bir şey de yoktur, hatırlatılmaz.
// - Hiç yedek alınmadıysa ilk işlemin üzerinden geçen süreye bakılır;
//   böylece uygulamayı yeni kuran kullanıcı hemen uyarılmaz.
// - Ertelenmişse süre dolana kadar gösterilmez.
export const getBackupReminder = (
  info: BackupInfo,
  wallets: Wallet[],
  now: Date
): BackupReminder => {
  const nowTime = now.getTime();

  const snoozedUntil = toTime(info.snoozedUntil);
  if (snoozedUntil !== null && nowTime < snoozedUntil) {
    return { show: false };
  }

  const oldest = oldestTransactionTime(wallets);
  if (oldest === null) return { show: false };

  const lastBackup = toTime(info.lastBackupAt);
  const reference = lastBackup ?? oldest;

  if (nowTime - reference < BACKUP_REMINDER_DAYS * DAY_MS) {
    return { show: false };
  }

  return {
    show: true,
    daysSinceBackup:
      lastBackup === null
        ? null
        : Math.floor((nowTime - lastBackup) / DAY_MS),
  };
};

export const markBackedUp = (now: Date): BackupInfo => ({
  lastBackupAt: now.toISOString(),
  snoozedUntil: null,
});

export const snoozeReminder = (info: BackupInfo, now: Date): BackupInfo => ({
  ...info,
  snoozedUntil: new Date(
    now.getTime() + BACKUP_SNOOZE_DAYS * DAY_MS
  ).toISOString(),
});

// Kayıtlı değeri güvenle okur; bozuksa boş bilgiye döner.
export const parseBackupInfo = (value: unknown): BackupInfo => {
  if (!value || typeof value !== 'object') return EMPTY_BACKUP_INFO;

  const raw = value as Record<string, unknown>;
  const asIso = (field: unknown) =>
    typeof field === 'string' && toTime(field) !== null ? field : null;

  return {
    lastBackupAt: asIso(raw.lastBackupAt),
    snoozedUntil: asIso(raw.snoozedUntil),
  };
};
