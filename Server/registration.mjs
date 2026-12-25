/**
 * The checks on what people type. The registration pages check the same things, but anyone can send
 * anything to a server. The messages are shown on the page, which translates them.
 */
import { Refused } from './errors.mjs';

/** The same names as `TRADES` in the Worker app, its form, and `categories.ts` in the Customer app. */
export const TRADES = [
  'Plumber',
  'Electrician',
  'Carpenter',
  'Painter',
  'AC Technician',
  'Mason',
  'Repair & Maintenance',
];
export const MAX_SKILLS = 15;
const REQUIRED = 'This field is required';

export const digits = (text) => String(text).replace(/\D/g, '');
/** "0300 1234567" and "+92 300 1234567" -> "+923001234567" */
export const toPhone = (text) => `+92${digits(text).replace(/^(0092|92|0)/, '')}`;

/** Today in Pakistan, as 2026-12-31. */
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Karachi' });
const yearsAgo = (years) => {
  const [year, month, day] = today().split('-');
  return `${year - years}-${month}-${day}`;
};
const isDate = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);

const shared = {
  fullName: { max: 80 },
  phone: {
    max: 20,
    check: (value) =>
      !/^\+923\d{9}$/.test(toPhone(value)) && 'Enter a mobile number like 0300 1234567',
  },
  address: { max: 200 },
  email: {
    max: 120,
    check: (value) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && 'Enter a valid email address',
  },
  password: { max: 200, check: (value) => value.length < 8 && 'Use at least 8 characters' },
};
const FORMS = {
  customer: { fields: shared, photos: { profilePhoto: null } },
  worker: {
    fields: {
      ...shared,
      dob: {
        check: (value) =>
          !isDate(value)
            ? 'Enter a valid value'
            : value > yearsAgo(18) && 'You must be at least 18 years old',
      },
      city: { max: 40 },
      trade: { check: (value) => !TRADES.includes(value) && 'Choose your trade' },
      experience: {
        check: (value) =>
          !(/^\d{1,2}$/.test(value) && Number(value) <= 60) && 'Enter a number from 0 to 60',
      },
      specialty: { max: 100 },
      serviceArea: { max: 100 },
      tools: { max: 200 },
      cnicNumber: {
        check: (value) => digits(value).length !== 13 && 'A CNIC number has 13 digits',
      },
      cnicExpiry: {
        check: (value) =>
          !isDate(value) ? 'Enter a valid value' : value < today() && 'This CNIC has expired',
      },
      username: {
        max: 30,
        check: (value) =>
          !/^[a-z0-9._]{3,}$/i.test(value) &&
          'Use at least 3 letters, numbers, dots or underscores',
      },
    },
    photos: {
      profilePhoto: 'Add a profile photo',
      cnicFront: 'Add a photo of the front',
      cnicBack: 'Add a photo of the back',
    },
  },
};

/** What is wrong with a form, by field. The page shows each message under its field. */
export const refuseForm = (problems) =>
  new Refused('Please check the form', 422, { problems });

/** Turns the FormData of a registration page into clean values, or refuses it. */
export async function readForm(role, data) {
  const { fields, photos } = FORMS[role];
  const problems = {};
  const values = {};
  for (const [name, { max = 60, check }] of Object.entries(fields)) {
    const given = data.get(name);
    // A password may start or end with a space.
    const value = typeof given !== 'string' ? '' : name === 'password' ? given : given.trim();
    const problem = !value ? REQUIRED : value.length > max ? 'This is too long' : check?.(value);
    if (problem) problems[name] = problem;
    values[name] = value;
  }
  const images = {};
  for (const [name, missing] of Object.entries(photos)) {
    const file = data.get(name);
    // A file field that was left empty arrives as an empty file.
    if (file instanceof Blob && file.size > 0) images[name] = Buffer.from(await file.arrayBuffer());
    else if (missing) problems[name] = missing;
  }
  if (Object.keys(problems).length > 0) throw refuseForm(problems);
  return {
    ...values,
    email: values.email.toLowerCase(),
    username: values.username?.toLowerCase(),
    phone: toPhone(values.phone),
    cnicNumber: values.cnicNumber && digits(values.cnicNumber),
    experience: Number(values.experience),
    language: data.get('language') === 'ur' ? 'ur' : 'en',
    images,
  };
}
