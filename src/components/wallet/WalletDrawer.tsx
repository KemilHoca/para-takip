import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { Wallet } from '../../types/wallet';
import type { AppTheme } from '../../types/ui';

interface WalletDrawerProps {
  visible: boolean;

  wallets: Wallet[];
  activeWalletId: string | null;

  showWalletOptions: boolean;
  hasTransferTargets: boolean;

  appTheme: AppTheme;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  borderColor: string;
  primaryColor: string;

  onClose: () => void;

  onWalletSelect: (walletId: string) => void;

  onToggleWalletOptions: () => void;

  onEditProfile: (wallet: Wallet) => void;

  onEditBalances: (wallet: Wallet) => void;

  onOpenTransfer: () => void;

  onCreateWallet: () => void;

  onThemeChange: (theme: AppTheme) => void;
}

const { height } = Dimensions.get('window');

const STATUSBAR_HEIGHT =
  Platform.OS === 'android'
    ? StatusBar.currentHeight || 0
    : 0;

const THEME_OPTIONS: AppTheme[] = [
  'system',
  'light',
  'dark',
  'custom',
];

export default function WalletDrawer({
  visible,

  wallets,
  activeWalletId,

  showWalletOptions,
  hasTransferTargets,

  appTheme,

  backgroundColor,
  cardColor,
  textColor,
  borderColor,
  primaryColor,

  onClose,
  onWalletSelect,
  onToggleWalletOptions,
  onEditProfile,
  onEditBalances,
  onOpenTransfer,
  onCreateWallet,
  onThemeChange,
}: WalletDrawerProps) {
  const handleRequestClose = () => {
    if (showWalletOptions) {
      onToggleWalletOptions();
      return;
    }

    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={handleRequestClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.drawer,
            {
              backgroundColor: cardColor,
              paddingTop:
                STATUSBAR_HEIGHT + 20,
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
            Cüzdanlarım
          </Text>

          <ScrollView
            style={styles.walletList}
          >
            {wallets.map(wallet => {
              const isActive =
                wallet.id === activeWalletId;

              return (
                <View
                  key={wallet.id}
                  style={styles.walletWrapper}
                >
                  <TouchableOpacity
                    style={[
                      styles.walletButton,
                      {
                        backgroundColor:
                          isActive
                            ? primaryColor
                            : backgroundColor,
                      },
                    ]}
                    onPress={() => {
                      if (isActive) {
                        onToggleWalletOptions();
                      } else {
                        onWalletSelect(
                          wallet.id
                        );
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.profileIcon,
                        {
                          backgroundColor:
                            isActive
                              ? 'rgba(255,255,255,0.2)'
                              : cardColor,
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          (wallet.profilePic ||
                            'person') as React.ComponentProps<
                            typeof Ionicons
                          >['name']
                        }
                        size={20}
                        color={
                          isActive
                            ? '#FFF'
                            : textColor
                        }
                      />
                    </View>

                    <Text
                      style={[
                        styles.walletName,
                        {
                          color: isActive
                            ? '#FFF'
                            : textColor,

                          fontSize: isActive
                            ? 18
                            : 16,
                        },
                      ]}
                    >
                      {wallet.name}
                    </Text>

                    {isActive && (
                      <Ionicons
                        name={
                          showWalletOptions
                            ? 'chevron-up'
                            : 'chevron-down'
                        }
                        size={20}
                        color="#FFF"
                      />
                    )}
                  </TouchableOpacity>

                  {isActive &&
                    showWalletOptions && (
                      <View
                        style={[
                          styles.walletOptions,
                          {
                            backgroundColor,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={
                            styles.optionRow
                          }
                          onPress={() =>
                            onEditProfile(
                              wallet
                            )
                          }
                        >
                          <Ionicons
                            name="person-circle"
                            size={20}
                            color={textColor}
                            style={
                              styles.optionIcon
                            }
                          />

                          <Text
                            style={{
                              color:
                                textColor,
                            }}
                          >
                            Profili Düzenle
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={
                            styles.optionRow
                          }
                          onPress={() =>
                            onEditBalances(
                              wallet
                            )
                          }
                        >
                          <Ionicons
                            name="cash"
                            size={20}
                            color={textColor}
                            style={
                              styles.optionIcon
                            }
                          />

                          <Text
                            style={{
                              color:
                                textColor,
                            }}
                          >
                            Bakiyeleri Düzenle
                          </Text>
                        </TouchableOpacity>

                        {hasTransferTargets && (
                          <TouchableOpacity
                            style={
                              styles.optionRow
                            }
                            onPress={
                              onOpenTransfer
                            }
                          >
                            <Ionicons
                              name="swap-horizontal"
                              size={20}
                              color={
                                textColor
                              }
                              style={
                                styles.optionIcon
                              }
                            />

                            <Text
                              style={{
                                color:
                                  textColor,
                              }}
                            >
                              Cüzdana Para Aktar
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                </View>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.newWalletButton,
              {
                borderColor:
                  primaryColor,
              },
            ]}
            onPress={onCreateWallet}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.newWalletText,
                {
                  color: primaryColor,
                },
              ]}
            >
              + Yeni Cüzdan
            </Text>
          </TouchableOpacity>

          <View
            style={[
              styles.divider,
              {
                backgroundColor:
                  borderColor,
              },
            ]}
          />

          <Text
            style={[
              styles.themeTitle,
              {
                color: textColor,
              },
            ]}
          >
            Tema
          </Text>

          <View style={styles.themeContainer}>
            {THEME_OPTIONS.map(theme => {
              const isSelected =
                appTheme === theme;

              return (
                <TouchableOpacity
                  key={theme}
                  style={[
                    styles.themeButton,
                    {
                      backgroundColor:
                        isSelected
                          ? primaryColor
                          : backgroundColor,
                    },
                  ]}
                  onPress={() =>
                    onThemeChange(theme)
                  }
                  activeOpacity={0.7}
                >
                  <Text
                    style={{
                      color: isSelected
                        ? '#FFF'
                        : textColor,

                      fontSize: 12,
                    }}
                  >
                    {theme.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity
          style={styles.closeArea}
          onPress={onClose}
          activeOpacity={1}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },

  drawer: {
    width: '80%',
    padding: 25,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  walletList: {
    flexGrow: 0,
    maxHeight: height * 0.4,
    marginVertical: 10,
  },

  walletWrapper: {
    marginBottom: 10,
  },

  walletButton: {
    flexDirection: 'row',
    alignItems: 'center',

    padding: 15,
    borderRadius: 12,
  },

  profileIcon: {
    width: 40,
    height: 40,

    borderRadius: 20,

    justifyContent: 'center',
    alignItems: 'center',

    marginRight: 15,
  },

  walletName: {
    fontWeight: 'bold',
    flex: 1,
  },

  walletOptions: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,

    padding: 15,
    marginTop: -5,
    paddingTop: 15,
  },

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  optionIcon: {
    marginRight: 10,
  },

  newWalletButton: {
    padding: 15,
    borderRadius: 12,

    borderWidth: 1,

    alignItems: 'center',

    marginBottom: 20,
  },

  newWalletText: {
    fontWeight: 'bold',
  },

  divider: {
    height: 1,
    marginBottom: 20,
  },

  themeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  themeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  themeButton: {
    padding: 10,
    borderRadius: 10,
  },

  closeArea: {
    flex: 1,
    backgroundColor:
      'rgba(0,0,0,0.6)',
  },
});