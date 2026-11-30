import { useColorScheme } from 'react-native';

import { COLORS } from '../constants/colors';

import type { AppTheme, CustomColors } from '../types/ui';

export interface ThemeColors {
  bg: string;
  card: string;
  text: string;
  subText: string;
  border: string;
  primary: string;
}

// Seçilen temaya göre ekranlarda kullanılan renkleri döndürür.
// "system" teması telefonun açık/koyu ayarını izler.
export default function useThemeColors(
  appTheme: AppTheme,
  customColors: CustomColors
): ThemeColors {
  const systemColorScheme = useColorScheme();

  if (appTheme === 'custom') {
    return {
      ...COLORS.dark,
      bg: customColors.bg,
      primary: customColors.btn,
    };
  }

  if (appTheme === 'system') {
    return COLORS[systemColorScheme === 'light' ? 'light' : 'dark'];
  }

  return COLORS[appTheme];
}
