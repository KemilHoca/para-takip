import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';

import type { Assets } from '../../types/assets';
import type { Transaction } from '../../types/transaction';

import {
  formatAmount,
  formatAssetAmount,
} from '../../utils/currency';

interface TransactionDetailsModalProps {
  visible: boolean;

  transaction: Transaction | null;
  walletName?: string;

  assets: Assets;

  cardColor: string;
  textColor: string;
  subTextColor: string;
  borderColor: string;
  primaryColor: string;

  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onClose: () => void;
}

export default function TransactionDetailsModal({
  visible,

  transaction,
  walletName,

  assets,

  cardColor,
  textColor,
  subTextColor,
  borderColor,
  primaryColor,

  onEdit,
  onDelete,
  onClose,
}: TransactionDetailsModalProps) {
  if (!transaction) {
    return null;
  }

  const getAccountName = () => {
    if (
      transaction.assetType === 'bank' &&
      transaction.selectedBankId
    ) {
      const bank = assets.banks.find(
        item =>
          item.id === transaction.selectedBankId
      );

      return bank?.name || 'Banka';
    }

    switch (transaction.assetType) {
      case 'cash':
        return 'Nakit';

      case 'gold':
        return 'Altın';

      case 'dollar':
        return 'Dolar';

      default:
        return transaction.assetType;
    }
  };

  const formatTransactionAmount = () => {
    if (transaction.assetType === 'gold') {
      return `${formatAssetAmount(
        transaction.amount
      )} Gr`;
    }

    if (transaction.assetType === 'dollar') {
      return `$${formatAssetAmount(
        transaction.amount
      )}`;
    }

    return `₺${formatAmount(
      transaction.amount
    )}`;
  };

  const formatRemainingBalance = () => {
    if (transaction.assetType === 'gold') {
      return `${formatAssetAmount(
        transaction.remainingBalance
      )} Gr`;
    }

    if (transaction.assetType === 'dollar') {
      return `$${formatAssetAmount(
        transaction.remainingBalance
      )}`;
    }

    return `₺${formatAmount(
      transaction.remainingBalance
    )}`;
  };

  /*
   * Eski bozdurma kayıtlarıyla uyumluluk.
   * Yeni modelde işlem yeri placeName içinde.
   */
  const legacyExchangePlace = (
    transaction as Transaction & {
      exchangePlace?: string;
    }
  ).exchangePlace;

  const exchangePlace =
    transaction.placeName ||
    legacyExchangePlace ||
    '-';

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
            İşlem Detayı
          </Text>

          <View
            style={[
              styles.divider,
              {
                backgroundColor: borderColor,
              },
            ]}
          />

          <DetailRow
            label="Cüzdan:"
            value={walletName || '-'}
            textColor={textColor}
            subTextColor={subTextColor}
          />

          <DetailRow
            label="İşlem Adı:"
            value={transaction.txName || '-'}
            textColor={textColor}
            subTextColor={subTextColor}
          />

          <DetailRow
            label="Hesap Türü:"
            value={getAccountName()}
            textColor={textColor}
            subTextColor={subTextColor}
          />

          <DetailRow
            label="Kategori:"
            value={transaction.category}
            textColor={textColor}
            subTextColor={subTextColor}
          />

          <DetailRow
            label="Tarih:"
            value={`${transaction.date} ${transaction.time}`}
            textColor={textColor}
            subTextColor={subTextColor}
          />

          {/* BOZDURMA */}
          {transaction.category === 'Bozdurma' ? (
            <>
              {transaction.assetType === 'gold' ||
              transaction.assetType === 'dollar' ? (
                <>
                  <DetailRow
                    label="Bozdurulan:"
                    value={
                      transaction.assetType === 'gold'
                        ? `${formatAssetAmount(
                            transaction.amount
                          )} Gr`
                        : `$${formatAssetAmount(
                            transaction.amount
                          )}`
                    }
                    textColor={textColor}
                    subTextColor={subTextColor}
                  />

                  {transaction.exchangedTL != null && (
                    <DetailRow
                      label="Alınan TL:"
                      value={`₺${formatAmount(
                        transaction.exchangedTL
                      )}`}
                      textColor={textColor}
                      subTextColor={subTextColor}
                    />
                  )}
                </>
              ) : (
                <DetailRow
                  label="Alınan TL:"
                  value={`₺${formatAmount(
                    transaction.amount
                  )}`}
                  textColor={textColor}
                  subTextColor={subTextColor}
                />
              )}

              <DetailRow
                label="Kuyumcu/Dövizci:"
                value={exchangePlace}
                textColor={textColor}
                subTextColor={subTextColor}
              />
            </>
          ) : transaction.category === 'Yatırım' ? (
            <DetailRow
              label="İşlem Yeri:"
              value={
                transaction.placeName || '-'
              }
              textColor={textColor}
              subTextColor={subTextColor}
            />
          ) : transaction.isCart ? (
            <View style={styles.productsContainer}>
              <Text
                style={[
                  styles.productsTitle,
                  {
                    color: primaryColor,
                  },
                ]}
              >
                🏷️{' '}
                {transaction.placeName ||
                  'Mağaza'}
                :
              </Text>

              {(transaction.products || []).map(
                (product, index) => (
                  <View
                    key={product.id || index}
                    style={styles.productRow}
                  >
                    <Text
                      style={{
                        color: textColor,
                      }}
                    >
                      - {product.name}
                    </Text>

                    <Text
                      style={{
                        color: textColor,
                      }}
                    >
                      ₺
                      {formatAmount(
                        product.price
                      )}
                    </Text>
                  </View>
                )
              )}
            </View>
          ) : transaction.category === 'Diğer' ? (
            <>
              <DetailRow
                label="Mağaza/Yer:"
                value={
                  transaction.placeName || '-'
                }
                textColor={textColor}
                subTextColor={subTextColor}
              />

              <DetailRow
                label="Açıklama:"
                value={
                  transaction.description || '-'
                }
                textColor={textColor}
                subTextColor={subTextColor}
              />
            </>
          ) : transaction.description ? (
            <DetailRow
              label="Açıklama:"
              value={transaction.description}
              textColor={textColor}
              subTextColor={subTextColor}
            />
          ) : null}

          <View
            style={[
              styles.divider,
              {
                backgroundColor: borderColor,
              },
            ]}
          />

          <View style={styles.totalRow}>
            <Text
              style={[
                styles.totalLabel,
                {
                  color: textColor,
                },
              ]}
            >
              Toplam:
            </Text>

            <Text
              style={[
                styles.totalValue,
                {
                  color:
                    transaction.type === 'gider'
                      ? '#FF6B6B'
                      : primaryColor,
                },
              ]}
            >
              {transaction.type === 'gider'
                ? '-'
                : '+'}
              {formatTransactionAmount()}
            </Text>
          </View>

          <View style={styles.balanceRow}>
            <Text
              style={[
                styles.rowLabel,
                {
                  color: subTextColor,
                },
              ]}
            >
              İşlem Sonrası Bakiye:
            </Text>

            <Text
              style={[
                styles.rowValue,
                {
                  color: primaryColor,
                },
              ]}
            >
              {formatRemainingBalance()}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[
                styles.editButton,
                {
                  backgroundColor:
                    borderColor,
                },
              ]}
              onPress={() =>
                onEdit(transaction)
              }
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
                Düzenle
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() =>
                onDelete(transaction)
              }
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.actionText,
                  styles.deleteText,
                ]}
              >
                Sil
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.closeButton,
              {
                backgroundColor:
                  primaryColor,
              },
            ]}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={styles.closeText}>
              Kapat
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

interface DetailRowProps {
  label: string;
  value: string;

  textColor: string;
  subTextColor: string;
}

function DetailRow({
  label,
  value,
  textColor,
  subTextColor,
}: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      <Text
        style={[
          styles.rowLabel,
          {
            color: subTextColor,
          },
        ]}
      >
        {label}
      </Text>

      <Text
        style={[
          styles.rowValue,
          {
            color: textColor,
          },
        ]}
      >
        {value}
      </Text>
    </View>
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

  container: {
    width: '90%',
    borderRadius: 20,
    padding: 25,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },

  divider: {
    height: 1,
    marginVertical: 15,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },

  rowLabel: {
    fontWeight: 'bold',
  },

  rowValue: {
    fontWeight: 'bold',
  },

  productsContainer: {
    marginTop: 15,
  },

  productsTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
  },

  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  totalValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },

  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },

  actionRow: {
    flexDirection: 'row',
    marginTop: 25,
    gap: 10,
  },

  editButton: {
    flex: 1,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  deleteButton: {
    flex: 1,
    backgroundColor:
      'rgba(255,107,107,0.1)',
    borderWidth: 1,
    borderColor: '#FF6B6B',
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },

  actionText: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  deleteText: {
    color: '#FF6B6B',
  },

  closeButton: {
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
  },

  closeText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});