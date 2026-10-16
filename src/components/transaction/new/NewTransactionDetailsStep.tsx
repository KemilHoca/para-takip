import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import type { Assets } from '../../../types/assets';
import type { NewTransactionForm } from '../../../types/transactionForm';

import { CART_CATEGORIES } from '../../../constants/categories';

import NewTransactionExchangeDetails
  from './NewTransactionExchangeDetails';

import NewTransactionInvestmentDetails
  from './NewTransactionInvestmentDetails';

import NewTransactionCartDetails
  from './NewTransactionCartDetails';

import NewTransactionOtherDetails
  from './NewTransactionOtherDetails';

import NewTransactionStandardDetails
  from './NewTransactionStandardDetails';

interface NewTransactionDetailsStepProps {
  form: NewTransactionForm;
  assets: Assets;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onChange: (
    form: NewTransactionForm
  ) => void;

  onContinue: () => void;
}

export default function NewTransactionDetailsStep({
  form,
  assets,

  backgroundColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onChange,
  onContinue,
}: NewTransactionDetailsStepProps) {
  const renderDetailsForm = () => {
    if (form.category === 'Bozdurma') {
      return (
        <NewTransactionExchangeDetails
          form={form}
          assets={assets}

          backgroundColor={backgroundColor}
          textColor={textColor}
          subTextColor={subTextColor}
          borderColor={borderColor}
          primaryColor={primaryColor}

          onChange={onChange}
        />
      );
    }

    if (form.category === 'Yatırım') {
      return (
        <NewTransactionInvestmentDetails
          form={form}

          backgroundColor={backgroundColor}
          textColor={textColor}
          subTextColor={subTextColor}
          borderColor={borderColor}
          primaryColor={primaryColor}

          onChange={onChange}
        />
      );
    }

    if (
      CART_CATEGORIES.includes(
        form.category
      )
    ) {
      return (
        <NewTransactionCartDetails
          form={form}

          backgroundColor={backgroundColor}
          textColor={textColor}
          subTextColor={subTextColor}
          primaryColor={primaryColor}

          onChange={onChange}
        />
      );
    }

    if (form.category === 'Diğer') {
      return (
        <NewTransactionOtherDetails
          form={form}

          backgroundColor={backgroundColor}
          textColor={textColor}
          subTextColor={subTextColor}

          onChange={onChange}
        />
      );
    }

    return (
      <NewTransactionStandardDetails
        form={form}

        backgroundColor={backgroundColor}
        textColor={textColor}
        subTextColor={subTextColor}

        onChange={onChange}
      />
    );
  };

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
        İşlem Detayları
      </Text>

      {renderDetailsForm()}

      <TouchableOpacity
        style={[
          styles.continueButton,
          {
            backgroundColor:
              primaryColor,
          },
        ]}
        onPress={onContinue}
        activeOpacity={0.7}
      >
        <Text style={styles.continueText}>
          Devam Et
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

  continueButton: {
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  continueText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});