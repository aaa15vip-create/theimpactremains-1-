export interface IsbnResult {
  ean13: string;
  checkDigitOk: boolean;
  wasConvertedFromIsbn10: boolean;
  errorAr?: string;
}

export function normalizeIsbnToEan13(rawIsbn: string): IsbnResult {
  const clean = (rawIsbn || '').replace(/[^0-9X]/gi, '').toUpperCase();
  if (!clean) {
    return { ean13: '', checkDigitOk: false, wasConvertedFromIsbn10: false, errorAr: 'رقم ISBN فارغ.' };
  }
  if (clean.length === 10) {
    const core = '978' + clean.slice(0, 9);
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(core[i], 10) * (i % 2 === 0 ? 1 : 3);
    }
    const check = (10 - (sum % 10)) % 10;
    const ean13 = core + check;
    return { ean13, checkDigitOk: true, wasConvertedFromIsbn10: true };
  }
  if (clean.length === 13) {
    return { ean13: clean, checkDigitOk: true, wasConvertedFromIsbn10: false };
  }
  return { ean13: '', checkDigitOk: false, wasConvertedFromIsbn10: false, errorAr: 'رقم ISBN غير صالح (يجب أن يكون 10 أو 13 خانة).' };
}
