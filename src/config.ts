// Where the data comes from. The sheet must be shared as "Anyone with the link: Viewer".
export const SHEET_ID = '1fHEnfnvZ4cBcAhEgvIwx2oXi90DEYq-oK7bcII0qHG0';
export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`;
export const TRANSACTIONS_TAB = 'All Transactions';
export const REMINDERS_TAB = 'Reminders';

// Live USD to INR rate (European Central Bank via Frankfurter, free, no key).
export const FX_URL = 'https://api.frankfurter.dev/v1/latest?base=USD&symbols=INR';

export const ACCENT = '#facc15';

// Link of the Apps Script web app that adds a payment to the sheet (see apps-script/Code.gs). Leave empty until it is set up.
export const ADD_PAYMENT_URL = 'https://script.google.com/macros/s/AKfycbx1TGS117tMk66Rzo1d5Gxy7NfdK6u_Wcf0JR8MwB9Voo8gzACm8dNQdbKojLFOOV1I/exec';
