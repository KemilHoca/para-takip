type DateInput = Date | string | number | null | undefined;

export const formatDate = (dateObj: DateInput): string => {
  if (!dateObj) return '';

  const d = new Date(dateObj);

  return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1)
    .toString()
    .padStart(2, '0')}.${d.getFullYear()}`;
};

export const formatTime = (dateObj: DateInput): string => {
  if (!dateObj) return '';

  const d = new Date(dateObj);

  return `${d.getHours().toString().padStart(2, '0')}:${d
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;
};

// Formdaki ayrı tarih ve saat seçimlerini tek bir ana
// birleştirir ve ISO metni olarak döndürür (saklama biçimi).
export const combineDateAndTime = (date: Date, time: Date): string => {
  const combined = new Date(date);

  combined.setHours(time.getHours(), time.getMinutes(), 0, 0);

  return combined.toISOString();
};

// Eski kayıtlardaki "gg.aa.yyyy" + "ss:dd" metinlerinden zaman
// damgası üretir. Okunamazsa 0 döner (en eski kabul edilir).
export const parseLegacyDateTime = (date?: string, time?: string): number => {
  const [day, month, year] = (date || '').split('.').map(Number);
  const [hours, minutes] = (time || '00:00').split(':').map(Number);

  if (!day || !month || !year) return 0;

  return new Date(year, month - 1, day, hours || 0, minutes || 0).getTime();
};

// Bir işlemin zamanını milisaniye olarak verir. Yeni kayıtlarda
// "timestamp" alanı, eski kayıtlarda tarih/saat metinleri kullanılır.
export const getTransactionTime = (tx: {
  timestamp?: string;
  date?: string;
  time?: string;
}): number => {
  if (tx.timestamp) {
    const parsed = Date.parse(tx.timestamp);

    if (!isNaN(parsed)) return parsed;
  }

  return parseLegacyDateTime(tx.date, tx.time);
};
