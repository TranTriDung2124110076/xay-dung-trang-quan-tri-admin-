import { Currency } from '../types';

/**
 * Sinh chuỗi UUID v4 chuẩn RFC 4122 dùng cho bản ghi ngoại tuyến và Idempotency Key.
 */
export function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Định dạng hiển thị số tiền theo đúng quy tắc của từng loại tiền tệ (VND, USD, EUR, JPY, KRW...).
 */
export function formatCurrency(
  amount: string | number | undefined | null,
  currency?: Partial<Currency> | null
): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) {
    return '0 ₫';
  }

  const code = currency?.code ?? 'VND';
  const symbol = currency?.symbol ?? (code === 'USD' ? '$' : code === 'EUR' ? '€' : code === 'JPY' ? '¥' : code === 'KRW' ? '₩' : '₫');
  const decimals = currency?.decimal_places ?? (code === 'USD' || code === 'EUR' ? 2 : 0);
  const thousandSep = currency?.thousand_separator ?? (code === 'VND' || code === 'EUR' ? '.' : ',');
  const decimalSep = currency?.decimal_separator ?? (code === 'VND' || code === 'EUR' ? ',' : '.');
  const position = currency?.symbol_position ?? (code === 'VND' ? 'after' : 'before');

  const isNegative = num < 0;
  const absFixed = Math.abs(num).toFixed(decimals);
  const [intPart, decPart] = absFixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
  const numberStr = decimals > 0 && decPart ? `${formattedInt}${decimalSep}${decPart}` : formattedInt;

  const withSymbol = position === 'before' ? `${symbol}${numberStr}` : `${numberStr} ${symbol}`;
  return isNegative ? `-${withSymbol}` : withSymbol;
}

/**
 * Định dạng ngày giờ thân thiện theo ngôn ngữ đã chọn.
 */
export function formatDate(dateStr?: string | null, includeTime = false): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);

  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();

  if (!includeTime) {
    return `${dd}/${mm}/${yyyy}`;
  }

  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}