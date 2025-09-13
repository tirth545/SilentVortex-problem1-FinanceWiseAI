export type Asset = {
  id: string;
  type: string;
  name: string;
  value: number;
};

export type Liability = {
  id: string;
  type: string;
  name: string;
  amount: number;
  interestRate: number;
};

export type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: 'Income' | 'Expense' | 'Transfer';
};

export type EpfBalance = {
  currentBalance: number;
  employeeContribution: number;
  employerContribution: number;
  growthRate: number;
};

export type CreditScore = {
  score: number;
  rating: 'Excellent' | 'Good' | 'Fair' | 'Poor';
};

export type Investment = {
  id: string;
  type: 'Stock' | 'Mutual Fund' | 'Bond';
  name: string;
  units: number;
  currentValue: number;
};

export type FinancialData = {
  assets: Asset[];
  liabilities: Liability[];
  transactions: Transaction[];
  epfBalance: EpfBalance;
  creditScore: CreditScore;
  investments: Investment[];
};

export type DataCategory = keyof FinancialData;

export type Permissions = Record<DataCategory, boolean>;

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
};
