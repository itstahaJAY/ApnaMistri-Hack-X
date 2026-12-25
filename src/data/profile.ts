import type { ImageSourcePropType } from 'react-native';

import { photoUrl } from '../services/api';

export type WorkerProfile = {
  name: string;
  trade: string;
  /** The path of the photo on the server. It is set at registration. */
  photo: string | null;
  verified: boolean;
  /** Read-only: these come from completed jobs. The rating is null until the first one. */
  rating: number | null;
  jobCount: number;
  skills: string[];
  yearsExperience: number;
  serviceArea: string;
  about: string;
};

/** The server has the same limits. */
export const ABOUT_LIMIT = 300;
export const MAX_SKILLS = 15;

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

/** Before anyone has logged in. */
export const NO_PROFILE: WorkerProfile = {
  name: '',
  trade: '',
  photo: null,
  verified: false,
  rating: null,
  jobCount: 0,
  skills: [],
  yearsExperience: 0,
  serviceArea: '',
  about: '',
};

/** Without a photo the circle stays empty. */
export const avatarOf = ({ photo }: WorkerProfile): ImageSourcePropType => ({
  uri: photo ? photoUrl(photo) : undefined,
});
/** "4.9", or "New" for a worker nobody has rated. The text still has to be translated. */
export const ratingOf = ({ rating }: WorkerProfile) => rating?.toFixed(1) ?? 'New';
