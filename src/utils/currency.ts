type AmountValue = string | number | null | undefined;

// Kullanıcının yazdığı sayıyı JavaScript'in anlayacağı biçime çevirir.
// Hem Türkçe biçimi ("1.250,50") hem de bazı Android klavyelerinin
// yalnızca nokta sunduğu biçimi ("10.50") doğru okur.
//
// - Virgül varsa: noktalar binlik ayırıcı, son virgül ondalık.
// - Birden fazla nokta varsa ("1.250.000"): hepsi binlik ayırıcı.
// - Tek nokta varsa: ondalık sayılır. TL tutarlarında noktadan sonra
//   tam 3 hane geliyorsa ("1.250") binlik ayırıcı kabul edilir;
//   altın gramında ("1.250 gr") her zaman ondalıktır.
const normalizeNumberString = (
  raw: string,
  threeDigitDotIsThousands: boolean
): string => {
  const s = raw.trim().replace(/\s/g, '');

  if (s.includes(',')) {
    const withoutDots = s.replace(/\./g, '');
    const lastComma = withoutDots.lastIndexOf(',');

    return (
      withoutDots.slice(0, lastComma).replace(/,/g, '') +
      '.' +
      withoutDots.slice(lastComma + 1)
    );
  }

  const dotCount = (s.match(/\./g) || []).length;

  if (dotCount > 1) {
    return s.replace(/\./g, '');
  }

  if (dotCount === 1 && threeDigitDotIsThousands) {
    const decimals = s.split('.')[1];

    if (decimals.length === 3) {
      return s.replace('.', '');
    }
  }

  return s;
};

export const parseAmount = (val: AmountValue): number => {
  if (typeof val === 'number') return val;
  if (!val) return 0;

  const parsed = parseFloat(
    normalizeNumberString(val.toString(), true)
  );

  return isNaN(parsed) ? 0 : roundTo(parsed, 2);
};

// Kayıtlı bir sayıyı düzenleme formuna koymak için Türkçe
// biçime çevirir (10.5 → "10,5"). Binlik ayırıcı eklenmez ki
// kullanıcı düzenlerken karışıklık olmasın.
export const toInputAmount = (num: AmountValue): string => {
  const value = Number(num) || 0;

  return value === 0
    ? '0'
    : String(value).replace('.', ',');
};

export const formatAmount = (num: AmountValue): string => {
  return Number(num || 0).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const parseAssetAmount = (val: AmountValue): number => {
  if (typeof val === 'number') return val;
  if (!val) return 0;

  const parsed = parseFloat(
    normalizeNumberString(val.toString(), false)
  );

  return isNaN(parsed) ? 0 : roundTo(parsed, 4);
};

export const formatAssetAmount = (num: AmountValue): string => {
  return Number(num || 0).toLocaleString('tr-TR');
};

// Tutar alanlarının başlığında gösterilen birim.
export const amountUnitLabel = (
  assetType: 'cash' | 'bank' | 'gold' | 'dollar'
): string =>
  assetType === 'gold'
    ? 'Gram'
    : assetType === 'dollar'
      ? 'Dolar'
      : 'TL';

// --- YUVARLAMA ---
// JavaScript'te 0.1 + 0.2 = 0.30000000000000004 gibi kayan nokta
// hataları oluşur. Bakiyeler her işlemden sonra yuvarlanarak
// bu hataların birikmesi engellenir.

const roundTo = (value: number, decimals: number): number => {
  const factor = 10 ** decimals;
  const rounded =
    Math.round((value + Number.EPSILON) * factor) / factor;

  // -0 değerini 0'a çevir
  return rounded === 0 ? 0 : rounded;
};

// TL ve dolar tutarları: kuruş/sent hassasiyeti
export const roundMoney = (value: number): number =>
  roundTo(Number(value) || 0, 2);

// Altın gramı: miligramın altına kadar hassasiyet
export const roundGrams = (value: number): number =>
  roundTo(Number(value) || 0, 4);
