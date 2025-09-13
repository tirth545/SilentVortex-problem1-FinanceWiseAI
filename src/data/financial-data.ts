import type { FinancialData } from '@/types';
import { subMonths, formatISO } from 'date-fns';

const now = new Date();

export const mockFinancialData: FinancialData = {
  assets: [
    { id: 'asset-1', type: 'Bank Balance', name: 'Savings Account', value: 50000 },
    { id: 'asset-2', type: 'Bank Balance', name: 'Checking Account', value: 15000 },
    { id: 'asset-3', type: 'Property', name: 'Primary Residence', value: 500000 },
    { id: 'asset-4', type: 'Vehicle', name: '2022 SUV', value: 25000 },
  ],
  liabilities: [
    { id: 'lia-1', type: 'Loan', name: 'Mortgage', amount: 350000, interestRate: 3.5 },
    { id: 'lia-2', type: 'Credit Card Debt', name: 'Visa Card', amount: 5000, interestRate: 18.9 },
    { id: 'lia-3', type: 'Loan', name: 'Car Loan', amount: 15000, interestRate: 4.2 },
  ],
  transactions: [
    // Last month
    { id: 'txn-1', date: formatISO(subMonths(now, 1)), description: 'Salary Deposit', amount: 6000, category: 'Income' },
    { id: 'txn-2', date: formatISO(subMonths(now, 1)), description: 'Mortgage Payment', amount: -2200, category: 'Expense' },
    { id: 'txn-3', date: formatISO(subMonths(now, 1)), description: 'Groceries', amount: -450, category: 'Expense' },
    { id: 'txn-4', date: formatISO(subMonths(now, 1)), description: 'Restaurant Dinner', amount: -120, category: 'Expense' },
    { id: 'txn-5', date: formatISO(subMonths(now, 1)), description: 'Gasoline', amount: -60, category: 'Expense' },
    { id: 'txn-6', date: formatISO(subMonths(now, 1)), description: 'Electricity Bill', amount: -150, category: 'Expense' },
    { id: 'txn-7', date: formatISO(subMonths(now, 1)), description: 'Internet Bill', amount: -80, category: 'Expense' },
    { id: 'txn-8', date: formatISO(subMonths(now, 1)), description: 'Stock Dividend', amount: 50, category: 'Income' },

    // 2 months ago
    { id: 'txn-9', date: formatISO(subMonths(now, 2)), description: 'Salary Deposit', amount: 6000, category: 'Income' },
    { id: 'txn-10', date: formatISO(subMonths(now, 2)), description: 'Mortgage Payment', amount: -2200, category: 'Expense' },
    { id: 'txn-11', date: formatISO(subMonths(now, 2)), description: 'Groceries', amount: -400, category: 'Expense' },
    { id: 'txn-12', date: formatISO(subMonths(now, 2)), description: 'Flight tickets', amount: -800, category: 'Expense' },
    { id: 'txn-13', date: formatISO(subMonths(now, 2)), description: 'Car Insurance', amount: -120, category: 'Expense' },
    
    // 3 months ago
    { id: 'txn-14', date: formatISO(subMonths(now, 3)), description: 'Salary Deposit', amount: 5800, category: 'Income' },
    { id: 'txn-15', date: formatISO(subMonths(now, 3)), description: 'Mortgage Payment', amount: -2200, category: 'Expense' },
    { id: 'txn-16', date: formatISO(subMonths(now, 3)), description: 'Groceries', amount: -500, category: 'Expense' },
    { id: 'txn-17', date: formatISO(subMonths(now, 3)), description: 'New Laptop', amount: -1500, category: 'Expense' },
    { id: 'txn-18', date: formatISO(subMonths(now, 3)), description: 'Consulting Gig', amount: 500, category: 'Income' },
  ],
  epfBalance: {
    currentBalance: 120000,
    employeeContribution: 300,
    employerContribution: 300,
    growthRate: 7.5,
  },
  creditScore: {
    score: 750,
    rating: 'Good',
  },
  investments: [
    { id: 'inv-1', type: 'Stock', name: 'Tech Corp (TC)', units: 100, currentValue: 15000 },
    { id: 'inv-2', type: 'Mutual Fund', name: 'Global Growth Fund', units: 500, currentValue: 25000 },
    { id: 'inv-3', type: 'Bond', name: 'Government Bond 2040', units: 10, currentValue: 10000 },
  ],
};
