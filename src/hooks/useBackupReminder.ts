import { useCallback, useEffect, useState } from 'react';

import {
  EMPTY_BACKUP_INFO,
  getBackupReminder,
  markBackedUp,
  snoozeReminder,
  type BackupInfo,
} from '../services/backupReminderService';
import { loadBackupInfo, saveBackupInfo } from '../services/storageService';

import type { Wallet } from '../types/wallet';

// Son yedeğin tarihini saklar ve ana ekrandaki yedek hatırlatmasının
// gösterilip gösterilmeyeceğini hesaplar.
export default function useBackupReminder(wallets: Wallet[]) {
  const [info, setInfo] = useState<BackupInfo>(EMPTY_BACKUP_INFO);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadBackupInfo()
      .then(setInfo)
      .catch(e => console.error('Yedek bilgisi okunamadı', e))
      .finally(() => setIsLoaded(true));
  }, []);

  const update = useCallback((next: BackupInfo) => {
    setInfo(next);
    saveBackupInfo(next).catch(e =>
      console.error('Yedek bilgisi kaydedilemedi', e)
    );
  }, []);

  // Yüklenmeden önce gösterilmez; aksi hâlde açılışta bir an
  // görünüp kaybolabilir.
  const reminder = isLoaded
    ? getBackupReminder(info, wallets, new Date())
    : ({ show: false } as const);

  return {
    reminder,
    onBackedUp: () => update(markBackedUp(new Date())),
    snooze: () => update(snoozeReminder(info, new Date())),
  };
}
