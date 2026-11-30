import React, { useState, useEffect } from 'react';
import {
  View, SafeAreaView,
  Alert, useColorScheme, Platform, StatusBar, BackHandler
} from 'react-native';
import {
  loadAppData,
  saveAppData,
} from '../src/services/storageService';
import {
  updateWalletById,
  createWallet,
  createAssetsFromSetup,
  deleteWalletById,
  findRemovedBanksInUse,
} from '../src/services/walletService';
import {
  deleteTransactionAcrossWallets,
  editTransaction,
  createStandardTransaction,
  createAccountTransfer,
  createInvestmentPurchase,
  createExchangeSale,
} from '../src/services/transactionService';
import {
  validateNewTransaction,
} from '../src/services/transactionValidationService';
import {
  createCrossWalletTransfer,
} from '../src/services/crossWalletTransferService';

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

import WalletSetupScreen from '../src/screens/WalletSetupScreen';

import useTransactionFilter from '../src/hooks/useTransactionFilter';

import type { Wallet } from '../src/types/wallet';
import type { Transaction } from '../src/types/transaction';
import type { NewTransactionForm } from '../src/types/transactionForm';
import type {
  WalletSetupForm,
  ProfileEditForm,
} from '../src/types/walletForm';
import type { CrossWalletTransferForm } from '../src/types/transferForm';
import type {
  AppTheme,
  CustomColors,
  SortOption,
  FilterAssetType,
  BalanceViewType,
} from '../src/types/ui';

import {
  formatAmount,
  formatAssetAmount,
  toInputAmount,
} from '../src/utils/currency';
import {
  createInitialTransactionForm,
  createInitialWalletSetupForm,
  createInitialCrossWalletTransferForm,
} from '../src/utils/formDefaults';

import { COLORS } from '../src/constants/colors';


const STATUSBAR_HEIGHT =
  Platform.OS === 'android'
  ? (StatusBar.currentHeight ?? 0)
  : 0;

export default function App() {
  const systemColorScheme = useColorScheme();

  // --- DURUM YÖNETİMİ (STATE) ---
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [activeWalletId, setActiveWalletId] = useState<string | null>(null);
  const [appTheme, setAppTheme] = useState<AppTheme>('system');
  const [customColors, setCustomColors] = useState<CustomColors>({ bg: '#0F172A', btn: '#14B8A6' });

  // Arayüz Modalları
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSetupVisible, setIsSetupVisible] = useState(false);
  const [isEditingAssets, setIsEditingAssets] = useState(false);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isBalanceModalVisible, setIsBalanceModalVisible] = useState(false);
  const [isEditTxModalVisible, setIsEditTxModalVisible] = useState(false);
  const [isCrossWalletModalVisible, setIsCrossWalletModalVisible] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false); // V0.8.2 Çıkış Uyarı Modalı
  const [balanceViewType, setBalanceViewType] = useState<BalanceViewType>('Toplam (TL)');
  const [showWalletOptions, setShowWalletOptions] = useState(false);

  // Arama, Filtre ve Sıralama
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [filterCats, setFilterCats] = useState<string[]>([]);
  const [filterAssets, setFilterAssets] = useState<FilterAssetType[]>([]);
  const [filterDate, setFilterDate] = useState<Date | null>(null);

  const [tempSortOption, setTempSortOption] = useState<SortOption>('default');
  const [tempFilterCats, setTempFilterCats] = useState<string[]>([]);
  const [tempFilterAssets, setTempFilterAssets] = useState<FilterAssetType[]>([]);
  const [tempFilterDate, setTempFilterDate] = useState<Date | null>(null);
  const [showFilterDatePicker, setShowFilterDatePicker] = useState(false);

  // Takvim/Saat Seçiciler
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Cüzdan Silme
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Form Verileri (Adım Adım Sihirbaz)
  const [txStep, setTxStep] = useState(1);
  const [setupData, setSetupData] = useState<WalletSetupForm>(createInitialWalletSetupForm);
  const [profileEditData, setProfileEditData] = useState<ProfileEditForm>({ name: '', profilePic: 'person' });
  const [newTx, setNewTx] = useState<NewTransactionForm>(createInitialTransactionForm);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [editTxData, setEditTxData] = useState<Transaction | null>(null);
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);

  const [crossWalletData, setCrossWalletData] = useState<CrossWalletTransferForm>(createInitialCrossWalletTransferForm);

  const activeWallet = wallets.find(w => w.id === activeWalletId) || null;
  const assets = activeWallet ? activeWallet.assets : { cash: 0, goldGrams: 0, dollar: 0, banks: [] };
  const transactions = activeWallet ? activeWallet.transactions : [];

  const sortedWallets = [...wallets].sort((a, b) => {
    if (a.id === activeWalletId) return -1;
    if (b.id === activeWalletId) return 1;
    return 0;
  });
  const targetWallets = sortedWallets.filter(w => w.id !== activeWalletId);

  // --- ANDROID GERİ TUŞU YÖNETİMİ ---
  useEffect(() => {
    const backAction = () => {
      if (showDeleteConfirm) { resetDeleteConfirmation(); return true; }

      if (isEditingAssets) {resetDeleteConfirmation(); setIsEditingAssets(false); return true; }
      if (isSetupVisible && wallets.length > 0) { setIsSetupVisible(false); return true; }

      // Çıkış Onayı Yönetimi
      setShowExitConfirm(true);
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [isEditingAssets, isSetupVisible, wallets, showDeleteConfirm]);

  // --- YÜKLEME / KAYDETME ---
  useEffect(() => { loadData(); }, []);
  useEffect(() => { if (isDataLoaded) saveData(); }, [wallets, activeWalletId, appTheme, customColors]);

  const loadData = async () => {
    try {
      const data = await loadAppData();

      setWallets(data.wallets);

      if (data.activeWalletId) {
        setActiveWalletId(data.activeWalletId);
      }

      if (data.appTheme) {
        setAppTheme(data.appTheme);
      }

      if (data.customColors) {
        setCustomColors(data.customColors);
      }

      setIsDataLoaded(true);

      if (data.wallets.length === 0) {
        setIsSetupVisible(true);
      }
    } catch (e) {
      console.error('Veri yüklenemedi', e);
    }
  };

  const saveData = async () => {
    try {
      await saveAppData(
        wallets,
        activeWalletId,
        appTheme,
        customColors
      );
    } catch (e) {
      console.error('Veri kaydedilemedi', e);
    }
  };


  const openNewTxModal = () => {
    setSearchQuery('');
    setNewTx(createInitialTransactionForm());
    setTxStep(1);
    setIsModalVisible(true);
  };

  const closeWalletDrawer = () => {
    setShowWalletOptions(false);
    setIsDrawerOpen(false);
  };

  const resetDeleteConfirmation = () => {
    setShowDeleteConfirm(false);
    setDeleteConfirmText('');
  };

  const t = appTheme === 'custom' ? { bg: customColors.bg, card: '#1A1A1A', text: '#FFF', subText: '#999', border: '#333', primary: customColors.btn }
        : appTheme === 'system' ? COLORS[systemColorScheme || 'dark'] : COLORS[appTheme];

  const updateActiveWallet = (
    updates: Partial<Wallet>
  ) => {
    if (!activeWalletId) return;
    setWallets(
      updateWalletById(
        wallets,
        activeWalletId,
        updates
      )
    );
  };

  // --- CÜZDAN KAYDET/SİL ---
  const handleSaveSetup = () => {
    if (!setupData.name.trim() && !isEditingAssets) {
      Alert.alert(
        'Hata',
        'Lütfen cüzdan adı girin.'
      );
      return;
    }

    if (isEditingAssets) {
      const newAssets =
        createAssetsFromSetup(setupData);

      const banksInUse = findRemovedBanksInUse(
        assets,
        newAssets,
        transactions
      );

      if (banksInUse.length > 0) {
        Alert.alert(
          'Hesap silinemiyor',
          `${banksInUse.join(', ')} hesabına bağlı işlemler var. ` +
            'Hesabı silmek için önce bu işlemleri silin. ' +
            'Hesabın adını boş bıraktıysanız bir ad girin.'
        );
        return;
      }

      updateActiveWallet({
        assets: newAssets,
      });

      setIsEditingAssets(false);
    } else {
      const newWallet =
        createWallet(setupData);

      setWallets([
        ...wallets,
        newWallet,
      ]);

      setActiveWalletId(newWallet.id);
      setIsSetupVisible(false);
    }
  };

  const handleDeleteWallet = () => {
    if (!activeWalletId) return;

    const result = deleteWalletById(
      wallets,
      activeWalletId
    );

    setWallets(result.wallets);
    setActiveWalletId(
      result.nextActiveWalletId
    );

    setShowDeleteConfirm(false);
    setDeleteConfirmText('');
    setIsEditingAssets(false);

    if (result.wallets.length === 0) {
      setSetupData(
        createInitialWalletSetupForm()
      )
      setIsSetupVisible(true);
    }
  };

  const handleSaveProfile = () => {
    if (!profileEditData.name.trim()) { Alert.alert("Hata", "İsim boş olamaz."); return; }
    updateActiveWallet({ name: profileEditData.name, profilePic: profileEditData.profilePic });
    setIsProfileModalVisible(false);
  };

  // --- GELİŞMİŞ FİLTRELEME ---
  const openFilterModal = () => {
    setTempSortOption(sortOption);
    setTempFilterCats([...filterCats]);
    setTempFilterAssets([...filterAssets]);
    setTempFilterDate(filterDate);
    setIsFilterModalVisible(true);
  };

  const applyFilters = () => {
    setSortOption(tempSortOption);
    setFilterCats([...tempFilterCats]);
    setFilterAssets([...tempFilterAssets]);
    setFilterDate(tempFilterDate);
    setIsFilterModalVisible(false);
  };

  // --- İŞLEM SİLME (ROLLBACK) ---
  const promptDeleteTx = (
    tx: Transaction
  ) => {
    const isCrossWallet =
      !!tx.groupId &&
      wallets.some(
        wallet =>
          wallet.id !== activeWalletId &&
          wallet.transactions.some(
            item => item.groupId === tx.groupId
          )
      );

    const message = isCrossWallet
      ? "Bu bir cüzdanlar arası transfer. Silerseniz diğer cüzdandaki karşılık işlem de silinecek ve her iki cüzdanın bakiyesi geri alınacaktır."
      : "Bu işlemi silmek istediğinize emin misiniz? Yapılan bakiye değişikliği geri alınacaktır.";

    Alert.alert(
      "İşlemi Sil",
      message,
      [
        { text: "İptal", style: "cancel" },
        { text: "Evet, Sil", style: "destructive", onPress: () => executeDeleteTx(tx) }
      ]
    );
  };

  const executeDeleteTx = (
    tx: Transaction
  ) => {
    const result = deleteTransactionAcrossWallets(
      wallets,
      tx,
      activeWalletId
    );

    if (!result.success) {
      Alert.alert('İşlem silinemiyor', result.error);
      return;
    }

    setWallets(result.wallets);

    setIsDetailsVisible(false);
    setSelectedTx(null);
  };

  // --- İŞLEM DÜZENLEME (KISITLI) ---
  const promptEditTx = (
    tx: Transaction
  ) => {
    if (tx.groupId) {
      Alert.alert("Uyarı", "Aktarım veya yatırım işlemleri düzenlenemez, ancak silebilirsiniz.");
      return;
    }
    if (tx.assetType === 'gold' || tx.assetType === 'dollar') {
      Alert.alert("Uyarı", "Altın ve Dolar işlemleri düzenlenemez, lütfen işlemi silip tekrar girin.");
      return;
    }
    setEditTxData({ ...tx });
    setIsEditTxModalVisible(true);
    setIsDetailsVisible(false);
  };

  const handleSaveEditTx = () => {
    if (!editTxData) return;

    if (!editTxData.txName.trim()) {
      Alert.alert(
        'Hata',
        'İşlem adı boş olamaz.'
      );
      return;
    }

    const result = editTransaction(
      editTxData,
      assets,
      transactions
    );

    if (!result.success) {
      Alert.alert(
        'İşlem güncellenemedi',
        result.error
      );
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
      Alert.alert(
        'Hata',
        'Aktif cüzdan bulunamadı.'
      );
      return;
    }

    const result = createCrossWalletTransfer(
      wallets,
      activeWalletId,
      crossWalletData
    );

    if (!result.success) {
      Alert.alert(
        'Hata',
        result.error
      );
      return;
    }

    setWallets(result.wallets);

    setIsCrossWalletModalVisible(false);

    setCrossWalletData(createInitialCrossWalletTransferForm());

    closeWalletDrawer();
  };


  // --- YENİ İŞLEM EKLEME (SIHIRBAZ) ---
  const handleAddTransaction = () => {
    const isExchangeSale = newTx.type === 'gider' && (newTx.assetType === 'gold' || newTx.assetType === 'dollar');
    const isInvestmentBuy = newTx.type === 'gider' && newTx.category === 'Yatırım' && !isExchangeSale;
    const isTransfer = newTx.type === 'aktarim';
    const validation =
      validateNewTransaction(
        newTx,
        assets
      );

    if (!validation.isValid) {
      Alert.alert(
        'Hata',
        validation.error ||
          'İşlem doğrulanamadı.'
      );

      return;
    }

    const finalAmount =
      validation.amount;

    const updatedAssets = { ...assets };
    const newTransactions: Transaction[] = [];
    const applyTransactionResult = (
      result: {
        assets: typeof updatedAssets;
        transactions: Transaction[];
      }
    ) => {
      updatedAssets.cash =
        result.assets.cash;

      updatedAssets.goldGrams =
        result.assets.goldGrams;

      updatedAssets.dollar =
        result.assets.dollar;

      updatedAssets.banks =
        result.assets.banks;

      newTransactions.push(
        ...result.transactions
      );
    };

    if (isTransfer) {
      const result = createAccountTransfer(
        newTx,
        assets,
        finalAmount
      );

      if (!result) {
        Alert.alert(
          'Hata',
          'Aktarım oluşturulamadı.'
        );
        return;
      }
        applyTransactionResult(result);
    }

    else if (isInvestmentBuy) {
      const result = createInvestmentPurchase(
        newTx,
        assets,
        finalAmount
      );

      if (!result) {
        Alert.alert(
          'Hata',
          'Yatırım işlemi oluşturulamadı.'
        );
        return;
      }
      applyTransactionResult(result);
    }

    else if (isExchangeSale) {
      const result = createExchangeSale(
        newTx,
        assets,
        finalAmount
      );

      if (!result) {
        Alert.alert(
          'Hata',
          'Bozdurma işlemi oluşturulamadı.'
        );
        return;
      }
      applyTransactionResult(result);
    }
    else {
    const result = createStandardTransaction(
      newTx,
      assets,
      finalAmount
    );

    if (!result) {
      Alert.alert(
        'Hata',
        'İşlem oluşturulamadı.'
      );
      return;
    }
    applyTransactionResult(result);
  }

    updateActiveWallet({ assets: updatedAssets, transactions: [...newTransactions, ...transactions] });
    setSearchQuery('');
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
  const {
    groupedTransactions,
    sortedDates,
  } = useTransactionFilter({
    transactions,

    searchQuery,

    filterCats,
    filterAssets,
    filterDate,

    sortOption,
  });
  const exitConfirmModal = (
    <ExitConfirmModal
      visible={showExitConfirm}
      backgroundColor={t.bg}
      cardColor={t.card}
      textColor={t.text}
      borderColor={t.border}
      onCancel={() => {
        setShowExitConfirm(false);
      }}
      onConfirm={() => {
        BackHandler.exitApp();
      }}
    />
  );

  if (!isDataLoaded) return <View style={{flex:1, backgroundColor: '#000'}} />;

  // --- EKRAN 1: KURULUM ---
  if (
    isSetupVisible ||
    isEditingAssets
  ) {
    return (
      <>
      <WalletSetupScreen
        key={
          isEditingAssets
            ? `edit-${activeWalletId}`
            : 'create-wallet'
        }
        isEditingAssets={
          isEditingAssets
        }

        form={setupData}

        activeWalletName={
          activeWallet?.name
        }

        showDeleteConfirm={
          showDeleteConfirm
        }

        deleteConfirmText={
          deleteConfirmText
        }

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        primaryColor={t.primary}

        statusBarHeight={
          STATUSBAR_HEIGHT
        }

        onBack={() => {
          setIsEditingAssets(false);
          resetDeleteConfirmation();
        }}

        onChange={form => {
          setSetupData(form);
        }}

        onSave={
          handleSaveSetup
        }

        onRequestDelete={() => {
          setShowDeleteConfirm(true);
        }}

        onCancelDelete={
          resetDeleteConfirmation
        }

        onDeleteConfirmTextChange={
          setDeleteConfirmText
        }

        onDelete={
          handleDeleteWallet
        }
      />

      {exitConfirmModal}
      </>
    );
  }

  // --- EKRAN 2: ANA UYGULAMA ---
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: t.bg, paddingTop: STATUSBAR_HEIGHT}}>

      {/* --- ÇIKIŞ ONAY MODALI --- */}
      {exitConfirmModal}

      {/* ÜST BAR */}
      <Header
        textColor={t.text}
        primaryColor={t.primary}
        onMenuPress={() => setIsDrawerOpen(true)}
        onAddPress={openNewTxModal}
      />

      {/* STATİK BAKİYE */}
      <BalanceCard
        label={
          balanceViewType === 'Nakit' ||
          balanceViewType === 'Banka'
            ? `${balanceViewType} (TL) Bakiyesi`
            : `${balanceViewType} Bakiyesi`
        }
        balance={getDisplayedBalance()}
        textColor={t.text}
        subTextColor={t.subText}
        onPress={() =>
          setIsBalanceModalVisible(true)
        }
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

      {/* İŞLEM LİSTESİ KARTI */}
      <TransactionList
        groupedTransactions={groupedTransactions}
        sortedDates={sortedDates}
        assets={assets}

        searchQuery={searchQuery}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        primaryColor={t.primary}

        onSearchChange={setSearchQuery}

        onClearSearch={() =>
          setSearchQuery('')
        }

        onFilterPress={openFilterModal}

        onTransactionPress={tx => {
          setSelectedTx(tx);
          setIsDetailsVisible(true);
        }}
      />



      {/* --- SIDEBAR (CÜZDANLAR & TEMA) --- */}
      <WalletDrawer
        visible={isDrawerOpen}

        wallets={sortedWallets}
        activeWalletId={activeWalletId}

        showWalletOptions={
          showWalletOptions
        }

        hasTransferTargets={
          targetWallets.length > 0
        }

        appTheme={appTheme}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        borderColor={t.border}
        primaryColor={t.primary}

        onClose={closeWalletDrawer}

        onToggleWalletOptions={() => {
          setShowWalletOptions(
            previous => !previous
          );
        }}

        onWalletSelect={walletId => {
          setActiveWalletId(walletId);
          closeWalletDrawer();
        }}

        onEditProfile={wallet => {
          setProfileEditData({
            name: wallet.name,
            profilePic:
              wallet.profilePic || 'person',
          });

          setIsProfileModalVisible(true);
          closeWalletDrawer();
        }}

        onEditBalances={wallet => {
          setSetupData({
            name: wallet.name,

            cash:
              toInputAmount(wallet.assets.cash),

            goldGrams:
              toInputAmount(wallet.assets.goldGrams),

            dollar:
              toInputAmount(wallet.assets.dollar),

            banks: wallet.assets.banks.map(
              bank => ({
                ...bank,
                amount:
                  toInputAmount(bank.amount),
              })
            ),

            profilePic:
              wallet.profilePic || 'person',
          });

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

        onThemeChange={theme => {
          setAppTheme(theme);
        }}
      />

      {/* --- CÜZDANLAR ARASI TRANSFER MODALI --- */}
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

        onChange={form =>
          setCrossWalletData(form)
        }

        onSubmit={
          executeCrossWalletTransfer
        }

        onClose={() => {
          setIsCrossWalletModalVisible(
            false
          );
        }}
      />

      {/* --- PROFİL DÜZENLE --- */}
      <ProfileEditModal
        visible={isProfileModalVisible}

        form={profileEditData}

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        primaryColor={t.primary}

        onChange={form =>
          setProfileEditData(form)
        }

        onSave={handleSaveProfile}

        onClose={() => {
          setIsProfileModalVisible(false);
        }}
      />

      {/* --- İŞLEM DETAY MODALI --- */}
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

        onClose={() => {
          setIsDetailsVisible(false);
        }}
      />

      {/* --- İŞLEM DÜZENLEME MODALI --- */}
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

        onChange={transaction =>
          setEditTxData(transaction)
        }

        onSave={handleSaveEditTx}

        onClose={() => {
          setIsEditTxModalVisible(false);
        }}
      />


      {/* --- BAKİYE GÖRÜNTÜLEME MODALI --- */}
      <BalanceSelectionModal
        visible={isBalanceModalVisible}
        cardColor={t.card}
        textColor={t.text}
        borderColor={t.border}
        onSelect={type => {
          setBalanceViewType(type);
          setIsBalanceModalVisible(false);
        }}
        onClose={() =>
          setIsBalanceModalVisible(false)
        }
      />

      {/* --- FULL FİLTRELEME & SIRALAMA MODALI --- */}
      <FilterModal
        visible={isFilterModalVisible}

        sortOption={tempSortOption}
        filterCats={tempFilterCats}
        filterAssets={tempFilterAssets}
        filterDate={tempFilterDate}

        showDatePicker={
          showFilterDatePicker
        }

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}

        onClose={() => {
          setShowFilterDatePicker(false);
          setIsFilterModalVisible(false);
        }}

        onSortChange={
          setTempSortOption
        }

        onToggleAsset={type => {
          setTempFilterAssets(prev =>
            prev.includes(type)
              ? prev.filter(
                  asset =>
                    asset !== type
                )
              : [...prev, type]
          );
        }}

        onToggleCategory={category => {
          setTempFilterCats(prev =>
            prev.includes(category)
              ? prev.filter(
                  item =>
                    item !== category
                )
              : [...prev, category]
          );
        }}

        onClearDate={() =>
          setTempFilterDate(null)
        }

        onOpenDatePicker={() =>
          setShowFilterDatePicker(true)
        }

        onDateChange={date => {
          setShowFilterDatePicker(false);

          if (date) {
            setTempFilterDate(date);
          }
        }}

        onApply={applyFilters}
      />

      {/* --- YENİ İŞLEM --- */}
      <NewTransactionModal
        visible={isModalVisible}

        step={txStep}

        form={newTx}
        assets={assets}

        showDatePicker={
          showDatePicker
        }

        showTimePicker={
          showTimePicker
        }

        backgroundColor={t.bg}
        cardColor={t.card}
        textColor={t.text}
        subTextColor={t.subText}
        borderColor={t.border}
        primaryColor={t.primary}

        onChange={form => {
          setNewTx(form);
        }}

        onStepChange={step => {
          setTxStep(step);
        }}

        onOpenDatePicker={() => {
          setShowDatePicker(true);
        }}

        onOpenTimePicker={() => {
          setShowTimePicker(true);
        }}

        onDateChange={date => {
          setShowDatePicker(false);

          if (date) {
            setNewTx(previous => ({
              ...previous,
              date,
            }));
          }
        }}

        onTimeChange={time => {
          setShowTimePicker(false);

          if (time) {
            setNewTx(previous => ({
              ...previous,
              time,
            }));
          }
        }}

        onSubmit={
          handleAddTransaction
        }

        onClose={() => {
          setShowDatePicker(false);
          setShowTimePicker(false);
          setIsModalVisible(false);
        }}
      />

    </SafeAreaView>
  );
}