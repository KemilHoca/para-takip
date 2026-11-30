import {
  BACKUP_REMINDER_DAYS,
  BACKUP_SNOOZE_DAYS,
  EMPTY_BACKUP_INFO,
  getBackupReminder,
  markBackedUp,
  parseBackupInfo,
  snoozeReminder,
} from '../src/services/backupReminderService';

import type { Transaction } from '../src/types/transaction';

import { makeAssets, makeWallet } from '../test-utils/helpers';

const NOW = new Date('2026-11-30T12:00:00.000Z');

const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);

const walletWithTxAt = (date: Date) =>
  makeWallet('W', makeAssets(), [
    { id: 't1', timestamp: date.toISOString() } as Transaction,
  ]);

describe('Yedek hatırlatması', () => {
  test('hiç işlem yoksa hatırlatılmaz', () => {
    const result = getBackupReminder(EMPTY_BACKUP_INFO, [makeWallet('W', makeAssets())], NOW);
    expect(result.show).toBe(false);
  });

  test('hiç yedek yoksa ilk işlemden 30 gün geçmeden hatırlatılmaz', () => {
    const wallets = [walletWithTxAt(daysAgo(BACKUP_REMINDER_DAYS - 1))];
    expect(getBackupReminder(EMPTY_BACKUP_INFO, wallets, NOW).show).toBe(false);
  });

  test('hiç yedek yoksa ve ilk işlem 30 günden eskiyse hatırlatılır', () => {
    const wallets = [walletWithTxAt(daysAgo(40))];
    expect(getBackupReminder(EMPTY_BACKUP_INFO, wallets, NOW)).toEqual({
      show: true,
      daysSinceBackup: null,
    });
  });

  test('son yedek 30 günden eskiyse geçen gün sayısıyla hatırlatılır', () => {
    const wallets = [walletWithTxAt(daysAgo(100))];
    const info = markBackedUp(daysAgo(34));

    expect(getBackupReminder(info, wallets, NOW)).toEqual({
      show: true,
      daysSinceBackup: 34,
    });
  });

  test('yeni yedek alınınca hatırlatma kalkar', () => {
    const wallets = [walletWithTxAt(daysAgo(100))];
    expect(getBackupReminder(markBackedUp(NOW), wallets, NOW).show).toBe(false);
  });

  test('"Sonra" denince 7 gün susar, sonra yeniden gösterilir', () => {
    const wallets = [walletWithTxAt(daysAgo(100))];
    const snoozed = snoozeReminder(EMPTY_BACKUP_INFO, NOW);

    const later = (days: number) =>
      new Date(NOW.getTime() + days * 24 * 60 * 60 * 1000);

    expect(getBackupReminder(snoozed, wallets, later(BACKUP_SNOOZE_DAYS - 1)).show).toBe(false);
    expect(getBackupReminder(snoozed, wallets, later(BACKUP_SNOOZE_DAYS)).show).toBe(true);
  });

  test('bozuk kayıtlı bilgi boş bilgiye döner', () => {
    expect(parseBackupInfo(null)).toEqual(EMPTY_BACKUP_INFO);
    expect(parseBackupInfo('metin')).toEqual(EMPTY_BACKUP_INFO);
    expect(parseBackupInfo({ lastBackupAt: 'tarih değil', snoozedUntil: 5 })).toEqual(
      EMPTY_BACKUP_INFO
    );
  });
});
