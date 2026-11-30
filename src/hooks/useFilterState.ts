import { useState } from 'react';

import type { FilterAssetType, SortOption } from '../types/ui';

const toggleItem = <T,>(list: T[], item: T): T[] =>
  list.includes(item)
    ? list.filter(value => value !== item)
    : [...list, item];

// İşlem listesinin arama, filtre ve sıralama durumunu yönetir.
// Filtre penceresindeki seçimler önce "taslak" olarak tutulur ve
// yalnızca "Uygula"ya basılınca listeye yansır.
export default function useFilterState() {
  const [searchQuery, setSearchQuery] = useState('');

  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [filterCats, setFilterCats] = useState<string[]>([]);
  const [filterAssets, setFilterAssets] = useState<FilterAssetType[]>([]);
  const [filterDate, setFilterDate] = useState<Date | null>(null);

  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [showFilterDatePicker, setShowFilterDatePicker] = useState(false);

  const [draftSort, setDraftSort] = useState<SortOption>('default');
  const [draftCats, setDraftCats] = useState<string[]>([]);
  const [draftAssets, setDraftAssets] = useState<FilterAssetType[]>([]);
  const [draftDate, setDraftDate] = useState<Date | null>(null);

  const openFilterModal = () => {
    setDraftSort(sortOption);
    setDraftCats([...filterCats]);
    setDraftAssets([...filterAssets]);
    setDraftDate(filterDate);
    setIsFilterModalVisible(true);
  };

  const closeFilterModal = () => {
    setShowFilterDatePicker(false);
    setIsFilterModalVisible(false);
  };

  const applyFilters = () => {
    setSortOption(draftSort);
    setFilterCats([...draftCats]);
    setFilterAssets([...draftAssets]);
    setFilterDate(draftDate);
    setIsFilterModalVisible(false);
  };

  // Arama ve filtreler sıfırlanır; sıralama bir filtre değildir,
  // listeyi daraltmadığı için korunur.
  const clearAll = () => {
    setSearchQuery('');
    setFilterCats([]);
    setFilterAssets([]);
    setFilterDate(null);
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    filterCats.length > 0 ||
    filterAssets.length > 0 ||
    filterDate !== null;

  return {
    searchQuery,
    setSearchQuery,

    // Listeye uygulanan değerler
    applied: {
      sortOption,
      filterCats,
      filterAssets,
      filterDate,
    },

    // Filtre penceresi
    isFilterModalVisible,
    showFilterDatePicker,
    draft: {
      sortOption: draftSort,
      filterCats: draftCats,
      filterAssets: draftAssets,
      filterDate: draftDate,
    },

    hasActiveFilters,
    clearAll,

    openFilterModal,
    closeFilterModal,
    applyFilters,

    setDraftSort,
    toggleDraftAsset: (type: FilterAssetType) =>
      setDraftAssets(previous => toggleItem(previous, type)),
    toggleDraftCategory: (category: string) =>
      setDraftCats(previous => toggleItem(previous, category)),
    clearDraftDate: () => setDraftDate(null),
    openFilterDatePicker: () => setShowFilterDatePicker(true),
    onDraftDateChange: (date: Date | undefined) => {
      setShowFilterDatePicker(false);

      if (date) {
        setDraftDate(date);
      }
    },
  };
}
