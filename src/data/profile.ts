import type { ImageSourcePropType } from 'react-native';

export type WorkerProfile = {
  name: string;
  trade: string;
  avatar: ImageSourcePropType;
  verified: boolean;
  /** Read-only: these come from completed jobs. */
  rating: number;
  jobCount: number;
  skills: string[];
  yearsExperience: number;
  serviceArea: string;
  about: string;
};

export const ABOUT_LIMIT = 300;

/** The same services as in the Customer app and the registration form. */
export const TRADES = [
  'Plumber',
  'Electrician',
  'Carpenter',
  'Painter',
  'AC Technician',
  'Mason',
  'Repair & Maintenance',
] as const;

export const EXPERIENCE_YEARS = Array.from({ length: 20 }, (_, index) => index + 1);

/** BACKEND(sample-data): replace with the API response. */
export const sampleProfile: Omit<WorkerProfile, 'jobCount'> = {
  name: 'Usman Ahmed',
  trade: 'Plumber',
  avatar: require('../../assets/worker/usman-ahmed.jpg'),
  verified: true,
  rating: 4.9,
  skills: ['Leak Repair', 'Tap & Pipe Fix', 'Drainage', 'Water Pumps', 'Bathroom Fittings'],
  yearsExperience: 5,
  serviceArea: 'DHA Phase 5, Phase 6 & nearby Lahore',
  about: '',
};
