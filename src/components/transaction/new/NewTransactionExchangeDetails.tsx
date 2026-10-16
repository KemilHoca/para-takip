import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

import type { Assets } from '../../../types/assets';
import type { NewTransactionForm } from '../../../types/transactionForm';

interface NewTransactionExchangeDetailsProps {
  form: NewTransactionForm;
  assets: Assets;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onChange: (
    form: NewTransactionForm
  ) => void;
}

export default function NewTransactionExchangeDetails({
  form,
  assets,

  backgroundColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onChange,
}: NewTransactionExchangeDetailsProps) {
  return (
    <View>
      {/* BOZDURULAN MİKTAR */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Bozdurulan Miktar (
        {form.assetType === 'gold'
          ? 'Gram'
          : '$'}
        )
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        keyboardType="numeric"
        placeholder="Örn: 10,5"
        placeholderTextColor={subTextColor}
        value={form.amount}
        onChangeText={text =>
          onChange({
            ...form,
            amount: text,
          })
        }
      />

      {/* ELE GEÇEN TL */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Ele Geçen Toplam TL
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        keyboardType="numeric"
        placeholder="0,00"
        placeholderTextColor={subTextColor}
        value={form.exchangedTL}
        onChangeText={text =>
          onChange({
            ...form,
            exchangedTL: text,
          })
        }
      />

      {/* İŞLEM YERİ */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Kuyumcu/Dövizci Adı
      </Text>

      <TextInput
        style={[
          styles.placeInput,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholder="Örn: Merkez Döviz"
        placeholderTextColor={subTextColor}
        value={form.exchangePlace}
        onChangeText={text =>
          onChange({
            ...form,
            exchangePlace: text,
          })
        }
      />

      {/* TL'NİN GİDECEĞİ HESAP */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Ele Geçen TL Nereye Eklensin?
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.accountList}
      >
        <AccountOption
          label="Nakit"
          selected={
            form.exchangeTarget === 'cash'
          }
          backgroundColor={backgroundColor}
          textColor={textColor}
          borderColor={borderColor}
          primaryColor={primaryColor}
          onPress={() =>
            onChange({
              ...form,
              exchangeTarget: 'cash',
            })
          }
        />

        {assets.banks.map(bank => (
          <AccountOption
            key={bank.id}
            label={bank.name}
            selected={
              form.exchangeTarget === bank.id
            }
            backgroundColor={backgroundColor}
            textColor={textColor}
            borderColor={borderColor}
            primaryColor={primaryColor}
            onPress={() =>
              onChange({
                ...form,
                exchangeTarget: bank.id,
              })
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

interface AccountOptionProps {
  label: string;
  selected: boolean;

  backgroundColor: string;
  textColor: string;
  borderColor: string;
  primaryColor: string;

  onPress: () => void;
}

function AccountOption({
  label,
  selected,

  backgroundColor,
  textColor,
  borderColor,
  primaryColor,

  onPress,
}: AccountOptionProps) {
  return (
    <TouchableOpacity
      style={[
        styles.accountButton,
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
  label: {
    marginBottom: 5,
  },

  input: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  placeInput: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },

  accountList: {
    marginBottom: 20,
  },

  accountButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,

    borderRadius: 15,
    marginRight: 10,

    borderWidth: 1,
  },
});