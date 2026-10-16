import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import DateTimePicker from '@react-native-community/datetimepicker';

import type { NewTransactionForm } from '../../../types/transactionForm';

import {
  formatDate,
  formatTime,
} from '../../../utils/date';

interface NewTransactionDateStepProps {
  form: NewTransactionForm;

  showDatePicker: boolean;
  showTimePicker: boolean;

  backgroundColor: string;
  textColor: string;
  subTextColor: string;
  primaryColor: string;

  onOpenDatePicker: () => void;
  onOpenTimePicker: () => void;

  onDateChange: (
    date: Date | undefined
  ) => void;

  onTimeChange: (
    time: Date | undefined
  ) => void;

  onSubmit: () => void;
}

export default function NewTransactionDateStep({
  form,

  showDatePicker,
  showTimePicker,

  backgroundColor,
  textColor,
  subTextColor,
  primaryColor,

  onOpenDatePicker,
  onOpenTimePicker,

  onDateChange,
  onTimeChange,

  onSubmit,
}: NewTransactionDateStepProps) {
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
        Zaman Seçimi
      </Text>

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
          styles.dateTimeButton,
          {
            backgroundColor,
          },
        ]}
        onPress={onOpenDatePicker}
        activeOpacity={0.7}
      >
        <Ionicons
          name="calendar"
          size={20}
          color={subTextColor}
          style={styles.icon}
        />

        <Text
          style={{
            color: textColor,
          }}
        >
          {formatDate(form.date)}
        </Text>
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
            onDateChange(date);
          }}
        />
      )}

      {/* SAAT */}
      <Text
        style={[
          styles.label,
          {
            color: subTextColor,
          },
        ]}
      >
        Saat
      </Text>

      <TouchableOpacity
        style={[
          styles.timeButton,
          {
            backgroundColor,
          },
        ]}
        onPress={onOpenTimePicker}
        activeOpacity={0.7}
      >
        <Ionicons
          name="time"
          size={20}
          color={subTextColor}
          style={styles.icon}
        />

        <Text
          style={{
            color: textColor,
          }}
        >
          {formatTime(form.time)}
        </Text>
      </TouchableOpacity>

      {showTimePicker && (
        <DateTimePicker
          value={
            form.time instanceof Date
              ? form.time
              : new Date()
          }
          mode="time"
          display="default"
          onChange={(_event, time) => {
            onTimeChange(time);
          }}
        />
      )}

      {/* KAYDET */}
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
          İşlemi Tamamla ve Kaydet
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

  label: {
    fontWeight: 'bold',
    marginBottom: 8,
  },

  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',

    borderRadius: 12,
    padding: 15,

    marginBottom: 15,
  },

  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',

    borderRadius: 12,
    padding: 15,

    marginBottom: 30,
  },

  icon: {
    marginRight: 10,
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