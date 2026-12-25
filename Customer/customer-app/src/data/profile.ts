export type CustomerProfile = {
  name: string;
  /** The path of the photo on the server, or null: the photo is optional at registration. */
  photo: string | null;
  /** Set at registration. Only Admin can change it. */
  phone: string;
  /** Every new booking starts with it. */
  address: string;
};

/** Before anyone has logged in. */
export const NO_PROFILE: CustomerProfile = { name: '', photo: null, phone: '', address: '' };
