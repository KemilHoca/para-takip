import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { generateId } from '../utils/id';

import type {
  WalletSetupForm,
} from '../types/walletForm';

interface WalletSetupScreenProps {
  isEditingAssets: boolean;

  form: WalletSetupForm;

  activeWalletName?: string;

  showDeleteConfirm: boolean;
  deleteConfirmText: string;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  subTextColor: string;
  primaryColor: string;

  statusBarHeight: number;

  onBack: () => void;

  onChange: (
    form: WalletSetupForm
  ) => void;

  onSave: () => void;

  onRequestDelete: () => void;
  onCancelDelete: () => void;

  onDeleteConfirmTextChange: (
    text: string
  ) => void;

  onDelete: () => void;
}

export default function WalletSetupScreen({
  isEditingAssets,

  form,

  activeWalletName,

  showDeleteConfirm,
  deleteConfirmText,

  backgroundColor,
  cardColor,
  textColor,
  subTextColor,
  primaryColor,

  statusBarHeight,

  onBack,

  onChange,
  onSave,

  onRequestDelete,
  onCancelDelete,

  onDeleteConfirmTextChange,
  onDelete,
}: WalletSetupScreenProps) {
  const updateBank = (
    index: number,
    field: 'name' | 'amount',
    value: string
  ) => {
    const updatedBanks =
      form.banks.map(
        (bank, bankIndex) =>
          bankIndex === index
            ? {
                ...bank,
                [field]: value,
              }
            : bank
      );

    onChange({
      ...form,
      banks: updatedBanks,
    });
  };

  const removeBank = (
    bankId: string
  ) => {
    onChange({
      ...form,

      banks: form.banks.filter(
        bank => bank.id !== bankId
      ),
    });
  };

  const addBank = () => {
    onChange({
      ...form,

      banks: [
        ...form.banks,
        {
          id: generateId(),
          name: '',
          amount: '',
        },
      ],
    });
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        {
          backgroundColor,
          paddingTop: statusBarHeight,
        },
      ]}
    >
      <ScrollView
        contentContainerStyle={
          styles.content
        }
      >
        {/* GERİ */}
        {isEditingAssets && (
          <TouchableOpacity
            onPress={onBack}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Ionicons
              name="arrow-back"
              size={28}
              color={textColor}
            />
          </TouchableOpacity>
        )}

        {/* BAŞLIK */}
        <Text
          style={[
            styles.title,
            {
              color: textColor,
            },
          ]}
        >
          {isEditingAssets
            ? 'Bakiyeyi Güncelle'
            : 'Yeni Cüzdan Oluştur'}
        </Text>

        {/* CÜZDAN ADI */}
        {!isEditingAssets && (
          <View style={styles.field}>
            <Text
              style={[
                styles.label,
                {
                  color: subTextColor,
                },
              ]}
            >
              Cüzdan Adı
            </Text>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor:
                    cardColor,
                  color: textColor,
                },
              ]}
              placeholder="Örn: Kişisel, Şirket"
              placeholderTextColor={
                subTextColor
              }
              value={form.name}
              onChangeText={text =>
                onChange({
                  ...form,
                  name: text,
                })
              }
            />
          </View>
        )}

        {/* NAKİT */}
        <View style={styles.field}>
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Nakit (TL)
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor:
                  cardColor,
                color: textColor,
              },
            ]}
            keyboardType="numeric"
            placeholder="0,00"
            placeholderTextColor={
              subTextColor
            }
            value={form.cash}
            onChangeText={text =>
              onChange({
                ...form,
                cash: text,
              })
            }
          />
        </View>

        {/* ALTIN */}
        <View style={styles.field}>
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Altın (Gram)
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor:
                  cardColor,
                color: textColor,
              },
            ]}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={
              subTextColor
            }
            value={form.goldGrams}
            onChangeText={text =>
              onChange({
                ...form,
                goldGrams: text,
              })
            }
          />
        </View>

        {/* DOLAR */}
        <View style={styles.field}>
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Dolar ($)
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor:
                  cardColor,
                color: textColor,
              },
            ]}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={
              subTextColor
            }
            value={form.dollar}
            onChangeText={text =>
              onChange({
                ...form,
                dollar: text,
              })
            }
          />
        </View>

        {/* BANKALAR */}
        <Text
          style={[
            styles.banksTitle,
            {
              color: textColor,
            },
          ]}
        >
          Bankalar
        </Text>

        {form.banks.map(
          (bank, index) => (
            <View
              key={bank.id || index}
              style={styles.bankRow}
            >
              <TextInput
                style={[
                  styles.bankNameInput,
                  {
                    backgroundColor:
                      cardColor,
                    color: textColor,
                  },
                ]}
                placeholder="Banka Adı"
                placeholderTextColor={
                  subTextColor
                }
                value={bank.name}
                onChangeText={text =>
                  updateBank(
                    index,
                    'name',
                    text
                  )
                }
              />

              <TextInput
                style={[
                  styles.bankAmountInput,
                  {
                    backgroundColor:
                      cardColor,
                    color: textColor,
                  },
                ]}
                keyboardType="numeric"
                placeholder="0,00"
                placeholderTextColor={
                  subTextColor
                }
                value={bank.amount}
                onChangeText={text =>
                  updateBank(
                    index,
                    'amount',
                    text
                  )
                }
              />

              <TouchableOpacity
                style={[
                  styles.removeBankButton,
                  {
                    backgroundColor:
                      cardColor,
                  },
                ]}
                onPress={() =>
                  removeBank(bank.id)
                }
                activeOpacity={0.7}
              >
                <Ionicons
                  name="trash"
                  size={20}
                  color="#FF6B6B"
                />
              </TouchableOpacity>
            </View>
          )
        )}

        {/* BANKA EKLE */}
        <TouchableOpacity
          style={[
            styles.addBankButton,
            {
              borderColor:
                primaryColor,
            },
          ]}
          onPress={addBank}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.addBankText,
              {
                color: primaryColor,
              },
            ]}
          >
            + Banka Ekle
          </Text>
        </TouchableOpacity>

        {/* KAYDET */}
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
            Kaydet
          </Text>
        </TouchableOpacity>

        {/* CÜZDANI SİL */}
        {isEditingAssets &&
          !showDeleteConfirm && (
            <TouchableOpacity
              style={
                styles.deleteButton
              }
              onPress={
                onRequestDelete
              }
              activeOpacity={0.7}
            >
              <Text
                style={
                  styles.deleteText
                }
              >
                🗑️ Cüzdanı Sil
              </Text>
            </TouchableOpacity>
          )}

        {/* SİLME ONAYI */}
        {isEditingAssets &&
          showDeleteConfirm && (
            <View
              style={
                styles.deleteConfirmBox
              }
            >
              <Text
                style={[
                  styles.deleteMessage,
                  {
                    color: textColor,
                  },
                ]}
              >
                Cüzdanı silmek
                istediğinize emin
                misiniz? Onaylamak
                için adını yazın:
              </Text>

              <Text
                style={
                  styles.walletName
                }
              >
                {activeWalletName}
              </Text>

              <TextInput
                style={[
                  styles.deleteInput,
                  {
                    backgroundColor,
                    color: textColor,
                  },
                ]}
                value={
                  deleteConfirmText
                }
                onChangeText={
                  onDeleteConfirmTextChange
                }
                placeholder="Cüzdan adını yazın"
                placeholderTextColor={
                  subTextColor
                }
              />

              <View
                style={
                  styles.deleteActions
                }
              >
                <TouchableOpacity
                  style={[
                    styles.deleteActionButton,
                    {
                      backgroundColor,
                    },
                  ]}
                  onPress={
                    onCancelDelete
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.cancelText,
                      {
                        color:
                          textColor,
                      },
                    ]}
                  >
                    İptal
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.deleteActionButton,
                    {
                      backgroundColor:
                        deleteConfirmText ===
                        activeWalletName
                          ? '#FF6B6B'
                          : '#555',
                    },
                  ]}
                  disabled={
                    deleteConfirmText !==
                    activeWalletName
                  }
                  onPress={onDelete}
                  activeOpacity={0.7}
                >
                  <Text
                    style={
                      styles.confirmDeleteText
                    }
                  >
                    Sil
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  content: {
    padding: 20,
    paddingBottom: 100,
  },

  backButton: {
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  field: {
    marginBottom: 15,
  },

  label: {
    fontSize: 14,
    marginBottom: 5,
  },

  input: {
    padding: 15,
    borderRadius: 12,
  },

  banksTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 15,
  },

  bankRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },

  bankNameInput: {
    flex: 2,
    padding: 15,
    borderRadius: 12,
    marginRight: 10,
  },

  bankAmountInput: {
    flex: 1.5,
    padding: 15,
    borderRadius: 12,
    marginRight: 10,
  },

  removeBankButton: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
  },

  addBankButton: {
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 15,
  },

  addBankText: {
    fontWeight: 'bold',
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

  deleteButton: {
    marginTop: 15,
    padding: 15,
    alignItems: 'center',
  },

  deleteText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: 'bold',
  },

  deleteConfirmBox: {
    marginTop: 15,
    padding: 15,

    backgroundColor:
      'rgba(255,107,107,0.1)',

    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },

  deleteMessage: {
    marginBottom: 10,
  },

  walletName: {
    color: '#FF6B6B',
    fontWeight: 'bold',
    marginBottom: 10,
  },

  deleteInput: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  deleteActions: {
    flexDirection: 'row',
    gap: 10,
  },

  deleteActionButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },

  cancelText: {
    fontWeight: 'bold',
  },

  confirmDeleteText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});