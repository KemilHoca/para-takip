import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

interface BackupReminderBannerProps {
  // Son yedekten bu yana geçen gün; hiç yedek yoksa null.
  daysSinceBackup: number | null;

  cardColor: string;
  textColor: string;
  subTextColor: string;
  primaryColor: string;

  onBackup: () => void;
  onSnooze: () => void;
}

export default function BackupReminderBanner({
  daysSinceBackup,

  cardColor,
  textColor,
  subTextColor,
  primaryColor,

  onBackup,
  onSnooze,
}: BackupReminderBannerProps) {
  const message =
    daysSinceBackup === null
      ? 'Verilerinin henüz hiç yedeği yok.'
      : `Son yedeğin ${daysSinceBackup} gün önce alındı.`;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: cardColor, borderColor: primaryColor },
      ]}
    >
      <Ionicons
        name="cloud-upload-outline"
        size={24}
        color={primaryColor}
        style={styles.icon}
      />

      <View style={styles.textArea}>
        <Text style={[styles.title, { color: textColor }]}>
          Yedek alma zamanı
        </Text>

        <Text style={[styles.message, { color: subTextColor }]}>
          {message} Telefon kaybolursa veriler de kaybolur.
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: primaryColor }]}
            onPress={onBackup}
            activeOpacity={0.7}
          >
            <Text style={styles.buttonText}>Şimdi Yedekle</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.laterButton}
            onPress={onSnooze}
            activeOpacity={0.7}
          >
            <Text style={{ color: subTextColor }}>Sonra</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',

    marginHorizontal: 20,
    marginBottom: 15,
    padding: 15,

    borderRadius: 15,
    borderWidth: 1,
  },

  icon: {
    marginRight: 12,
    marginTop: 2,
  },

  textArea: {
    flex: 1,
  },

  title: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },

  message: {
    fontSize: 13,
    lineHeight: 18,
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 15,
  },

  button: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },

  buttonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },

  laterButton: {
    paddingVertical: 8,
  },
});
