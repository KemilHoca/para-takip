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
} from '../utils/date';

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
    let filteredTransactions = [
      ...transactions,
    ];

    // ARAMA
    if (searchQuery) {
      const query =
        searchQuery.toLowerCase();

      filteredTransactions =
        filteredTransactions.filter(
          transaction => {
            const searchableText = `
              ${transaction.txName || ''}
              ${transaction.category || ''}
              ${transaction.placeName || ''}
              ${transaction.description || ''}
              ${transaction.amount}
            `.toLowerCase();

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
            return b.time.localeCompare(
              a.time
            );
          }

          if (
            sortOption === 'cat_az'
          ) {
            return (
              a.category || ''
            ).localeCompare(
              b.category || ''
            );
          }

          if (
            sortOption === 'cat_za'
          ) {
            return (
              b.category || ''
            ).localeCompare(
              a.category || ''
            );
          }

          if (
            sortOption === 'name_az'
          ) {
            return (
              a.txName || ''
            ).localeCompare(
              b.txName || ''
            );
          }

          if (
            sortOption === 'name_za'
          ) {
            return (
              b.txName || ''
            ).localeCompare(
              a.txName || ''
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