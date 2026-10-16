import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';

import type { Assets } from '../../types/assets';
import type { Transaction } from '../../types/transaction';

interface EditTransactionModalProps {
  visible: boolean;

  transaction: Transaction | null;
  assets: Assets;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onChange: (transaction: Transaction) => void;
  onSave: () => void;
  onClose: () => void;
}

export default function EditTransactionModal({
  visible,

  transaction,
  assets,

  backgroundColor,
  cardColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onChange,
  onSave,
  onClose,
}: EditTransactionModalProps) {
  if (!transaction) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.container,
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
            İşlemi Düzenle
          </Text>

          {/* İŞLEM ADI */}
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            İşlem Adı
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor,
                color: textColor,
              },
            ]}
            value={transaction.txName}
            onChangeText={text =>
              onChange({
                ...transaction,
                txName: text,
              })
            }
            placeholderTextColor={subTextColor}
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
            value={
              transaction.description ?? ''
            }
            onChangeText={text =>
              onChange({
                ...transaction,
                description: text,
              })
            }
            placeholderTextColor={subTextColor}
          />

          {/* HESAP TÜRÜ */}
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Hesap Türü
            {' '}
            (Sadece Nakit/Banka değiştirilebilir)
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.accountList}
          >
            {/* NAKİT */}
            <TouchableOpacity
              style={[
                styles.accountButton,
                {
                  backgroundColor,
                  borderColor:
                    transaction.assetType ===
                    'cash'
                      ? primaryColor
                      : borderColor,
                },
              ]}
              onPress={() =>
                onChange({
                  ...transaction,
                  assetType: 'cash',
                  selectedBankId: null,
                })
              }
              activeOpacity={0.7}
            >
              <Text
                style={{
                  color:
                    transaction.assetType ===
                    'cash'
                      ? primaryColor
                      : textColor,
                }}
              >
                Nakit
              </Text>
            </TouchableOpacity>

            {/* BANKALAR */}
            {assets.banks.map(bank => {
              const isSelected =
                transaction.assetType ===
                  'bank' &&
                transaction.selectedBankId ===
                  bank.id;

              return (
                <TouchableOpacity
                  key={bank.id}
                  style={[
                    styles.accountButton,
                    {
                      backgroundColor,
                      borderColor: isSelected
                        ? primaryColor
                        : borderColor,
                    },
                  ]}
                  onPress={() =>
                    onChange({
                      ...transaction,
                      assetType: 'bank',
                      selectedBankId:
                        bank.id,
                    })
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={{
                      color: isSelected
                        ? primaryColor
                        : textColor,
                    }}
                  >
                    {bank.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* GÜNCELLE */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              {
                backgroundColor:
                  primaryColor,
              },
            ]}
            onPress={onSave}
            activeOpacity={0.7}
          >
            <Text style={styles.saveText}>
              Güncelle
            </Text>
          </TouchableOpacity>

          {/* İPTAL */}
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
    backgroundColor:
      'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },

  container: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingBottom: 40,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  label: {
    marginBottom: 5,
  },

  input: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },

  accountList: {
    marginBottom: 15,
    maxHeight: 50,
  },

  accountButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,

    borderRadius: 15,
    marginRight: 10,

    borderWidth: 1,
  },

  saveButton: {
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  saveText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  cancelButton: {
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },

  cancelText: {
    color: '#FF6B6B',
    fontSize: 16,
  },
});