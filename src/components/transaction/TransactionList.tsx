import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { Assets } from '../../types/assets';
import type { Transaction } from '../../types/transaction';

import TransactionCard from './TransactionCard';

interface TransactionListProps {
  groupedTransactions: Record<
    string,
    Transaction[]
  >;

  sortedDates: string[];

  assets: Assets;

  searchQuery: string;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  subTextColor: string;
  primaryColor: string;

  onSearchChange: (text: string) => void;
  onClearSearch: () => void;
  onFilterPress: () => void;

  onTransactionPress: (
    transaction: Transaction
  ) => void;
}

export default function TransactionList({
  groupedTransactions,
  sortedDates,

  assets,

  searchQuery,

  backgroundColor,
  cardColor,
  textColor,
  subTextColor,
  primaryColor,

  onSearchChange,
  onClearSearch,
  onFilterPress,
  onTransactionPress,
}: TransactionListProps) {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: cardColor,
        },
      ]}
    >
      {/* BAŞLIK */}
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            {
              color: textColor,
            },
          ]}
        >
          Son İşlemler
        </Text>

        <TouchableOpacity
          onPress={onFilterPress}
          activeOpacity={0.7}
        >
          <Ionicons
            name="filter"
            size={24}
            color={primaryColor}
          />
        </TouchableOpacity>
      </View>

      {/* ARAMA */}
      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor,
          },
        ]}
      >
        <Ionicons
          name="search"
          size={20}
          color={subTextColor}
        />

        <TextInput
          style={[
            styles.searchInput,
            {
              color: textColor,
            },
          ]}
          placeholder="İşlem Adı veya Kategori Ara..."
          placeholderTextColor={subTextColor}
          value={searchQuery}
          onChangeText={onSearchChange}
        />

        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={onClearSearch}
            activeOpacity={0.7}
          >
            <Ionicons
              name="close-circle"
              size={20}
              color={subTextColor}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* İŞLEM LİSTESİ */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.scrollContent
        }
      >
        {sortedDates.length === 0 ? (
          <Text
            style={[
              styles.emptyText,
              {
                color: subTextColor,
              },
            ]}
          >
            İşlem bulunamadı.
          </Text>
        ) : (
          sortedDates.map(date => (
            <View key={date}>
              <Text
                style={[
                  styles.dateTitle,
                  {
                    color: primaryColor,
                  },
                ]}
              >
                {date}
              </Text>

              {groupedTransactions[
                date
              ].map(transaction => (
                <TransactionCard
                  key={transaction.id}
                  transaction={
                    transaction
                  }
                  assets={assets}
                  backgroundColor={
                    backgroundColor
                  }
                  cardColor={cardColor}
                  textColor={textColor}
                  subTextColor={
                    subTextColor
                  }
                  primaryColor={
                    primaryColor
                  }
                  onPress={() =>
                    onTransactionPress(
                      transaction
                    )
                  }
                />
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,

    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,

    padding: 20,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    marginBottom: 15,
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',

    borderRadius: 15,
    paddingHorizontal: 15,

    marginBottom: 15,
  },

  searchInput: {
    flex: 1,
    padding: 15,
  },

  scrollContent: {
    paddingBottom: 40,
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 30,
  },

  dateTitle: {
    fontSize: 14,
    fontWeight: 'bold',

    marginTop: 10,
    marginBottom: 10,
  },
});