/**
 * The price an app shows before anyone has made an offer. It is a simple rule, not a model: a usual
 * price for the trade, and a little more for experience. The two sides agree on the real price.
 */
const USUAL_PKR = {
  Plumber: 2200,
  Electrician: 2000,
  Carpenter: 2800,
  Painter: 4500,
  'AC Technician': 3000,
  Mason: 4000,
  'Repair & Maintenance': 1800,
};

export function startingPrice(trade, yearsExperience) {
  const experience = 1 + Math.min(yearsExperience, 20) * 0.02;
  return Math.round(((USUAL_PKR[trade] ?? 2000) * experience) / 100) * 100;
}
