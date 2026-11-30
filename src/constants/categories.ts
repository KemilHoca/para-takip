export const EXPENSE_CATEGORIES = [
  'Market',
  'Fatura',
  'Yatırım',
  'Giyim',
  'Abonelik',
  'Restoran',
  'Online Alışveriş',
  'Diğer',
];

export const CART_CATEGORIES = [
  'Market',
  'Giyim',
  'Online Alışveriş',
  'Restoran',
];

// Altın ya da dolarla doğrudan (bozdurmadan) yapılan giderlerde
// seçilebilen kategoriler. Sepet kategorileri TL fiyatlı ürün
// listesi istediği, "Yatırım" da TL ile alış olduğu için yoktur.
export const DIRECT_ASSET_EXPENSE_CATEGORIES =
  EXPENSE_CATEGORIES.filter(
    category =>
      category !== 'Yatırım' &&
      !CART_CATEGORIES.includes(category)
  );

export const isCartCategory = (category: string): boolean =>
  CART_CATEGORIES.includes(category);