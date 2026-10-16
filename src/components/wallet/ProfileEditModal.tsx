import React from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type { ProfileEditForm } from '../../types/walletForm';

import { PROFILE_ICONS } from '../../constants/profileIcons';

interface ProfileEditModalProps {
  visible: boolean;

  form: ProfileEditForm;

  backgroundColor: string;
  cardColor: string;
  textColor: string;
  primaryColor: string;

  onChange: (
    form: ProfileEditForm
  ) => void;

  onSave: () => void;
  onClose: () => void;
}

export default function ProfileEditModal({
  visible,

  form,

  backgroundColor,
  cardColor,
  textColor,
  primaryColor,

  onChange,
  onSave,
  onClose,
}: ProfileEditModalProps) {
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
            Profili Düzenle
          </Text>

          {/* CÜZDAN ADI */}
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor,
                color: textColor,
              },
            ]}
            value={form.name}
            onChangeText={text =>
              onChange({
                ...form,
                name: text,
              })
            }
          />

          {/* PROFİL İKONLARI */}
          <View style={styles.iconContainer}>
            {PROFILE_ICONS.map(icon => {
              const isSelected =
                form.profilePic === icon;

              return (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconButton,
                    {
                      backgroundColor:
                        isSelected
                          ? primaryColor
                          : backgroundColor,
                    },
                  ]}
                  onPress={() =>
                    onChange({
                      ...form,
                      profilePic: icon,
                    })
                  }
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={
                      icon as React.ComponentProps<
                        typeof Ionicons
                      >['name']
                    }
                    size={24}
                    color={
                      isSelected
                        ? '#FFF'
                        : textColor
                    }
                  />
                </TouchableOpacity>
              );
            })}
          </View>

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

  input: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },

  iconContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 30,
  },

  iconButton: {
    width: 50,
    height: 50,
    borderRadius: 25,

    justifyContent: 'center',
    alignItems: 'center',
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