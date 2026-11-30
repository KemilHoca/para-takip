import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

import { formatDate } from '../../utils/date';

import type { Assets } from '../../types/assets';
import type { Wallet } from '../../types/wallet';
import type { CrossWalletTransferForm } from '../../types/transferForm';

interface CrossWalletTransferModalProps {
  visible: boolean;

  form: CrossWalletTransferForm;

  assets: Assets;
  targetWallets: Wallet[];

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onChange: (
    form: CrossWalletTransferForm
  ) => void;

  onSubmit: () => void;
  onClose: () => void;
}

export default function CrossWalletTransferModal({
  visible,

  form,

  assets,
  targetWallets,

  backgroundColor,
  cardColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onChange,
  onSubmit,
  onClose,
}: CrossWalletTransferModalProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);

  const targetWallet = targetWallets.find(
    wallet => wallet.id === form.targetWalletId
  );

  const renderOption = (
    key: string,
    label: string,
    isSelected: boolean,
    onPress: () => void
  ) => (
    <TouchableOpacity
      key={key}
      style={[
        styles.optionButton,
        {
          backgroundColor,
          borderColor: isSelected
            ? primaryColor
            : borderColor,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.optionText,
          {
            color: isSelected
              ? primaryColor
              : textColor,
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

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
          {/* ÜST BAR */}
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                {
                  color: textColor,
                },
              ]}
            >
              Cüzdana Para Aktar
            </Text>

            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Ionicons
                name="close"
                size={28}
                color={textColor}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
          {/* KAYNAK HESAP */}
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Hangi Hesaptan Çıkacak?
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalList}
          >
            {/* NAKİT */}
            <TouchableOpacity
              style={[
                styles.optionButton,
                {
                  backgroundColor,
                  borderColor:
                    form.fromAsset === 'cash'
                      ? primaryColor
                      : borderColor,
                },
              ]}
              onPress={() =>
                onChange({
                  ...form,
                  fromAsset: 'cash',
                  fromBankId: null,
                })
              }
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.optionText,
                  {
                    color:
                      form.fromAsset === 'cash'
                        ? primaryColor
                        : textColor,
                  },
                ]}
              >
                Nakit
              </Text>
            </TouchableOpacity>

            {/* BANKALAR */}
            {assets.banks.map(bank => {
              const isSelected =
                form.fromAsset === 'bank' &&
                form.fromBankId === bank.id;

              return (
                <TouchableOpacity
                  key={bank.id}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor,
                      borderColor: isSelected
                        ? primaryColor
                        : borderColor,
                    },
                  ]}
                  onPress={() =>
                    onChange({
                      ...form,
                      fromAsset: 'bank',
                      fromBankId: bank.id,
                    })
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: isSelected
                          ? primaryColor
                          : textColor,
                      },
                    ]}
                  >
                    {bank.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* HEDEF CÜZDAN */}
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Hangi Cüzdana Aktarılacak?
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalList}
          >
            {targetWallets.map(wallet => {
              const isSelected =
                form.targetWalletId ===
                wallet.id;

              return (
                <TouchableOpacity
                  key={wallet.id}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor,
                      borderColor: isSelected
                        ? primaryColor
                        : borderColor,
                    },
                  ]}
                  onPress={() =>
                    onChange({
                      ...form,
                      targetWalletId:
                        wallet.id,
                      // Banka hesapları cüzdana özel; cüzdan
                      // değişince hedef hesap nakde döner.
                      toAsset: 'cash',
                      toBankId: null,
                    })
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: isSelected
                          ? primaryColor
                          : textColor,
                      },
                    ]}
                  >
                    {wallet.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* HEDEF HESAP */}
          {targetWallet && (
            <>
              <Text
                style={[
                  styles.label,
                  {
                    color: subTextColor,
                  },
                ]}
              >
                {targetWallet.name} cüzdanında hangi hesaba girecek?
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.horizontalList}
              >
                {renderOption(
                  'cash',
                  'Nakit',
                  form.toAsset === 'cash',
                  () =>
                    onChange({
                      ...form,
                      toAsset: 'cash',
                      toBankId: null,
                    })
                )}

                {targetWallet.assets.banks.map(bank =>
                  renderOption(
                    bank.id,
                    bank.name,
                    form.toAsset === 'bank' &&
                      form.toBankId === bank.id,
                    () =>
                      onChange({
                        ...form,
                        toAsset: 'bank',
                        toBankId: bank.id,
                      })
                  )
                )}
              </ScrollView>
            </>
          )}

          {/* TARİH */}
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Tarih
          </Text>

          <TouchableOpacity
            style={[
              styles.input,
              styles.dateButton,
              {
                backgroundColor,
              },
            ]}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.7}
          >
            <Text style={{ color: textColor }}>
              {formatDate(form.date)}
            </Text>

            <Ionicons
              name="calendar"
              size={20}
              color={primaryColor}
            />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={
                form.date instanceof Date
                  ? form.date
                  : new Date()
              }
              mode="date"
              display="default"
              onChange={(_event, date) => {
                setShowDatePicker(false);

                if (date) {
                  onChange({
                    ...form,
                    date,
                  });
                }
              }}
            />
          )}

          {/* TUTAR */}
          <Text
            style={[
              styles.label,
              {
                color: subTextColor,
              },
            ]}
          >
            Tutar (TL) - Kuruş için virgül kullanın
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor,
                color: textColor,
              },
            ]}
            keyboardType="numeric"
            placeholder="Örn: 1250,50"
            placeholderTextColor={subTextColor}
            value={form.amount}
            onChangeText={text =>
              onChange({
                ...form,
                amount: text,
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
              styles.descriptionInput,
              {
                backgroundColor,
                color: textColor,
              },
            ]}
            placeholder="Transfer Notu"
            placeholderTextColor={subTextColor}
            value={form.description}
            onChangeText={text =>
              onChange({
                ...form,
                description: text,
              })
            }
          />

          {/* TRANSFER */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              {
                backgroundColor:
                  primaryColor,
              },
            ]}
            onPress={onSubmit}
            activeOpacity={0.7}
          >
            <Text style={styles.submitText}>
              Transferi Başlat
            </Text>
          </TouchableOpacity>
          </ScrollView>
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
    maxHeight: '90%',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },

  label: {
    marginBottom: 8,
  },

  horizontalList: {
    marginBottom: 15,
    maxHeight: 50,
  },

  optionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
  },

  optionText: {
    fontWeight: 'bold',
  },

  input: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },

  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  descriptionInput: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },

  submitButton: {
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  submitText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});