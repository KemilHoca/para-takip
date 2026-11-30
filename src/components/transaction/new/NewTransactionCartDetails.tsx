import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import type { NewTransactionForm } from '../../../types/transactionForm';
import { generateId } from '../../../utils/id';

interface NewTransactionCartDetailsProps {
  form: NewTransactionForm;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;
  primaryColor: string;

  onChange: (
    form: NewTransactionForm
  ) => void;
}

export default function NewTransactionCartDetails({
  form,

  backgroundColor,
  textColor,
  subTextColor,
  primaryColor,

  onChange,
}: NewTransactionCartDetailsProps) {
  const updateProduct = (
    productId: string,
    field: 'name' | 'price',
    value: string
  ) => {
    const updatedProducts =
      form.products.map(product =>
        product.id === productId
          ? {
              ...product,
              [field]: value,
            }
          : product
      );

    onChange({
      ...form,
      products: updatedProducts,
    });
  };

  const addProduct = () => {
    onChange({
      ...form,

      products: [
        ...form.products,
        {
          id: generateId(),
          name: '',
          price: '',
        },
      ],
    });
  };

  return (
    <View>
      {/* İŞLEM / FİŞ ADI */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        İşlem/Fiş Adı
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholder="Örn: Haftalık Alışveriş"
        placeholderTextColor={subTextColor}
        value={form.txName}
        onChangeText={text =>
          onChange({
            ...form,
            txName: text,
          })
        }
      />

      {/* MAĞAZA ADI */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Mağaza Adı
      </Text>

      <TextInput
        style={[
          styles.storeInput,
          {
            backgroundColor,
            color: textColor,
          },
        ]}
        placeholder="Örn: Migros"
        placeholderTextColor={subTextColor}
        value={form.placeName}
        onChangeText={text =>
          onChange({
            ...form,
            placeName: text,
          })
        }
      />

      {/* ÜRÜNLER */}
      <Text
        style={[
          styles.productsTitle,
          {
            color: textColor,
          },
        ]}
      >
        Ürünler
      </Text>

      {form.products.map(product => (
        <View
          key={product.id}
          style={styles.productRow}
        >
          <TextInput
            style={[
              styles.productNameInput,
              {
                backgroundColor,
                color: textColor,
              },
            ]}
            placeholder="Ürün Adı"
            placeholderTextColor={subTextColor}
            value={product.name}
            onChangeText={value =>
              updateProduct(
                product.id,
                'name',
                value
              )
            }
          />

          <TextInput
            style={[
              styles.productPriceInput,
              {
                backgroundColor,
                color: textColor,
              },
            ]}
            keyboardType="numeric"
            placeholder="0,00"
            placeholderTextColor={subTextColor}
            value={product.price}
            onChangeText={value =>
              updateProduct(
                product.id,
                'price',
                value
              )
            }
          />
        </View>
      ))}

      {/* YENİ ÜRÜN */}
      <TouchableOpacity
        style={[
          styles.addProductButton,
          {
            borderColor: primaryColor,
          },
        ]}
        onPress={addProduct}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.addProductText,
            {
              color: primaryColor,
            },
          ]}
        >
          + Yeni Ürün Ekle
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 5,
  },

  input: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  storeInput: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },

  productsTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },

  productRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },

  productNameInput: {
    flex: 2,

    padding: 15,
    borderRadius: 12,

    marginRight: 10,
  },

  productPriceInput: {
    flex: 1,

    padding: 15,
    borderRadius: 12,
  },

  addProductButton: {
    padding: 15,

    borderRadius: 12,
    borderWidth: 1,

    alignItems: 'center',

    marginBottom: 20,
  },

  addProductText: {
    fontWeight: 'bold',
  },
});