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
                Yatırım Bozdurma
              </Text>
            </TouchableOpacity>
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