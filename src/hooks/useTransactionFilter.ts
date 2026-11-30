import { useMemo } from 'react';

import type {
  Transaction,
} from '../types/transaction';

import type {
  SortOption,
  FilterAssetType,
} from '../types/ui';

import {
  formatDate,
  getTransactionTime,
} from '../utils/date';

// Arama metnini Türkçe karakterlere duyarsız hâle getirir:
// "İstanbul", "istanbul", "ISTANBUL" birbirini bulur; "çiçek"
// aranırken "cicek" yazmak da yeterlidir.
// Standart toLowerCase "İ" harfini "i̇" (noktalı iki karakter)
// yapar; bu yüzden dönüşüm elle yapılır.
const TURKISH_FOLD: Record<string, string> = {
  ç: 'c',
  ğ: 'g',
  ı: 'i',
  ö: 'o',
  ş: 's',
  ü: 'u',
};

export const normalizeSearch = (text: string): string =>
  text
    .replace(/İ/g, 'i')
    .toLowerCase()
    .replace(/̇/g, '')
    .replace(/[çğıöşü]/g, char => TURKISH_FOLD[char]);

interface UseTransactionFilterParams {
  transactions: Transaction[];

  searchQuery: string;

  filterCats: string[];

  filterAssets: FilterAssetType[];

  filterDate: Date | null;

  sortOption: SortOption;
}

interface UseTransactionFilterResult {
  groupedTransactions: Record<
    string,
    Transaction[]
  >;

  sortedDates: string[];
}

export default function useTransactionFilter({
  transactions,

  searchQuery,

  filterCats,
  filterAssets,
  filterDate,

  sortOption,
}: UseTransactionFilterParams): UseTransactionFilterResult {
  return useMemo(() => {
    // Listedeki sıra, aynı dakikadaki işlemlerde hangisinin
    // sonra eklendiğini gösterir (önde olan daha yeni).
    const insertionOrder = new Map(
      transactions.map((transaction, index) => [
        transaction.id,
        index,
      ])
    );

    let filteredTransactions = [
      ...transactions,
    ];

    // ARAMA
    if (searchQuery) {
      const query = normalizeSearch(
        searchQuery.trim()
      );

      filteredTransactions =
        filteredTransactions.filter(
          transaction => {
            const searchableText = normalizeSearch(`
              ${transaction.txName || ''}
              ${transaction.category || ''}
              ${transaction.placeName || ''}
              ${transaction.description || ''}
              ${(transaction.products || [])
                .map(product => product.name)
                .join(' ')}
              ${transaction.amount}
            `);

            return searchableText.includes(
              query
            );
          }
        );
    }

    // KATEGORİ FİLTRESİ
    if (filterCats.length > 0) {
      filteredTransactions =
        filteredTransactions.filter(
          transaction =>
            filterCats.includes(
              transaction.category
            )
        );
    }

    // HESAP TÜRÜ FİLTRESİ
    if (filterAssets.length > 0) {
      filteredTransactions =
        filteredTransactions.filter(
          transaction =>
            filterAssets.includes(
              transaction.assetType
            )
        );
    }

    // TARİH FİLTRESİ
    if (filterDate) {
      const formattedFilterDate =
        formatDate(filterDate);

      filteredTransactions =
        filteredTransactions.filter(
          transaction =>
            transaction.date ===
            formattedFilterDate
        );
    }

    // TARİHE GÖRE GRUPLAMA
    const groupedTransactions: Record<
      string,
      Transaction[]
    > = {};

    filteredTransactions.forEach(
      transaction => {
        if (
          !groupedTransactions[
            transaction.date
          ]
        ) {
          groupedTransactions[
            transaction.date
          ] = [];
        }

        groupedTransactions[
          transaction.date
        ].push(transaction);
      }
    );

    // TARİHLERİ YENİDEN ESKİYE
    const sortedDates =
      Object.keys(
        groupedTransactions
      ).sort((a, b) => {
        const [d1, m1, y1] =
          a.split('.').map(Number);

        const [d2, m2, y2] =
          b.split('.').map(Number);

        return (
          new Date(
            y2,
            m2 - 1,
            d2
          ).getTime() -
          new Date(
            y1,
            m1 - 1,
            d1
          ).getTime()
        );
      });

    // HER GÜNÜN İÇİNDE SIRALAMA
    sortedDates.forEach(date => {
      groupedTransactions[date].sort(
        (a, b) => {
          if (
            sortOption === 'default'
          ) {
            return (
              getTransactionTime(b) -
                getTransactionTime(a) ||
              (insertionOrder.get(a.id) ?? 0) -
                (insertionOrder.get(b.id) ?? 0)
            );
          }

          if (
            sortOption === 'cat_az'
          ) {
            return (
              a.category || ''
            ).localeCompare(
              b.category || '',
              'tr-TR'
            );
          }

          if (
            sortOption === 'cat_za'
          ) {
            return (
              b.category || ''
            ).localeCompare(
              a.category || '',
              'tr-TR'
            );
          }

          if (
            sortOption === 'name_az'
          ) {
            return (
              a.txName || ''
            ).localeCompare(
              b.txName || '',
              'tr-TR'
            );
          }

          if (
            sortOption === 'name_za'
          ) {
            return (
              b.txName || ''
            ).localeCompare(
              a.txName || '',
              'tr-TR'
            );
          }

          return 0;
        }
      );
    });

    return {
      groupedTransactions,
      sortedDates,
    };
  }, [
    transactions,
    searchQuery,
    filterCats,
    filterAssets,
    filterDate,
    sortOption,
  ]);
}