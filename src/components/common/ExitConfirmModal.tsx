import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

interface ExitConfirmModalProps {
  visible: boolean;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  borderColor: string;

  onCancel: () => void;
  onConfirm: () => void;
}

export default function ExitConfirmModal({
  visible,

  backgroundColor,
  cardColor,
  textColor,
  borderColor,

  onCancel,
  onConfirm,
}: ExitConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      // Uyarı açıkken geri tuşu uyarıyı kapatır (Android'deki
      // standart davranış); uygulamadan yalnızca butonla çıkılır.
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: cardColor,
            },
          ]}
        >
          <Ionicons
            name="exit-outline"
            size={50}
            color={textColor}
            style={styles.icon}
          />

          <Text
            style={[
              styles.title,
              {
                color: textColor,
              },
            ]}
          >
            Uygulamadan çıkmak
            istediğinize emin misiniz?
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                {
                  backgroundColor,
                  borderColor,
                  borderWidth: 1,
                },
              ]}
              onPress={onCancel}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.actionText,
                  {
                    color: textColor,
                  },
                ]}
              >
                Hayır
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.actionButton,
                styles.confirmButton,
              ]}
              onPress={onConfirm}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.actionText,
                  styles.confirmText,
                ]}
              >
                Evet, Çık
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,

    backgroundColor:
      'rgba(0,0,0,0.85)',

    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    width: '85%',

    borderRadius: 20,
    padding: 25,

    alignItems: 'center',
  },

  icon: {
    marginBottom: 15,
  },

  title: {
    fontSize: 20,
    fontWeight: 'bold',

    textAlign: 'center',

    marginBottom: 25,
  },

  actions: {
    flexDirection: 'row',
    gap: 15,
  },

  actionButton: {
    flex: 1,

    padding: 15,
    borderRadius: 12,

    alignItems: 'center',
  },

  actionText: {
    fontWeight: 'bold',
    fontSize: 16,
  },

  confirmButton: {
    backgroundColor: '#FF6B6B',
  },

  confirmText: {
    color: '#FFF',
  },
});