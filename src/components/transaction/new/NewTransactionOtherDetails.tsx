import React from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';

import type { NewTransactionForm } from '../../../types/transactionForm';
import { amountUnitLabel } from '../../../utils/currency';

interface NewTransactionOtherDetailsProps {
  form: NewTransactionForm;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;

  onChange: (
    form: NewTransactionForm
  ) => void;
}

export default function NewTransactionOtherDetails({
  form,

  backgroundColor,
  textColor,
  subTextColor,

  onChange,
}: NewTransactionOtherDetailsProps) {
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
        placeholder="Örn: Kuaför"
        placeholderTextColor={subTextColor}
        value={form.txName}
        onChangeText={text =>
          onChange({
            ...form,
            txName: text,
          })
        }
      />

      {/* MAĞAZA / KİŞİ */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Mağaza/Kişi Adı
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholder="Opsiyonel"
        placeholderTextColor={subTextColor}
        value={form.placeName}
        onChangeText={text =>
          onChange({
            ...form,
            placeName: text,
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
        Açıklama
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholder="Opsiyonel detaylar"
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