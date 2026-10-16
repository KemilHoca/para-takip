import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type {
  NewTransactionType,
} from '../../../types/transactionForm';

interface NewTransactionTypeStepProps {
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  primaryColor: string;

  onSelect: (
    type: NewTransactionType
  ) => void;
}

export default function NewTransactionTypeStep({
  backgroundColor,
  textColor,
  borderColor,
  primaryColor,

  onSelect,
}: NewTransactionTypeStepProps) {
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
        İşlem Tipini Seçin
      </Text>

      {/* GİDER */}
      <TouchableOpacity
        style={[
          styles.typeButton,
          styles.expenseButton,
        ]}
        onPress={() =>
          onSelect('gider')
        }
        activeOpacity={0.7}
      >
        <Ionicons
          name="arrow-up-circle"
          size={28}
          color="#FF6B6B"
          style={styles.icon}
        />

        <Text
          style={[
            styles.typeText,
            {
              color: '#FF6B6B',
            },
          ]}
        >
          Gider / Para Çıkışı
        </Text>
      </TouchableOpacity>

      {/* GELİR */}
      <TouchableOpacity
        style={[
          styles.typeButton,
          {
            backgroundColor:
              `${primaryColor}20`,
            borderColor:
              primaryColor,
          },
        ]}
        onPress={() =>
          onSelect('gelir')
        }
        activeOpacity={0.7}
      >
        <Ionicons
          name="arrow-down-circle"
          size={28}
          color={primaryColor}
          style={styles.icon}
        />

        <Text
          style={[
            styles.typeText,
            {
              color: primaryColor,
            },
          ]}
        >
          Gelir / Para Girişi
        </Text>
      </TouchableOpacity>

      {/* AKTARIM */}
      <TouchableOpacity
        style={[
          styles.typeButton,
          styles.transferButton,
          {
            backgroundColor,
            borderColor,
          },
        ]}
        onPress={() =>
          onSelect('aktarim')
        }
        activeOpacity={0.7}
      >
        <Ionicons
          name="swap-vertical"
          size={28}
          color={textColor}
          style={styles.icon}
        />

        <Text
          style={[
            styles.typeText,
            {
              color: textColor,
            },
          ]}
        >
          Hesaplar Arası Aktarım
        </Text>
      </TouchableOpacity>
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

  typeButton: {
    flexDirection: 'row',

    padding: 20,

    borderWidth: 1,
    borderRadius: 15,

    marginBottom: 15,

    alignItems: 'center',
    justifyContent: 'center',
  },

  expenseButton: {
    backgroundColor:
      'rgba(255, 107, 107, 0.1)',
    borderColor: '#FF6B6B',
  },

  transferButton: {
    marginBottom: 0,
  },

  icon: {
    marginRight: 10,
  },

  typeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});