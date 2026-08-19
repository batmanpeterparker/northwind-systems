/* ====================================================================
   constants.js — shared reference data and derived-value helpers
   --------------------------------------------------------------------
   Defined once and imported everywhere. Adding a new service means
   editing one line here, and the public form, the dashboard filter,
   and the dashboard's own form all pick it up.
   ==================================================================== */

export const STAGES   = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'];
export const SERVICES  = ['Technical audit', 'Legacy migration', 'Integration work', 'Team embedding', 'Not sure yet'];
export const BUDGETS    = ['Under ₹5 lakh', '₹5–15 lakh', '₹15–40 lakh', 'Over ₹40 lakh', 'Need guidance'];
export const OWNERS      = ['Unassigned', 'Ravi', 'Priya', 'Tom'];

/* How likely a deal at each stage is to close. Used for the weighted
   forecast — a Proposal is worth more to a forecast than a cold New. */
export const STAGE_WEIGHT = { New: 0.1, Qualified: 0.3, Proposal: 0.6, Won: 1, Lost: 0 };

/* A budget range isn't a number, so we take the midpoint of each band
   to get something we can add up. */
export const BUDGET_MIDPOINT = {
  'Under ₹5 lakh': 300000,
  '₹5–15 lakh':    1000000,
  '₹15–40 lakh':   2750000,
  'Over ₹40 lakh': 5000000,
  'Need guidance':       0
};

export const STALE_AFTER_DAYS = 7;

/* --- Formatting ---------------------------------------------------- */

export function rupees(n) {
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(1) + ' cr';
  if (n >= 100000)   return '₹' + (n / 100000).toFixed(1) + ' L';
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/* --- Derived values -------------------------------------------------
   None of these are stored on the record. They're calculated from what
   IS stored, every render. That way a deal's value can never disagree
   with the budget band it came from.
   -------------------------------------------------------------------- */

export function valueOf(deal) {
  return BUDGET_MIDPOINT[deal.budget] || 0;
}

export function daysSince(iso) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.floor((Date.now() - then) / 86400000);
}

/* Attach the calculated fields to each deal in one pass. */
export function enrich(deals) {
  return deals.map(d => {
    const age = daysSince(d.received);
    return {
      ...d,
      value: valueOf(d),
      age,
      isStale: age > STALE_AFTER_DAYS && d.stage !== 'Won' && d.stage !== 'Lost'
    };
  });
}
