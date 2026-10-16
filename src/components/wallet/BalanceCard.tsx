import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

interface BalanceCardProps {
  label: string;
  balance: string;

  textColor: string;
  subTextColor: string;

  onPress: () => void;
}

export default function BalanceCard({
  label,
  balance,
  textColor,
  subTextColor,
  onPress,
}: BalanceCardProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPress}
        style={styles.button}
        activeOpacity={0.7}
      >
        <View style={styles.labelRow}>
          <Text
            style={[
              styles.label,
              { color: subTextColor },
            ]}
          >
            {label}
          </Text>

          <Ionicons
            name="chevron-down"
            size={18}
            color={subTextColor}
            style={styles.chevron}
          />
        </View>

        <Text
          style={[
            styles.balance,
            { color: textColor },
          ]}
        >
          {balance}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },

  button: {
    alignItems: 'center',
  },

  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },

  label: {
    fontSize: 18,
  },

  chevron: {
    marginLeft: 5,
  },

  balance: {
    fontSize: 52,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});