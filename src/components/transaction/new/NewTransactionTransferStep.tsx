import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

import type { Assets } from '../../../types/assets';

interface NewTransactionTransferStepProps {
  assets: Assets;

  transferFrom: string;
  transferTo: string | null;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onFromChange: (
    accountId: string
  ) => void;

  onToChange: (
    accountId: string
  ) => void;

  onContinue: () => void;
}

export default function NewTransactionTransferStep({
  assets,

  transferFrom,
  transferTo,

  backgroundColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onFromChange,
  onToChange,
  onContinue,
}: NewTransactionTransferStepProps) {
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
        Aktarım Yönü
      </Text>

      {/* ÇIKIŞ HESABI */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Çıkış Yapılacak Hesap
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sourceList}
      >
        <TransferOption
          label="Nakit"
          selected={
            transferFrom === 'cash'
          }
          backgroundColor={
            backgroundColor
          }
          textColor={textColor}
          borderColor={borderColor}
          primaryColor={primaryColor}
          onPress={() =>
            onFromChange('cash')
          }
        />

        {assets.banks.map(bank => (
          <TransferOption
            key={bank.id}
            label={bank.name}
            selected={
              transferFrom === bank.id
            }
            backgroundColor={
              backgroundColor
            }
            textColor={textColor}
            borderColor={borderColor}
            primaryColor={primaryColor}
            onPress={() =>
              onFromChange(bank.id)
            }
          />
        ))}
      </ScrollView>

      {/* GİRİŞ HESABI */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Giriş Yapılacak Hesap
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.targetList}
      >
        <TransferOption
          label="Nakit"
          selected={
            transferTo === 'cash'
          }
          backgroundColor={
            backgroundColor
          }
          textColor={textColor}
          borderColor={borderColor}
          primaryColor={primaryColor}
          onPress={() =>
            onToChange('cash')
          }
        />

        {assets.banks.map(bank => (
          <TransferOption
            key={bank.id}
            label={bank.name}
            selected={
              transferTo === bank.id
            }
            backgroundColor={
              backgroundColor
            }
            textColor={textColor}
            borderColor={borderColor}
            primaryColor={primaryColor}
            onPress={() =>
              onToChange(bank.id)
            }
          />
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.continueButton,
          {
            backgroundColor:
              primaryColor,
          },
        ]}
        onPress={onContinue}
        activeOpacity={0.7}
      >
        <Text style={styles.continueText}>
          Devam Et
        </Text>
      </TouchableOpacity>
    </View>
  );
}

interface TransferOptionProps {
  label: string;
  selected: boolean;

  backgroundColor: string;
  textColor: string;
  borderColor: string;
  primaryColor: string;

  onPress: () => void;
}

function TransferOption({
  label,
  selected,

  backgroundColor,
  textColor,
  borderColor,
  primaryColor,

  onPress,
}: TransferOptionProps) {
  return (
    <TouchableOpacity
      style={[
        styles.optionButton,
        {
          backgroundColor,
          borderColor: selected
            ? primaryColor
            : borderColor,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text
        style={{
          color: selected
            ? primaryColor
            : textColor,
        }}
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

  label: {
    marginBottom: 8,
  },

  sourceList: {
    marginBottom: 15,
  },

  targetList: {
    marginBottom: 25,
  },

  optionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,

    borderRadius: 20,
    marginRight: 10,

    borderWidth: 1,
  },

  continueButton: {
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  continueText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});