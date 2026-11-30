import type {
  NewTransactionForm,
} from '../types/transactionForm';

import type {
  WalletSetupForm,
} from '../types/walletForm';

import type {
  CrossWalletTransferForm,
} from '../types/transferForm';

export const createInitialTransactionForm =
  (): NewTransactionForm => {
    const now = new Date();

    return {
      type: 'gider',

      assetType: 'cash',
      selectedBankId: null,

      category: '',

      txName: '',
      description: '',
      placeName: '',

      products: [
        {
          id: 'p1',
          name: '',
          price: '',
        },
      ],

      amount: '',

      exchangedTL: '',
      exchangeTarget: 'cash',
      exchangePlace: '',

      investTarget: 'gold',
      investAmount: '',
      investPlace: '',

      transferFrom: 'cash',
      transferTo: null,

      date: now,
      time: now,
    };
  };

export const createInitialWalletSetupForm =
  (): WalletSetupForm => ({
    name: '',

    cash: '',
    goldGrams: '',
    dollar: '',

    banks: [],

    profilePic: 'person',
  });

export const createInitialCrossWalletTransferForm =
  (): CrossWalletTransferForm => ({
    targetWalletId: null,

    fromAsset: 'cash',
    fromBankId: null,

    toAsset: 'cash',
    toBankId: null,

    date: new Date(),

    amount: '',
    description: '',
  });