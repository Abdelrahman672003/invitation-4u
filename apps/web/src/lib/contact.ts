/**
 * How customers reach support. An empty value is simply not shown on the Contact page.
 * WhatsApp number: digits only with the country code, no plus or spaces.
 */
export const SUPPORT_EMAIL =
  (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) || 'invitation4u4u@gmail.com';
export const SUPPORT_WHATSAPP = '201556060245';

/** Business contact details shown publicly (a payment-provider requirement). */
export const BUSINESS_PHONE = '+20 101 620 3200';
export const BUSINESS_ADDRESS = '9 Elsafwa Towers, Elarbeen, Suez, Egypt';
