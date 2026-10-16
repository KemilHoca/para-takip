import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import type { NewTransactionForm } from '../../../types/transactionForm';

interface NewTransactionInvestmentDetailsProps {
  form: NewTransactionForm;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onChange: (
    form: NewTransactionForm
  ) => void;
}

export default function NewTransactionInvestmentDetails({
  form,

  backgroundColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onChange,
}: NewTransactionInvestmentDetailsProps) {
  return (
    <View>
      {/* YATIRIM TÜRÜ */}
      <View style={styles.targetRow}>
        <TouchableOpacity
          style={[
            styles.targetButton,
            styles.leftTargetButton,
            {
              backgroundColor,
              borderColor:
                form.investTarget === 'gold'
                  ? primaryColor
                  : borderColor,
            },
          ]}
          onPress={() =>
            onChange({
              ...form,
              investTarget: 'gold',
            })
          }
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.targetText,
              {
                color: textColor,
              },
            ]}
          >
            Altın Al
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.targetButton,
            styles.rightTargetButton,
            {
              backgroundColor,
              borderColor:
                form.investTarget === 'dollar'
                  ? primaryColor
                  : borderColor,
            },
          ]}
          onPress={() =>
            onChange({
              ...form,
              investTarget: 'dollar',
            })
          }
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.targetText,
              {
                color: textColor,
              },
            ]}
          >
            Dolar Al
          </Text>
        </TouchableOpacity>
      </View>

      {/* ALINAN MİKTAR */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Alınan Miktar (
        {form.investTarget === 'gold'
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
        placeholder="Örn: 5,25"
        placeholderTextColor={subTextColor}
        value={form.investAmount}
        onChangeText={text =>
          onChange({
            ...form,
            investAmount: text,
          })
        }
      />

      {/* HARCANAN TL */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Harcanan Tutar (TL)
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
        value={form.amount}
        onChangeText={text =>
          onChange({
            ...form,
            amount: text,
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
        İşlem Yeri
      </Text>

      <TextInput
        style={[
          styles.placeInput,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholderTextColor={subTextColor}
        value={form.investPlace}
        onChangeText={text =>
          onChange({
            ...form,
            investPlace: text,
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  targetRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },

  targetButton: {
    flex: 1,
    padding: 15,

    borderRadius: 10,
    borderWidth: 1,
  },

  leftTargetButton: {
    marginRight: 5,
  },

  rightTargetButton: {
    marginLeft: 5,
  },

  targetText: {
    textAlign: 'center',
  },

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
    marginBottom: 20,
  },
});