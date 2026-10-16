import React from 'react';

import {
  View,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

interface HeaderProps {
  textColor: string;
  primaryColor: string;

  onMenuPress: () => void;
  onAddPress: () => void;
}

export default function Header({
  textColor,
  primaryColor,
  onMenuPress,
  onAddPress,
}: HeaderProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onMenuPress}
        activeOpacity={0.7}
      >
        <Ionicons
          name="menu"
          size={32}
          color={textColor}
        />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={onAddPress}
        activeOpacity={0.7}
      >
        <Ionicons
          name="add-circle"
          size={36}
          color={primaryColor}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    paddingHorizontal: 20,
    height: 60,
  },
});