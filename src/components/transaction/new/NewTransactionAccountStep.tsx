import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import type { Assets } from '../../../types/assets';
import type {
  AssetType,
  TransactionType,
} from '../../../types/transaction';

interface NewTransactionAccountStepProps {
  transactionType: TransactionType;
  assets: Assets;

  backgroundColor: string;
  textColor: string;
  borderColor: string;

  onSelect: (
    assetType: AssetType,
    selectedBankId: string | null
  ) => void;
}

export default function NewTransactionAccountStep({
  transactionType,
  assets,

  backgroundColor,
  textColor,
  borderColor,

  onSelect,
}: NewTransactionAccountStepProps) {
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
        Hangi Hesaptan?
      </Text>

      <View style={styles.accountGrid}>
        {/* NAKİT */}
        <AccountButton
          label="Nakit"
          backgroundColor={backgroundColor}
          textColor={textColor}
          borderColor={borderColor}
          onPress={() =>
            onSelect('cash', null)
          }
        />

        {/* BANKALAR */}
        {assets.banks.map(bank => (
          <AccountButton
            key={bank.id}
            label={bank.name}
            backgroundColor={backgroundColor}
            textColor={textColor}
            borderColor={borderColor}
            onPress={() =>
              onSelect(
                'bank',
                bank.id
              )
            }
          />
        ))}

        {/* ALTIN / DOLAR
            Sadece gider işlemlerinde */}
        {transactionType === 'gider' && (
          <>
            <AccountButton
              label="Altın"
              backgroundColor={
                backgroundColor
              }
              textColor={textColor}
              borderColor={borderColor}
              onPress={() =>
                onSelect('gold', null)
              }
            />

            <AccountButton
              label="Dolar"
              backgroundColor={
                backgroundColor
              }
              textColor={textColor}
              borderColor={borderColor}
              onPress={() =>
                onSelect(
                  'dollar',
                  null
                )
              }
            />
          </>
        )}
      </View>
    </View>
  );
}

interface AccountButtonProps {
  label: string;

  backgroundColor: string;
  textColor: string;
  borderColor: string;

  onPress: () => void;
}

function AccountButton({
  label,

  backgroundColor,
  textColor,
  borderColor,

  onPress,
}: AccountButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.accountButton,
        {
          backgroundColor,
          borderColor,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.accountText,
          {
            color: textColor,
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },

  accountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },

  accountButton: {
    width: '45%',

    padding: 20,

    borderWidth: 1,
    borderRadius: 15,

    alignItems: 'center',

    marginBottom: 10,
  },

  accountText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});