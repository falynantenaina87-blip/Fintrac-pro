
import { Transaction, FinancialProject, Budget } from './types';

export const CATEGORIES = [
  'Logement', 'Alimentation', 'Transport', 'Loisirs', 'Santé', 'Éducation', 'Shopping', 'Autres'
];

export const MOCK_TRANSACTIONS: Transaction[] = [];

export const MOCK_PROJECTS: FinancialProject[] = [];

export const MOCK_BUDGETS: Budget[] = [
  { id: 'b1', category: 'Alimentation', limit: 0, spent: 0, period: 'monthly' },
  { id: 'b2', category: 'Loisirs', limit: 0, spent: 0, period: 'monthly' },
  { id: 'b3', category: 'Shopping', limit: 0, spent: 0, period: 'monthly' },
  { id: 'b4', category: 'Logement', limit: 0, spent: 0, period: 'monthly' },
];
