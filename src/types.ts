export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: TransactionType;
  date: string;
  note: string;
}

export const CATEGORIES = {
  expense: [
    'Ovqatlanish',
    'Transport',
    'O\'yin-kulgu',
    'Uy-joy',
    'Salomatlik',
    'Kiyim-kechak',
    'Ta\'lim',
    'Boshqa'
  ],
  income: [
    'Ish haqi',
    'Bonus',
    'Sovg\'a',
    'Investitsiya',
    'Boshqa'
  ]
};
