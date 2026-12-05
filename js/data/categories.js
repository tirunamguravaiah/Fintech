/* ==========================================================================
   FINORA Categories – Income, Expense & Savings Goal Definitions
   ========================================================================== */

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Other',
];

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Housing',
  'Healthcare',
  'Entertainment',
  'Education',
  'Bills',
  'Other',
];

export const GOAL_CATEGORIES = [
  'Emergency fund',
  'Travel',
  'Education',
  'Vehicle',
  'Home',
  'Personal',
];

export const CATEGORY_META = {
  Salary: { color: '#073D32', icon: 'briefcase' },
  Freelance: { color: '#16A36A', icon: 'laptop' },
  Business: { color: '#103F34', icon: 'building-2' },
  Investment: { color: '#9BE86A', icon: 'trending-up' },
  Food: { color: '#16A36A', icon: 'utensils' },
  Shopping: { color: '#073D32', icon: 'shopping-bag' },
  Transportation: { color: '#E8B45D', icon: 'car' },
  Housing: { color: '#103F34', icon: 'home' },
  Healthcare: { color: '#B91C1C', icon: 'heart-pulse' },
  Entertainment: { color: '#4B5550', icon: 'film' },
  Education: { color: '#0E4D40', icon: 'graduation-cap' },
  Bills: { color: '#5C635E', icon: 'receipt' },
  Other: { color: '#848C86', icon: 'layers' },
  'Emergency fund': { color: '#15803D', icon: 'shield-check' },
  Travel: { color: '#0E4D40', icon: 'plane' },
  Vehicle: { color: '#B45309', icon: 'car' },
  Home: { color: '#073D32', icon: 'home' },
  Personal: { color: '#5C635E', icon: 'user' },
};

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || { color: '#87918B', icon: 'circle-dot' };
}
