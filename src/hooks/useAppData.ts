import { useCallback, useEffect, useState } from 'react';

import {
  loadAppData,
  saveAppData,
  type StoredAppData,
} from '../services/storageService';
import { updateWalletById } from '../services/walletService';

import type { Assets } from '../types/assets';
import type { Wallet } from '../types/wallet';
import type { AppTheme, CustomColors } from '../types/ui';

const EMPTY_ASSETS: Assets = {
  cash: 0,
  goldGrams: 0,
  dollar: 0,
  banks: [],
};

const DEFAULT_CUSTOM_COLORS: CustomColors = {
  bg: '#0F172A',
  btn: '#14B8A6',
};

// Uygulamanın kalıcı verisini (cüzdanlar, aktif cüzdan, tema) tutar,
// açılışta yükler ve her değişiklikte kaydeder.
//
// Veri okunamazsa "loadError" true olur ve kaydetme kapalı kalır;
// böylece bozuk da olsa eski veri boş bir veriyle ezilmez.
export default function useAppData() {
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [activeWalletId, setActiveWalletId] = useState<string | null>(null);
  const [appTheme, setAppTheme] = useState<AppTheme>('system');
  const [customColors, setCustomColors] = useState<CustomColors>(
    DEFAULT_CUSTOM_COLORS
  );

  // Yüklenen ya da yedekten gelen veriyi uygular.
  const applyData = useCallback((data: StoredAppData) => {
    setWallets(data.wallets);
    setActiveWalletId(data.activeWalletId);
    setAppTheme(data.appTheme ?? 'system');
    setCustomColors(data.customColors ?? DEFAULT_CUSTOM_COLORS);

    setLoadError(false);
    setIsDataLoaded(true);
  }, []);

  const reload = useCallback(async (): Promise<StoredAppData | null> => {
    try {
      const data = await loadAppData();
      applyData(data);
      return data;
    } catch (e) {
      console.error('Veri yüklenemedi', e);
      setLoadError(true);
      return null;
    }
  }, [applyData]);

  useEffect(() => {
    if (!isDataLoaded) return;

    saveAppData(wallets, activeWalletId, appTheme, customColors).catch(e =>
      console.error('Veri kaydedilemedi', e)
    );
  }, [isDataLoaded, wallets, activeWalletId, appTheme, customColors]);

  const activeWallet =
    wallets.find(wallet => wallet.id === activeWalletId) ?? null;

  const updateActiveWallet = useCallback(
    (updates: Partial<Wallet>) => {
      if (!activeWalletId) return;

      setWallets(previous =>
        updateWalletById(previous, activeWalletId, updates)
      );
    },
    [activeWalletId]
  );

  return {
    isDataLoaded,
    loadError,
    reload,
    applyData,

    wallets,
    setWallets,

    activeWalletId,
    setActiveWalletId,
    activeWallet,
    assets: activeWallet?.assets ?? EMPTY_ASSETS,
    transactions: activeWallet?.transactions ?? [],
    updateActiveWallet,

    appTheme,
    setAppTheme,
    customColors,
    setCustomColors,
  };
}
