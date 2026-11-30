import React from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';

import type { NewTransactionForm } from '../../../types/transactionForm';
import { amountUnitLabel } from '../../../utils/currency';

interface NewTransactionStandardDetailsProps {
  form: NewTransactionForm;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;

  onChange: (
    form: NewTransactionForm
  ) => void;
}

export default function NewTransactionStandardDetails({
  form,

  backgroundColor,
  textColor,
  subTextColor,

  onChange,
}: NewTransactionStandardDetailsProps) {
  return (
    <View>
      {/* İŞLEM ADI */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        İşlem Adı *
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholder="Örn: Maaş, Elektrik Faturası"
        placeholderTextColor={subTextColor}
        value={form.txName}
        onChangeText={text =>
          onChange({
            ...form,
            txName: text,
          })
        }
      />

      {/* AÇIKLAMA */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Açıklama (Opsiyonel)
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholder="İsteğe bağlı notunuz"
        placeholderTextColor={subTextColor}
        value={form.description}
        onChangeText={text =>
          onChange({
            ...form,
            description: text,
          })
        }
      />

      {/* TUTAR */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Tutar ({amountUnitLabel(form.assetType)}) *
      </Text>

      <TextInput
        style={[
          styles.amountInput,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        keyboardType="numeric"
        placeholder="0,00 (Kuruş için virgül)"
        placeholderTextColor={subTextColor}
        value={form.amount}
        onChangeText={text =>
          onChange({
            ...form,
            amount: text,
          })
        }
      />
    </View>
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

  amountInput: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
});