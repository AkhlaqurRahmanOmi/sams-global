export type CurrencyInfo = {
  code: string
  symbol: string
  name: string
}

export type CountryOption = {
  code: string
  name: string
  currency: string
}

export const CURRENCIES: readonly CurrencyInfo[] = [
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal' },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'SEK', symbol: 'SEK', name: 'Swedish Krona' },
]

export const COUNTRIES: readonly CountryOption[] = [
  { code: 'GB', name: 'United Kingdom', currency: 'GBP' },
  { code: 'IN', name: 'India', currency: 'INR' },
  { code: 'US', name: 'United States', currency: 'USD' },
  { code: 'AU', name: 'Australia', currency: 'AUD' },
  { code: 'CA', name: 'Canada', currency: 'CAD' },
  { code: 'IE', name: 'Ireland', currency: 'EUR' },
  { code: 'DE', name: 'Germany', currency: 'EUR' },
  { code: 'FR', name: 'France', currency: 'EUR' },
  { code: 'NL', name: 'Netherlands', currency: 'EUR' },
  { code: 'ES', name: 'Spain', currency: 'EUR' },
  { code: 'IT', name: 'Italy', currency: 'EUR' },
  { code: 'NZ', name: 'New Zealand', currency: 'NZD' },
  { code: 'SG', name: 'Singapore', currency: 'SGD' },
  { code: 'MY', name: 'Malaysia', currency: 'MYR' },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR' },
  { code: 'NG', name: 'Nigeria', currency: 'NGN' },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR' },
  { code: 'CN', name: 'China', currency: 'CNY' },
  { code: 'HK', name: 'Hong Kong', currency: 'HKD' },
  { code: 'JP', name: 'Japan', currency: 'JPY' },
  { code: 'CH', name: 'Switzerland', currency: 'CHF' },
  { code: 'SE', name: 'Sweden', currency: 'SEK' },
]

const CURRENCY_BY_CODE = new Map<string, CurrencyInfo>(
  CURRENCIES.map((c) => [c.code, c]),
)

const COUNTRY_BY_NAME = new Map<string, CountryOption>(
  COUNTRIES.map((c) => [c.name.toLowerCase(), c]),
)

export function getCurrencyInfo(code?: string | null): CurrencyInfo {
  const normalized = (code ?? 'GBP').trim().toUpperCase()
  return CURRENCY_BY_CODE.get(normalized) ?? { code: normalized || 'GBP', symbol: normalized || '£', name: normalized || 'British Pound' }
}

export function suggestedCurrencyForCountry(countryName?: string | null): string {
  const match = countryName ? COUNTRY_BY_NAME.get(countryName.trim().toLowerCase()) : undefined
  return match?.currency ?? 'GBP'
}

export function formatCurrencyAmount(amount: number, currencyCode: string): string {
  const info = getCurrencyInfo(currencyCode)
  const formatted = Math.round(amount).toLocaleString('en-GB')
  return info.symbol.length > 1 && !info.symbol.endsWith('$')
    ? `${info.symbol} ${formatted}`
    : `${info.symbol}${formatted}`
}
