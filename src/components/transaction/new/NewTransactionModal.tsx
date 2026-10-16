import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { Assets } from '../../../types/assets';
import type { NewTransactionForm } from '../../../types/transactionForm';

import NewTransactionTypeStep
  from './NewTransactionTypeStep';

import NewTransactionAccountStep
  from './NewTransactionAccountStep';

import NewTransactionTransferStep
  from './NewTransactionTransferStep';

import NewTransactionCategoryStep
  from './NewTransactionCategoryStep';

import NewTransactionDetailsStep
  from './NewTransactionDetailsStep';

import NewTransactionDateStep
  from './NewTransactionDateStep';

interface NewTransactionModalProps {
  visible: boolean;

  step: number;

  form: NewTransactionForm;
  assets: Assets;

  showDatePicker: boolean;
  showTimePicker: boolean;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onChange: (
    form: NewTransactionForm
  ) => void;

  onStepChange: (
    step: number
  ) => void;

  onOpenDatePicker: () => void;
  onOpenTimePicker: () => void;

  onDateChange: (
    date: Date | undefined
  ) => void;

  onTimeChange: (
    time: Date | undefined
  ) => void;

  onSubmit: () => void;
  onClose: () => void;
}

export default function NewTransactionModal({
  visible,

  step,

  form,
  assets,

  showDatePicker,
  showTimePicker,

  backgroundColor,
  cardColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onChange,
  onStepChange,

  onOpenDatePicker,
  onOpenTimePicker,

  onDateChange,
  onTimeChange,

  onSubmit,
  onClose,
}: NewTransactionModalProps) {
  const handleBack = () => {
    if (step > 1) {
      onStepChange(step - 1);
      return;
    }

    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleBack}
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
            {step > 1 ? (
              <TouchableOpacity
                onPress={handleBack}
                style={styles.backButton}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="arrow-back"
                  size={24}
                  color={textColor}
                />

                <Text
                  style={[
                    styles.backText,
                    {
                      color: textColor,
                    },
                  ]}
                >
                  Geri
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.headerSpacer} />
            )}

            {step > 1 && (
              <Text
                style={[
                  styles.stepText,
                  {
                    color: textColor,
                  },
                ]}
              >
                Adım {step} / 5
              </Text>
            )}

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
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              styles.scrollContent
            }
            style={styles.scrollView}
          >
            {/* ADIM 1 */}
            {step === 1 && (
              <NewTransactionTypeStep
                backgroundColor={
                  backgroundColor
                }
                textColor={textColor}
                borderColor={borderColor}
                primaryColor={primaryColor}

                onSelect={type => {
                  if (type === 'aktarim') {
                    onChange({
                      ...form,
                      type,
                      category: 'Aktarım',
                    });
                  } else {
                    onChange({
                      ...form,
                      type,
                    });
                  }

                  onStepChange(2);
                }}
              />
            )}

            {/* ADIM 2 - NORMAL */}
            {step === 2 &&
              form.type !== 'aktarim' && (
                <NewTransactionAccountStep
                  transactionType={
                    form.type
                  }
                  assets={assets}

                  backgroundColor={
                    backgroundColor
                  }
                  textColor={textColor}
                  borderColor={borderColor}

                  onSelect={(
                    assetType,
                    selectedBankId
                  ) => {
                    onChange({
                      ...form,
                      assetType,
                      selectedBankId,
                    });

                    onStepChange(3);
                  }}
                />
              )}

            {/* ADIM 2 - AKTARIM */}
            {step === 2 &&
              form.type === 'aktarim' && (
                <NewTransactionTransferStep
                  assets={assets}

                  transferFrom={
                    form.transferFrom
                  }

                  transferTo={
                    form.transferTo
                  }

                  backgroundColor={
                    backgroundColor
                  }
                  textColor={textColor}
                  subTextColor={
                    subTextColor
                  }
                  borderColor={borderColor}
                  primaryColor={
                    primaryColor
                  }

                  onFromChange={accountId => {
                    onChange({
                      ...form,
                      transferFrom:
                        accountId,
                    });
                  }}

                  onToChange={accountId => {
                    onChange({
                      ...form,
                      transferTo:
                        accountId,
                    });
                  }}

                  onContinue={() => {
                    onStepChange(4);
                  }}
                />
              )}

            {/* ADIM 3 */}
            {step === 3 &&
              form.type !== 'aktarim' && (
                <NewTransactionCategoryStep
                  transactionType={
                    form.type
                  }
                  assetType={
                    form.assetType
                  }

                  backgroundColor={
                    backgroundColor
                  }
                  textColor={textColor}
                  borderColor={borderColor}
                  primaryColor={
                    primaryColor
                  }

                  onSelect={category => {
                    onChange({
                      ...form,
                      category,
                    });

                    onStepChange(4);
                  }}
                />
              )}

            {/* ADIM 4 */}
            {step === 4 && (
              <NewTransactionDetailsStep
                form={form}
                assets={assets}

                backgroundColor={
                  backgroundColor
                }
                textColor={textColor}
                subTextColor={
                  subTextColor
                }
                borderColor={borderColor}
                primaryColor={
                  primaryColor
                }

                onChange={onChange}

                onContinue={() => {
                  onStepChange(5);
                }}
              />
            )}

            {/* ADIM 5 */}
            {step === 5 && (
              <NewTransactionDateStep
                form={form}

                showDatePicker={
                  showDatePicker
                }

                showTimePicker={
                  showTimePicker
                }

                backgroundColor={
                  backgroundColor
                }
                textColor={textColor}
                subTextColor={
                  subTextColor
                }
                primaryColor={
                  primaryColor
                }

                onOpenDatePicker={
                  onOpenDatePicker
                }

                onOpenTimePicker={
                  onOpenTimePicker
                }

                onDateChange={
                  onDateChange
                }

                onTimeChange={
                  onTimeChange
                }

                onSubmit={onSubmit}
              />
            )}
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

    padding: 20,

    maxHeight: '90%',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',

    marginBottom: 20,
    marginTop: 5,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  backText: {
    marginLeft: 5,
    fontSize: 16,
  },

  headerSpacer: {
    width: 60,
  },

  stepText: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  scrollView: {
    flexGrow: 0,
  },

  scrollContent: {
    paddingBottom: 20,
  },
});