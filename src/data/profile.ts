export type CustomerProfile = {
  name: string;
  /** Set at registration. Only Admin can change it. */
  phone: string;
  /** Every new booking starts with it. */
  address: string;
};

/** BACKEND(sample-data): what the customer entered at registration. */
export const sampleProfile: CustomerProfile = {
  name: 'Ali Khan',
  phone: '+92 300 1234567',
  address: 'DHA Phase 5, Lahore',
};
