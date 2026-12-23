export interface CountryData {
    name: string;
    code: string;
    currency: string;
    symbol: string;
    rate: number; // Conversion from USD
    localPayment: string;
}

export const COUNTRIES: CountryData[] = [
    { name: "United States", code: "US", currency: "USD", symbol: "$", rate: 1, localPayment: "PayPal" },
    { name: "India", code: "IN", currency: "INR", symbol: "₹", rate: 83.5, localPayment: "Paytm" },
    { name: "United Kingdom", code: "GB", currency: "GBP", symbol: "£", rate: 0.79, localPayment: "Stripe" },
    { name: "Canada", code: "CA", currency: "CAD", symbol: "$", rate: 1.35, localPayment: "Stripe" },
    { name: "Australia", code: "AU", currency: "AUD", symbol: "$", rate: 1.52, localPayment: "Square" },
    { name: "Germany", code: "DE", currency: "EUR", symbol: "€", rate: 0.92, localPayment: "Klarna" },
    { name: "France", code: "FR", currency: "EUR", symbol: "€", rate: 0.92, localPayment: "Stripe" },
    { name: "Japan", code: "JP", currency: "JPY", symbol: "¥", rate: 150, localPayment: "PayPay" },
    { name: "Brazil", code: "BR", currency: "BRL", symbol: "R$", rate: 5.0, localPayment: "Pix" },
    { name: "South Africa", code: "ZA", currency: "ZAR", symbol: "R", rate: 19.0, localPayment: "SnapScan" },
];

/**
 * Attempts to guess the user's country code based on their browser's time zone.
 */
export function guessCountryCode(): string {
    if (typeof Intl === 'undefined' || !Intl.DateTimeFormat) return 'US';
    
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    if (tz.includes('Calcutta') || tz.includes('Kolkata') || tz.includes('Delhi') || tz.includes('Mumbai') || tz.includes('Chennai')) return 'IN';
    if (tz.includes('London')) return 'GB';
    if (tz.includes('Paris') || tz.includes('Europe/')) return 'FR'; // Default EU
    if (tz.includes('Berlin')) return 'DE';
    if (tz.includes('Tokyo')) return 'JP';
    if (tz.includes('Sydney') || tz.includes('Melbourne')) return 'AU';
    if (tz.includes('Toronto') || tz.includes('Vancouver')) return 'CA';
    if (tz.includes('Sao_Paulo')) return 'BR';
    if (tz.includes('Johannesburg')) return 'ZA';
    
    return 'US';
}
