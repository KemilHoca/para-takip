import React, { useState, useEffect } from 'react';
import { View, Alert, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  createWallet,
  createAssetsFromSetup,
  deleteWalletById,
  findRemovedBanksInUse,
  findNegativeAssetInputs,
  walletToSetupForm,
} from '../src/services/walletService';
import {
  deleteTransactionAcrossWallets,
  editTransaction,
  addTransactionFromForm,
} from '../src/services/transactionService';
import { createCrossWalletTransfer } from '../src/services/crossWalletTransferService';
import { exportBackup, pickBackup } from '../src/services/backupService';
import type { StoredAppData } from '../src/services/storageService';

import Header from '../src/components/common/Header';
import BalanceCard from '../src/components/wallet/BalanceCard';
import AssetsCard from '../src/components/wallet/AssetsCard';
import TransactionList from '../src/components/transaction/TransactionList';
import BalanceSelectionModal from '../src/components/wallet/BalanceSelectionModal';
import FilterModal from '../src/components/transaction/FilterModal';
import TransactionDetailsModal from '../src/components/transaction/TransactionDetailsModal';
import EditTransactionModal from '../src/components/transaction/EditTransactionModal';
import CrossWalletTransferModal from '../src/components/wallet/CrossWalletTransferModal';
import ProfileEditModal from '../src/components/wallet/ProfileEditModal';
import WalletDrawer from '../src/components/wallet/WalletDrawer';
import NewTransactionModal from '../src/components/transaction/new/NewTransactionModal';
import ExitConfirmModal from '../src/components/common/ExitConfirmModal';
import BackupReminderBanner from '../src/components/common/BackupReminderBanner';

import WalletSetupScreen from '../src/screens/WalletSetupScreen';
import DataLoadErrorScreen from '../src/screens/DataLoadErrorScreen';

import useAppData from '../src/hooks/useAppData';
import useBackupReminder from '../src/hooks/useBackupReminder';
import useFilterState from '../src/hooks/useFilterState';
import useThemeColors from '../src/hooks/useThemeColors';
import useTransactionFilter from '../src/hooks/useTransactionFilter';

import type { Transaction } from '../src/types/transaction';
import type { NewTransactionForm } from '../src/types/transactionForm';
import type { WalletSetupForm, ProfileEditForm } from '../src/types/walletForm';
import type { CrossWalletTransferForm } from '../src/types/transferForm';
import type { BalanceViewType } from '../src/types/ui';

import { formatAmount, formatAssetAmount } from '../src/utils/currency';
import {
  createInitialTransactionForm,
  createInitialWalletSetupForm,
  createInitialCrossWalletTransferForm,
} from '../src/utils/formDefaults';

export default function App() {
  // --- KALICI VERİ (cüzdanlar, tema) ---
  const {
    isDataLoaded,
    loadError,
    reload,
    applyData,

    wallets,
    setWallets,

    activeWalletId,
    setActiveWalletId,
    activeWallet,
    assets,
    transactions,
    updateActiveWallet,

    appTheme,
    setAppTheme,
    customColors,
    setCustomColors,
  } = useAppData();

  const t = useThemeColors(appTheme, customColors);
  const filters = useFilterState();
  const backupReminder = useBackupReminder(wallets);

  // --- EKRAN VE PENCERE DURUMLARI ---
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showWalletOptions, setShowWalletOptions] = useState(false);
  const [isSetupVisible, setIsSetupVisible] = useState(false);
  const [isEditingAssets, setIsEditingAssets] = useState(false);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isBalanceModalVisible, setIsBalanceModalVisible] = useState(false);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);
  const [isEditTxModalVisible, setIsEditTxModalVisible] = useState(false);
  const [isCrossWalletModalVisible, setIsCrossWalletModalVisible] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [balanceViewType, setBalanceViewType] = useState<BalanceViewType>('Toplam (TL)');

  // Yeni işlem sihirbazının tarih/saat seçicileri
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Cüzdan silme onayı
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // --- FORM VERİLERİ ---
  const [txStep, setTxStep] = useState(1);
  const [setupData, setSetupData] = useState<WalletSetupForm>(createInitialWalletSetupForm);
  const [profileEditData, setProfileEditData] = useState<ProfileEditForm>({ name: '', profilePic: 'person' });
  const [newTx, setNewTx] = useState<NewTransactionForm>(createInitialTransactionForm);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [editTxData, setEditTxData] = useState<Transaction | null>(null);
  const [crossWalletData, setCrossWalletData] = useState<CrossWalletTransferForm>(createInitialCrossWalletTransferForm);

  // Aktif cüzdan listede en üstte gösterilir.
  const sortedWallets = [...wallets].sort((a, b) => {
    if (a.id === activeWalletId) return -1;
    if (b.id === activeWalletId) return 1;
    return 0;
  });
  const targetWallets = sortedWallets.filter(w => w.id !== activeWalletId);

  const resetDeleteConfirmation = () => {
    setShowDeleteConfirm(false);
    setDeleteConfirmText('');
  };

  const closeWalletDrawer = () => {
    setShowWalletOptions(false);
    setIsDrawerOpen(false);
  };

  // --- YÜKLEME ---
  const loadData = async () => {
    const data = await reload();

    if (data) {
      setIsSetupVisible(data.wallets.length === 0);
    }
  };

  useEffect(() => {
    loadData();
    // Yalnızca açılışta bir kez yüklenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- ANDROID GERİ TUŞU ---
  // Açık pencereler (Modal) geri tuşunu kendileri yakalar; bu
  // yalnızca tam ekran sayfalar ve ana ekran içindir.
  useEffect(() => {
    const backAction = () => {
      if (showDeleteConfirm) {
        resetDeleteConfirmation();
        return true;
      }

      if (isEditingAssets) {
        resetDeleteConfirmation();
        setIsEditingAssets(false);
        return true;
      }

      if (isSetupVisible && wallets.length > 0) {
        setIsSetupVisible(false);
        return true;
      }

      setShowExitConfirm(true);
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [isEditingAssets, isSetupVisible, wallets.length, showDeleteConfirm]);

  // --- YEDEKLEME ---
  const handleExportBackup = async () => {
    closeWalletDrawer();

    try {
      await exportBackup({ wallets, activeWalletId, appTheme, customColors });
      backupReminder.onBackedUp();
    } catch (e) {
      console.error('Yedek alınamadı', e);
      Alert.alert(
        'Yedek alınamadı',
        e instanceof Error ? e.message : 'Bilinmeyen bir hata oluştu.'
      );
    }
  };

  const restoreData = (data: StoredAppData) => {
    resetDeleteConfirmation();
    setIsEditingAssets(false);
    applyData(data);
    setIsSetupVisible(data.wallets.length === 0);
  };

  const handleImportBackup = async () => {
    closeWalletDrawer();

    try {
      const result = await pickBackup();

      if (!result.success) {
        if (!('canceled' in result)) {
          Alert.alert('Geri yüklenemedi', result.error);
        }
        return;
      }

      const walletCount = result.data.wallets.length;
      const transactionCount = result.data.wallets.reduce(
        (sum, wallet) => sum + wallet.transactions.length,
        0
      );

      Alert.alert(
        'Yedekten Geri Yükle',
        `Yedekte ${walletCount} cüzdan ve ${transactionCount} işlem var.\n\n` +
          'Şu anki tüm verileriniz silinip yedektekilerle değiştirilecek. ' +
          'Bu işlem geri alınamaz. Devam edilsin mi?',
        [
          { text: 'İptal', style: 'cancel' },
          {
            text: 'Geri Yükle',
            style: 'destructive',
            onPress: () => restoreData(result.data),
          },
        ]
      );
    } catch (e) {
      console.error('Yedek okunamadı', e);
      Alert.alert('Geri yüklenemedi', 'Seçilen dosya okunamadı.');
    }
  };

  // --- CÜZDAN KAYDET/SİL ---
  const handleSaveSetup = () => {
    if (!setupData.name.trim() && !isEditingAssets) {
      Alert.alert('Hata', 'Lütfen cüzdan adı girin.');
      return;
    }

    const newAssets = createAssetsFromSetup(setupData);
    const negativeError = findNegativeAssetInputs(newAssets);

    if (negativeError) {
      Alert.alert('Hata', negativeError);
      return;
    }

    if (isEditingAssets) {
      const banksInUse = findRemovedBanksInUse(assets, newAssets, transactions);

      if (banksInUse.length > 0) {
        Alert.alert(
          'Hesap silinemiyor',
          `${banksInUse.join(', ')} hesabına bağlı işlemler var. ` +
            'Hesabı silmek için önce bu işlemleri silin. ' +
            'Hesabın adını boş bıraktıysanız bir ad girin.'
        );
        return;
      }

      updateActiveWallet({ assets: newAssets });
      setIsEditingAssets(false);
    } else {
      const newWallet = createWallet(setupData);

      setWallets([...wallets, newWallet]);
      setActiveWalletId(newWallet.id);
      setIsSetupVisible(false);
    }
  };

  const handleDeleteWallet = () => {
    if (!activeWalletId) return;

    const result = deleteWalletById(wallets, activeWalletId);

    setWallets(result.wallets);
    setActiveWalletId(result.nextActiveWalletId);

    resetDeleteConfirmation();
    setIsEditingAssets(false);

    if (result.wallets.length === 0) {
      setSetupData(createInitialWalletSetupForm());
      setIsSetupVisible(true);
    }
  };

  const handleSaveProfile = () => {
    if (!profileEditData.name.trim()) {
      Alert.alert('Hata', 'İsim boş olamaz.');
      return;
    }

    updateActiveWallet({
      name: profileEditData.name.trim(),
      profilePic: profileEditData.profilePic,
    });
    setIsProfileModalVisible(false);
  };

  // --- İŞLEM SİLME ---
  const executeDeleteTx = (tx: Transaction) => {
    const result = deleteTransactionAcrossWallets(wallets, tx, activeWalletId);

    if (!result.success) {
      Alert.alert('İşlem silinemiyor', result.error);
      return;
    }

    setWallets(result.wallets);
    setIsDetailsVisible(false);
    setSelectedTx(null);
  };

  const promptDeleteTx = (tx: Transaction) => {
    const isCrossWallet =
      !!tx.groupId &&
      wallets.some(
        wallet =>
          wallet.id !== activeWalletId &&
          wallet.transactions.some(item => item.groupId === tx.groupId)
      );

    const message = isCrossWallet
      ? 'Bu bir cüzdanlar arası transfer. Silerseniz diğer cüzdandaki karşılık işlem de silinecek ve her iki cüzdanın bakiyesi geri alınacaktır.'
      : 'Bu işlemi silmek istediğinize emin misiniz? Yapılan bakiye değişikliği geri alınacaktır.';

    Alert.alert('İşlemi Sil', message, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Evet, Sil', style: 'destructive', onPress: () => executeDeleteTx(tx) },
    ]);
  };

  // --- İŞLEM DÜZENLEME (KISITLI) ---
  const promptEditTx = (tx: Transaction) => {
    if (tx.groupId) {
      Alert.alert('Uyarı', 'Aktarım veya yatırım işlemleri düzenlenemez, ancak silebilirsiniz.');
      return;
    }

    if (tx.assetType === 'gold' || tx.assetType === 'dollar') {
      Alert.alert('Uyarı', 'Altın ve Dolar işlemleri düzenlenemez, lütfen işlemi silip tekrar girin.');
      return;
    }

    setEditTxData({ ...tx });
    setIsEditTxModalVisible(true);
    setIsDetailsVisible(false);
  };

  const handleSaveEditTx = () => {
    if (!editTxData) return;

    if (!editTxData.txName.trim()) {
      Alert.alert('Hata', 'İşlem adı boş olamaz.');
      return;
    }

    const result = editTransaction(editTxData, assets, transactions);

    if (!result.success) {
      Alert.alert('İşlem güncellenemedi', result.error);
      return;
    }

    updateActiveWallet({
      assets: result.assets,
      transactions: result.transactions,
    });

    setIsEditTxModalVisible(false);
    setSelectedTx(null);
  };

  // --- CÜZDANLAR ARASI TRANSFER ---
  const executeCrossWalletTransfer = () => {
    if (!activeWalletId) {
      Alert.alert('Hata', 'Aktif cüzdan bulunamadı.');
      return;
    }

    const result = createCrossWalletTransfer(wallets, activeWalletId, crossWalletData);

    if (!result.success) {
      Alert.alert('Hata', result.error);
      return;
    }

    setWallets(result.wallets);
    setIsCrossWalletModalVisible(false);
    setCrossWalletData(createInitialCrossWalletTransferForm());
    closeWalletDrawer();
  };

  // --- YENİ İŞLEM (SİHİRBAZ) ---
  const openNewTxModal = () => {
    filters.setSearchQuery('');
    setNewTx(createInitialTransactionForm());
    setTxStep(1);
    setIsModalVisible(true);
  };

  const handleAddTransaction = () => {
    const result = addTransactionFromForm(newTx, assets, transactions);

    if (!result.success) {
      Alert.alert('Hata', result.error);
      return;
    }

    updateActiveWallet({
      assets: result.assets,
      transactions: result.transactions,
    });
    filters.setSearchQuery('');
    setIsModalVisible(false);
  };

  const getDisplayedBalance = () => {
    const totalBanks = assets.banks.reduce((sum, b) => sum + b.amount, 0);

    switch (balanceViewType) {
      case 'Nakit': return `₺${formatAmount(assets.cash)}`;
      case 'Banka': return `₺${formatAmount(totalBanks)}`;
      case 'Altın': return `${formatAssetAmount(assets.goldGrams)} Gram`;
      case 'Dolar': return `$${formatAssetAmount(assets.dollar)}`;
      default: return `₺${formatAmount(assets.cash + totalBanks)}`;
    }
  };

  // --- ARAMA & FİLTRELEME ---
  const { groupedTransactions, sortedDates } = useTransactionFilter({
    transactions,
    searchQuery: filters.searchQuery,
    ...filters.applied,
  });

  const exitConfirmModal = (
    <ExitConfirmModal
      visible={showExitConfirm}
      backgroundColor={t.bg}
      cardColor={t.card}
      textColor={t.text}
      borderColor={t.border}
      onCancel={() => setShowExitConfirm(false)}
      onConfirm={() => BackHandler.exitApp()}
    />
  );

  if (loadError) {
    return (
      <DataLoadErrorScreen
        onRetry={loadData}
        onRestoreBackup={handleImportBackup}
      />
    );
  }

  if (!isDataLoaded) return <View style={{ flex: 1, backgroundColor: '#000' }} />;

  // --- EKRAN 1: KURULUM / BAKİYE DÜZENLEME ---
  if (isSetupVisible || isEditingAssets) {
    return (
      <>
        <WalletSetupScreen
          key={isEditingAssets ? `edit-${activeWalletId}` : 'create-wallet'}
          isEditingAssets={isEditingAssets}
          form={setupData}
          activeWalletName={activeWallet?.name}
          showDeleteConfirm={showDeleteConfirm}
          deleteConfirmText={deleteConfirmText}

          backgroundColor={t.bg}
          cardColor={t.card}
          textColor={t.text}
          subTextColor={t.subText}
          primaryColor={t.primary}

          onBack={() => {
            setIsEditingAssets(false);
            resetDeleteConfirmation();
          }}
          onChange={setSetupData}
          onSave={handleSaveSetup}
          onRequestDelete={() => setShowDeleteConfirm(true)}
          onCancelDelete={resetDeleteConfirmation}
          onDeleteConfirmTextChange={setDeleteConfirmText}
          onDelete={handleDeleteWallet}
        />

        {exitConfirmModal}
      </>
    );
  }

  // --- EKRAN 2: ANA UYGULAMA ---
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      {exitConfirmModal}

      {/* ÜST BAR */}
      <Header
        textColor={t.text}
        primaryColor={t.primary}
        onMenuPress={() => setIsDrawerOpen(true)}
        onAddPress={openNewTxModal}
      />

      {/* BAKİYE */}
      <BalanceCard
        label={
          balanceViewType === 'Nakit' || balanceViewType === 'Banka'
            ? `${balanceViewType} (TL) Bakiyesi`
            : `${balanceViewType} Bakiyesi`
        }
        balance={getDisplayedBalance()}
        textColor={t.text}
        subTextColor={t.subText}
        onPress={() => setIsBalanceModalVisible(true)}
      />

      {/* VARLIKLARIM */}
      <AssetsCard
        assets={assets}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}
      />

      {/* YEDEK HATIRLATMASI */}
      {backupReminder.reminder.show && (
        <BackupReminderBanner
          daysSinceBackup={backupReminder.reminder.daysSinceBackup}
          cardColor={t.card}
          textColor={t.text}
          subTextColor={t.subText}
          primaryColor={t.primary}
          onBackup={handleExportBackup}
          onSnooze={backupReminder.snooze}
        />
      )}

      {/* İŞLEM LİSTESİ */}
      <TransactionList
        groupedTransactions={groupedTransactions}
        sortedDates={sortedDates}
        assets={assets}
        searchQuery={filters.searchQuery}
        hasTransactions={transactions.length > 0}
        hasActiveFilters={filters.hasActiveFilters}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        primaryColor={t.primary}

        onSearchChange={filters.setSearchQuery}
        onClearSearch={() => filters.setSearchQuery('')}
        onFilterPress={filters.openFilterModal}
        onClearAllFilters={filters.clearAll}
        onTransactionPress={tx => {
          setSelectedTx(tx);
          setIsDetailsVisible(true);
        }}
      />

      {/* --- YAN MENÜ (CÜZDANLAR, TEMA, VERİLER) --- */}
      <WalletDrawer
        visible={isDrawerOpen}
        wallets={sortedWallets}
        activeWalletId={activeWalletId}
        showWalletOptions={showWalletOptions}
        hasTransferTargets={targetWallets.length > 0}
        appTheme={appTheme}
        customColors={customColors}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        borderColor={t.border}
        primaryColor={t.primary}

        onClose={closeWalletDrawer}
        onToggleWalletOptions={() => setShowWalletOptions(previous => !previous)}
        onWalletSelect={walletId => {
          setActiveWalletId(walletId);
          closeWalletDrawer();
        }}
        onEditProfile={wallet => {
          setProfileEditData({
            name: wallet.name,
            profilePic: wallet.profilePic || 'person',
          });
          setIsProfileModalVisible(true);
          closeWalletDrawer();
        }}
        onEditBalances={wallet => {
          setSetupData(walletToSetupForm(wallet));
          setIsEditingAssets(true);
          closeWalletDrawer();
        }}
        onOpenTransfer={() => {
          setCrossWalletData(createInitialCrossWalletTransferForm());
          setIsCrossWalletModalVisible(true);
        }}
        onCreateWallet={() => {
          setSetupData(createInitialWalletSetupForm());
          closeWalletDrawer();
          setIsSetupVisible(true);
        }}
        onThemeChange={setAppTheme}
        onCustomColorsChange={setCustomColors}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      {/* --- CÜZDANLAR ARASI TRANSFER --- */}
      <CrossWalletTransferModal
        visible={isCrossWalletModalVisible}
        form={crossWalletData}
        assets={assets}
        targetWallets={targetWallets}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}

        onChange={setCrossWalletData}
        onSubmit={executeCrossWalletTransfer}
        onClose={() => setIsCrossWalletModalVisible(false)}
      />

      {/* --- PROFİL DÜZENLE --- */}
      <ProfileEditModal
        visible={isProfileModalVisible}
        form={profileEditData}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        primaryColor={t.primary}

        onChange={setProfileEditData}
        onSave={handleSaveProfile}
        onClose={() => setIsProfileModalVisible(false)}
      />

      {/* --- İŞLEM DETAYI --- */}
      <TransactionDetailsModal
        visible={isDetailsVisible}
        transaction={selectedTx}
        walletName={activeWallet?.name}
        assets={assets}

        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}

        onEdit={promptEditTx}
        onDelete={promptDeleteTx}
        onClose={() => setIsDetailsVisible(false)}
      />

      {/* --- İŞLEM DÜZENLEME --- */}
      <EditTransactionModal
        visible={isEditTxModalVisible}
        transaction={editTxData}
        assets={assets}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}

        onChange={setEditTxData}
        onSave={handleSaveEditTx}
        onClose={() => setIsEditTxModalVisible(false)}
      />

      {/* --- BAKİYE GÖRÜNÜMÜ SEÇİMİ --- */}
      <BalanceSelectionModal
        visible={isBalanceModalVisible}
        cardColor={t.card}
        textColor={t.text}
        borderColor={t.border}
        onSelect={type => {
          setBalanceViewType(type);
          setIsBalanceModalVisible(false);
        }}
        onClose={() => setIsBalanceModalVisible(false)}
      />

      {/* --- FİLTRELEME & SIRALAMA --- */}
      <FilterModal
        visible={filters.isFilterModalVisible}
        sortOption={filters.draft.sortOption}
        filterCats={filters.draft.filterCats}
        filterAssets={filters.draft.filterAssets}
        filterDate={filters.draft.filterDate}
        showDatePicker={filters.showFilterDatePicker}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}

        onClose={filters.closeFilterModal}
        onSortChange={filters.setDraftSort}
        onToggleAsset={filters.toggleDraftAsset}
        onToggleCategory={filters.toggleDraftCategory}
        onClearDate={filters.clearDraftDate}
        onOpenDatePicker={filters.openFilterDatePicker}
        onDateChange={filters.onDraftDateChange}
        onApply={filters.applyFilters}
      />

      {/* --- YENİ İŞLEM --- */}
      <NewTransactionModal
        visible={isModalVisible}
        step={txStep}
        form={newTx}
        assets={assets}
        showDatePicker={showDatePicker}
        showTimePicker={showTimePicker}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}

        onChange={setNewTx}
        onStepChange={setTxStep}
        onOpenDatePicker={() => setShowDatePicker(true)}
        onOpenTimePicker={() => setShowTimePicker(true)}
        onDateChange={date => {
          setShowDatePicker(false);

          if (date) {
            setNewTx(previous => ({ ...previous, date }));
          }
        }}
        onTimeChange={time => {
          setShowTimePicker(false);

          if (time) {
            setNewTx(previous => ({ ...previous, time }));
          }
        }}
        onSubmit={handleAddTransaction}
        onClose={() => {
          setShowDatePicker(false);
          setShowTimePicker(false);
          setIsModalVisible(false);
        }}
      />
    </SafeAreaView>
  );
}
