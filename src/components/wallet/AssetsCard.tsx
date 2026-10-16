import React, { useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { Assets } from '../../types/assets';

import {
  formatAmount,
  formatAssetAmount,
} from '../../utils/currency';

interface AssetsCardProps {
  assets: Assets;

  cardColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;
}

export default function AssetsCard({
  assets,
  cardColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,
}: AssetsCardProps) {
  const [showAssets, setShowAssets] =
    useState(false);

  const [showBanksList, setShowBanksList] =
    useState(false);

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={styles.headerButton}
        onPress={() =>
          setShowAssets(previous => !previous)
        }
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.headerText,
            { color: primaryColor },
          ]}
        >
          Tüm Varlıklarım
        </Text>

        <Ionicons
          name={
            showAssets
              ? 'chevron-up'
              : 'chevron-down'
          }
          size={20}
          color={primaryColor}
        />
      </TouchableOpacity>

      {showAssets && (
        <View
          style={[
            styles.card,
            { backgroundColor: cardColor },
          ]}
        >
          {/* NAKİT */}
          <View style={styles.assetRow}>
            <Text
              style={[
                styles.assetLabel,
                { color: subTextColor },
              ]}
            >
              <Ionicons
                name="cash"
                size={16}
              />{' '}
              Nakit:
            </Text>

            <Text
              style={[
                styles.assetValue,
                { color: textColor },
              ]}
            >
              ₺{formatAmount(assets.cash)}
            </Text>
          </View>

          {/* BANKALAR */}
          <TouchableOpacity
            style={styles.bankHeader}
            onPress={() =>
              setShowBanksList(
                previous => !previous
              )
            }
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.bankHeaderText,
                { color: primaryColor },
              ]}
            >
              <Ionicons
                name="card"
                size={16}
              />{' '}
              Bankalar{' '}
              <Ionicons
                name={
                  showBanksList
                    ? 'chevron-up'
                    : 'chevron-down'
                }
                size={14}
              />
            </Text>
          </TouchableOpacity>

          {showBanksList &&
            assets.banks.map(bank => (
              <View
                key={bank.id}
                style={[
                  styles.bankRow,
                  {
                    borderBottomColor:
                      borderColor,
                  },
                ]}
              >
                <Text
                  style={{
                    color: subTextColor,
                  }}
                >
                  - {bank.name}
                </Text>

                <Text
                  style={[
                    styles.assetValue,
                    { color: textColor },
                  ]}
                >
                  ₺{formatAmount(bank.amount)}
                </Text>
              </View>
            ))}

          {/* ALTIN */}
          <View style={styles.goldRow}>
            <Text
              style={[
                styles.assetLabel,
                { color: subTextColor },
              ]}
            >
              <Ionicons
                name="analytics"
                size={16}
              />{' '}
              Altın:
            </Text>

            <Text
              style={[
                styles.assetValue,
                { color: textColor },
              ]}
            >
              {formatAssetAmount(
                assets.goldGrams
              )}{' '}
              Gr
            </Text>
          </View>

          {/* DOLAR */}
          <View style={styles.assetRow}>
            <Text
              style={[
                styles.assetLabel,
                { color: subTextColor },
              ]}
            >
              <Ionicons
                name="logo-usd"
                size={16}
              />{' '}
              Dolar:
            </Text>

            <Text
              style={[
                styles.assetValue,
                { color: textColor },
              ]}
            >
              $
              {formatAssetAmount(
                assets.dollar
              )}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },

  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },

  headerText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 5,
  },

  card: {
    borderRadius: 15,
    padding: 15,
    marginTop: 10,
  },

  assetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },

  assetLabel: {
    fontWeight: 'bold',
  },

  assetValue: {
    fontWeight: 'bold',
  },

  bankHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    marginTop: 10,
  },

  bankHeaderText: {
    fontWeight: 'bold',
  },

  bankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    paddingLeft: 20,
    borderBottomWidth: 1,
  },

  goldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    marginTop: 10,
  },
});