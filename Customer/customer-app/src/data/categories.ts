import type { IconName } from '../components/MdIcon';

export const CATEGORIES = [
  {
    name: 'Carpenter',
    icon: 'hammer',
    specialty: 'Carpentry Specialist',
    jobs: ['Furniture', 'Doors', 'Cabinets', 'Wood'],
    urdu: ['tarkhan', 'lakri', 'darwaza', 'almari'],
  },
  {
    name: 'Plumber',
    icon: 'faucet',
    specialty: 'Plumbing Specialist',
    jobs: ['Leaks', 'Taps', 'Pipes', 'Drains', 'Toilet', 'Geyser', 'Water pump'],
    urdu: ['nal', 'nalka', 'tooti', 'pani', 'motor', 'gutter'],
  },
  {
    name: 'Electrician',
    icon: 'lightning-bolt',
    specialty: 'Electrical Specialist',
    jobs: ['Wiring', 'Lights', 'Fans', 'Switches', 'Sockets', 'Power'],
    urdu: ['bijli', 'pankha', 'batti', 'taar'],
  },
  {
    name: 'Painter',
    icon: 'format-paint',
    specialty: 'Painting Specialist',
    jobs: ['Walls', 'Ceilings', 'Polish', 'Colour'],
    urdu: ['rang', 'deewar'],
  },
  {
    name: 'AC Technician',
    icon: 'air-conditioner',
    specialty: 'Air Conditioning Specialist',
    jobs: ['Cooling', 'Gas refill', 'AC service', 'Air conditioner'],
    urdu: ['thanda', 'gas'],
  },
  {
    name: 'Mason',
    icon: 'wall',
    specialty: 'Masonry Specialist',
    jobs: ['Bricks', 'Plaster', 'Tiles', 'Cement'],
    urdu: ['raj', 'eent', 'eint'],
  },
  {
    name: 'Repair & Maintenance',
    icon: 'tools',
    specialty: 'Home Repair Specialist',
    jobs: ['Small repairs', 'Fittings', 'Handyman', 'Drilling'],
    urdu: ['marammat', 'maramat'],
  },
] as const satisfies readonly {
  name: string;
  icon: IconName;
  specialty: string;
  /** What customers may type instead of the name. The first three are shown as examples. */
  jobs: readonly string[];
  /** The same in Roman Urdu. These are found in both languages. */
  urdu: readonly string[];
}[];

export type Category = (typeof CATEGORIES)[number]['name'];

export const findCategory = (name?: string | null) => CATEGORIES.find((item) => item.name === name);

const toWords = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
    // "plumbers" also finds "Plumber".
    .map((word) => (word.length > 3 ? word.replace(/s$/, '') : word));

/** Categories that fit what the customer typed, best match first. */
export function suggestCategories(query: string) {
  const typed = toWords(query);
  if (typed.length === 0) return [];
  const matches = (text: string, parts = typed) => {
    const words = toWords(text);
    return parts.some((part) => words.some((word) => word.startsWith(part)));
  };
  // One or two letters fit too many jobs to be a useful suggestion.
  const jobWords = typed.filter((part) => part.length > 2);
  const byName = CATEGORIES.filter(({ name }) => matches(name));
  const byJob = CATEGORIES.filter(
    ({ name, jobs, urdu }) =>
      !matches(name) && [...jobs, ...urdu].some((job) => matches(job, jobWords)),
  );
  return [...byName, ...byJob];
}
