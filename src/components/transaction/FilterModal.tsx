import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import DateTimePicker from '@react-native-community/datetimepicker';

import type {
  SortOption,
  FilterAssetType,
} from '../../types/ui';

import { EXPENSE_CATEGORIES } from '../../constants/categories';
import { formatDate } from '../../utils/date';

interface FilterModalProps {
  visible: boolean;

  sortOption: SortOption;
  filterCats: string[];
  filterAssets: FilterAssetType[];
  filterDate: Date | null;

  showDatePicker: boolean;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onClose: () => void;

  onSortChange: (
    option: SortOption
  ) => void;

  onToggleCategory: (
    category: string
  ) => void;

  onToggleAsset: (
    assetType: FilterAssetType
  ) => void;

  onClearDate: () => void;
  onOpenDatePicker: () => void;

  onDateChange: (
    date: Date | undefined
  ) => void;

  onApply: () => void;
}

const SORT_OPTIONS: {
  id: SortOption;
  label: string;
}[] = [
  {
    id: 'default',
    label: 'Varsayılan (Saat)',
  },
  {
    id: 'cat_az',
    label: 'Kategori (A-Z)',
  },
  {
    id: 'cat_za',
    label: 'Kategori (Z-A)',
  },
  {
    id: 'name_az',
    label: 'Ad (A-Z)',
  },
  {
    id: 'name_za',
    label: 'Ad (Z-A)',
  },
];

const ASSET_TYPES: FilterAssetType[] = [
  'cash',
  'bank',
  'gold',
  'dollar',
];

const FILTER_CATEGORIES = [
  ...EXPENSE_CATEGORIES,
  'Giriş',
  'Aktarım',
  'Bozdurma',
];

export default function FilterModal({
  visible,

  sortOption,
  filterCats,
  filterAssets,
  filterDate,

  showDatePicker,

  backgroundColor,
  cardColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onClose,

  onSortChange,
  onToggleCategory,
  onToggleAsset,

  onClearDate,
  onOpenDatePicker,
  onDateChange,

  onApply,
}: FilterModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: cardColor,
            },
          ]}
        >
          {/* ÜST BAR */}
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                {
                  color: textColor,
                },
              ]}
            >
              Sıralama ve Filtreleme
            </Text>

            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Ionicons
                name="close"
                size={28}
                color={textColor}
              />
            </TouchableOpacity>
          </View>

          {/* SIRALAMA */}
          <Text
            style={[
              styles.sectionTitle,
              {
                color: subTextColor,
              },
            ]}
          >
            Sıralama
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalList}
          >
            {SORT_OPTIONS.map(option => {
              const isSelected =
                sortOption === option.id;

              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor,
                      borderColor: isSelected
                        ? primaryColor
                        : borderColor,
                    },
                  ]}
                  onPress={() =>
                    onSortChange(option.id)
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={{
                      color: isSelected
                        ? primaryColor
                        : textColor,
                    }}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* TARİH */}
          <Text
            style={[
              styles.sectionTitle,
              {
                color: subTextColor,
              },
            ]}
          >
            Tarihe Git
          </Text>

          <TouchableOpacity
            style={[
              styles.dateButton,
              {
                backgroundColor,
                borderColor: filterDate
                  ? primaryColor
                  : borderColor,
              },
            ]}
            onPress={() => {
              if (filterDate) {
                onClearDate();
              } else {
                onOpenDatePicker();
              }
            }}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.dateText,
                {
                  color: filterDate
                    ? primaryColor
                    : textColor,
                },
              ]}
            >
              {filterDate
                ? `Seçili: ${formatDate(
                    filterDate
                  )} (Temizle)`
                : '🗓️ Tarih Seçin'}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={
                filterDate ||
                new Date()
              }
              mode="date"
              display="default"
              onChange={(event, date) => {
                if (event.type === 'dismissed') {
                  onDateChange(undefined);
                  return;
                }
                onDateChange(date);
              }}
            />
          )}

          {/* HESAP TÜRÜ */}
          <Text
            style={[
              styles.sectionTitle,
              {
                color: subTextColor,
              },
            ]}
          >
            Hesap Türüne Göre Filtrele
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalList}
          >
            {ASSET_TYPES.map(type => {
              const isSelected =
                filterAssets.includes(type);

              return (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor,
                      borderColor: isSelected
                        ? primaryColor
                        : borderColor,
                    },
                  ]}
                  onPress={() =>
                    onToggleAsset(type)
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={{
                      color: isSelected
                        ? primaryColor
                        : textColor,
                    }}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* KATEGORİ */}
          <Text
            style={[
              styles.sectionTitle,
              {
                color: subTextColor,
              },
            ]}
          >
            Kategoriye Göre Filtrele
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalList}
          >
            {FILTER_CATEGORIES.map(
              category => {
                const isSelected =
                  filterCats.includes(
                    category
                  );

                return (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.optionButton,
                      {
                        backgroundColor,
                        borderColor:
                          isSelected
                            ? primaryColor
                            : borderColor,
                      },
                    ]}
                    onPress={() =>
                      onToggleCategory(
                        category
                      )
                    }
                    activeOpacity={0.7}
                  >
                    <Text
                      style={{
                        color: isSelected
                          ? primaryColor
                          : textColor,
                      }}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                );
              }
            )}
          </ScrollView>

          {/* UYGULA */}
          <TouchableOpacity
            style={[
              styles.applyButton,
              {
                backgroundColor:
                  primaryColor,
              },
            ]}
            onPress={onApply}
            activeOpacity={0.7}
          >
            <Text style={styles.applyText}>
              Uygula
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor:
      'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },

  container: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },

  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },

  horizontalList: {
    marginBottom: 20,
    maxHeight: 50,
  },

  optionButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
  },

  dateButton: {
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    marginBottom: 20,
    alignItems: 'center',
  },

  dateText: {
    fontWeight: 'bold',
  },

  applyButton: {
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  applyText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});