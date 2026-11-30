import { randomUUID } from 'expo-crypto';

// Cüzdan, işlem, banka hesabı ve ürün kimlikleri için
// çakışma riski olmayan UUID v4 üretir.
export const generateId = (): string => randomUUID();
