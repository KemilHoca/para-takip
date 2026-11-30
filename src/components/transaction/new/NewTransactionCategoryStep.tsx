import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import type {
  AssetType,
  TransactionType,
} from '../../../types/transaction';

import {
  DIRECT_ASSET_EXPENSE_CATEGORIES,
  EXPENSE_CATEGORIES,
} from '../../../constants/categories';

interface NewTransactionCategoryStepProps {
  transactionType: TransactionType;
  assetType: AssetType;

  backgroundColor: string;
  textColor: string;
  borderColor: string;
  primaryColor: string;

  onSelect: (category: string) => void;
}

export default function NewTransactionCategoryStep({
  transactionType,
  assetType,

  backgroundColor,
  textColor,
  borderColor,
  primaryColor,

  onSelect,
}: NewTransactionCategoryStepProps) {
  const isExchangeAsset =
    assetType === 'gold' ||
    assetType === 'dollar';

  return (
    <View>
      <Text
        style={[
          styles.title,
          {
            color: textColor,
          },
        ]}
      >
        Kategori Seçin
      </Text>

      {transactionType === 'gider' ? (
        isExchangeAsset ? (
          <View>
            <View style={styles.centered}>
              <TouchableOpacity
                style={[
                  styles.specialButton,
                  {
                    backgroundColor,
                    borderColor: primaryColor,
                  },
                ]}
                onPress={() =>
                  onSelect('Bozdurma')
                }
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.specialText,
                    {
                      color: primaryColor,
                    },
                  ]}
                >
                  Yatırım Bozdurma (TL&apos;ye Çevir)
                </Text>
              </TouchableOpacity>
            </View>

            <Text
              style={[
                styles.subtitle,
                {
                  color: textColor,
                },
              ]}
            >
              veya {assetType === 'gold' ? 'altınla' : 'dolarla'} doğrudan ödeme
            </Text>

            <View style={styles.categoryGrid}>
              {DIRECT_ASSET_EXPENSE_CATEGORIES.map(
                category => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryButton,
                      {
                        backgroundColor,
                        borderColor,
                      },
                    ]}
                    onPress={() =>
                      onSelect(category)
                    }
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        {
                          color: textColor,
                        },
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </View>
          </View>
        ) : (
          <View style={styles.categoryGrid}>
            {EXPENSE_CATEGORIES.map(
              category => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    {
                      backgroundColor,
                      borderColor,
                    },
                  ]}
                  onPress={() =>
                    onSelect(category)
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      {
                        color: textColor,
                      },
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>
        )
      ) : (
        <View style={styles.centered}>
          <TouchableOpacity
            style={[
              styles.specialButton,
              {
                backgroundColor,
                borderColor,
              },
            ]}
            onPress={() =>
              onSelect('Giriş')
            }
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.specialText,
                {
                  color: textColor,
                },
              ]}
            >
              Standart Gelir
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },

  centered: {
    alignItems: 'center',
  },

  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 25,
    marginBottom: 15,
    opacity: 0.8,
  },

  specialButton: {
    width: '80%',

    padding: 20,

    borderWidth: 1,
    borderRadius: 15,

    alignItems: 'center',
  },

  specialText: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },

  categoryButton: {
    width: '45%',

    padding: 15,

    borderWidth: 1,
    borderRadius: 15,

    alignItems: 'center',

    marginBottom: 5,
  },

  categoryText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});