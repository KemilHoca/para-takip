import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';

import type { BalanceViewType } from '../../types/ui';

interface BalanceSelectionModalProps {
  visible: boolean;

  cardColor: string;
  textColor: string;
  borderColor: string;

  onSelect: (type: BalanceViewType) => void;
  onClose: () => void;
}

const BALANCE_VIEW_OPTIONS: BalanceViewType[] = [
  'Toplam (TL)',
  'Nakit',
  'Banka',
  'Altın',
  'Dolar',
];

export default function BalanceSelectionModal({
  visible,

  cardColor,
  textColor,
  borderColor,

  onSelect,
  onClose,
}: BalanceSelectionModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.modalContainer,
            {
              backgroundColor: cardColor,
            },
          ]}
        >
          <Text
            style={[
              styles.title,
              {
                color: textColor,
              },
            ]}
          >
            Görüntüleme
          </Text>

          {BALANCE_VIEW_OPTIONS.map(type => (
            <TouchableOpacity
              key={type}
              style={[
                styles.option,
                {
                  borderBottomColor:
                    borderColor,
                },
              ]}
              onPress={() => onSelect(type)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color: textColor,
                  },
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelText}>
              İptal
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContainer: {
    width: '80%',
    borderRadius: 20,
    paddingBottom: 20,
    zIndex: 100,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 20,
  },

  option: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    alignItems: 'center',
  },

  optionText: {
    fontSize: 18,
  },

  cancelButton: {
    marginTop: 20,
  },

  cancelText: {
    color: '#FF6B6B',
    textAlign: 'center',
    fontSize: 16,
  },
});