import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

interface DataLoadErrorScreenProps {
  onRetry: () => void;
  onRestoreBackup: () => void;
}

// Kayıtlı veri okunamadığında gösterilir. Bu ekrandayken uygulama
// hiçbir şey kaydetmez; böylece bozuk da olsa eski veri, yeni
// boş bir veriyle ezilmez.
export default function DataLoadErrorScreen({
  onRetry,
  onRestoreBackup,
}: DataLoadErrorScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Ionicons name="warning" size={56} color="#F59E0B" />

        <Text style={styles.title}>Veriler okunamadı</Text>

        <Text style={styles.message}>
          Kayıtlı verileriniz açılırken bir sorun oluştu. Verileriniz
          silinmedi. Uygulamayı kapatıp açmayı ya da tekrar denemeyi
          deneyin. Sorun sürerse yedeğinizden geri yükleyebilirsiniz.
        </Text>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={onRetry}
          activeOpacity={0.7}
        >
          <Text style={styles.primaryText}>Tekrar Dene</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onRestoreBackup}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryText}>Yedekten Geri Yükle</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  title: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
  },

  message: {
    color: '#CBD5E1',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 30,
  },

  button: {
    width: '100%',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },

  primaryButton: {
    backgroundColor: '#14B8A6',
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: '#14B8A6',
  },

  primaryText: {
    color: '#FFF',
    fontWeight: 'bold',
  },

  secondaryText: {
    color: '#14B8A6',
    fontWeight: 'bold',
  },
});
