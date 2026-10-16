import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { Transaction } from '../../types/transaction';
import type { Assets } from '../../types/assets';

import {
  formatAmount,
  formatAssetAmount,
} from '../../utils/currency';

interface TransactionCardProps {
  transaction: Transaction;
  assets: Assets;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  subTextColor: string;
  primaryColor: string;

  onPress: () => void;
}

export default function TransactionCard({
  transaction,
  assets,

  backgroundColor,
  cardColor,
  textColor,
  subTextColor,
  primaryColor,

  onPress,
}: TransactionCardProps) {
  const renderIcon = () => {
    if (
      transaction.category === 'Aktarım' ||
      transaction.category === 'Cüzdan Transferi'
    ) {
      return (
        <Ionicons
          name="swap-vertical"
          size={24}
          color={textColor}
        />
      );
    }

    if (transaction.category === 'Bozdurma') {
      return (
        <Ionicons
          name="swap-horizontal"
          size={24}
          color={textColor}
        />
      );
    }

    if (
      transaction.category === 'Giriş' ||
      transaction.type === 'gelir'
    ) {
      const symbol =
        transaction.assetType === 'gold'
          ? 'Au'
          : transaction.assetType === 'dollar'
            ? '$'
            : '₺';

      return (
        <Text
          style={[
            styles.incomeIcon,
            { color: primaryColor },
          ]}
        >
          +{symbol}
        </Text>
      );
    }

    if (transaction.category === 'Yatırım') {
      return (
        <Ionicons
          name="trending-up"
          size={24}
          color={textColor}
        />
      );
    }

    if (transaction.category === 'Market') {
      return (
        <Ionicons
          name="cart"
          size={24}
          color={textColor}
        />
      );
    }

    if (transaction.category === 'Giyim') {
      return (
        <Ionicons
          name="shirt"
          size={24}
          color={textColor}
        />
      );
    }

    if (transaction.category === 'Restoran') {
      return (
        <Ionicons
          name="restaurant"
          size={24}
          color={textColor}
        />
      );
    }

    if (transaction.category === 'Abonelik') {
      return (
        <Ionicons
          name="card"
          size={24}
          color={textColor}
        />
      );
    }

    if (
      transaction.category ===
      'Online Alışveriş'
    ) {
      return (
        <Ionicons
          name="globe"
          size={24}
          color={textColor}
        />
      );
    }

    if (transaction.category === 'Fatura') {
      return (
        <Ionicons
          name="document-text"
          size={24}
          color={textColor}
        />
      );
    }

    if (transaction.category === 'Diğer') {
      return (
        <Ionicons
          name="grid"
          size={24}
          color={textColor}
        />
      );
    }

    return (
      <Ionicons
        name="pricetag"
        size={24}
        color={textColor}
      />
    );
  };

  const getAccountName = () => {
    if (
      transaction.assetType === 'bank' &&
      transaction.selectedBankId
    ) {
      const bank = assets.banks.find(
        item =>
          item.id ===
          transaction.selectedBankId
      );

      return bank?.name || 'Banka';
    }

    switch (transaction.assetType) {
      case 'cash':
        return 'Nakit';

      case 'gold':
        return 'Altın';

      case 'dollar':
        return 'Dolar';

      default:
        return transaction.assetType;
    }
  };

  const getFormattedAmount = () => {
    if (transaction.assetType === 'gold') {
      return `${formatAssetAmount(
        transaction.amount
      )} Gr`;
    }

    if (transaction.assetType === 'dollar') {
      return `$${formatAssetAmount(
        transaction.amount
      )}`;
    }

    return `₺${formatAmount(
      transaction.amount
    )}`;
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: cardColor },
        ]}
      >
        {renderIcon()}
      </View>

      <View style={styles.info}>
        <Text
          style={[
            styles.title,
            { color: textColor },
          ]}
        >
          {transaction.txName ||
            transaction.category}
        </Text>

        <Text
          style={[
            styles.details,
            { color: subTextColor },
          ]}
        >
          {getAccountName()} •{' '}
          {transaction.category} •{' '}
          {transaction.time}
        </Text>
      </View>

      <Text
        style={[
          styles.amount,
          {
            color:
              transaction.type === 'gider'
                ? '#FF6B6B'
                : primaryColor,
          },
        ]}
      >
        {transaction.type === 'gider'
          ? '-'
          : '+'}
        {getFormattedAmount()}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',

    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },

  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 12,

    justifyContent: 'center',
    alignItems: 'center',

    marginRight: 15,
  },

  info: {
    flex: 1,
  },

  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  details: {
    fontSize: 12,
    marginTop: 3,
  },

  amount: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  incomeIcon: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});