const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function formatNumberBn(value: number | string): string {
  const formatted =
    typeof value === 'number' && Number.isFinite(value)
      ? value.toLocaleString('en-US')
      : String(value);

  return formatted.replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export function formatBDT(amount: number, locale: 'en' | 'bn' = 'en'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = safeAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (locale === 'bn') {
    return `৳${formatNumberBn(formatted)}`;
  }

  return `৳${formatted}`;
}
