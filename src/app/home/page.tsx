"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { getFinancialData } from '@/lib/financial-data-service';
import type { FinancialData, Transaction } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, subMonths, startOfMonth } from 'date-fns';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(value);
};

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const PIE_CHART_EXCLUSIONS = [
  'Mortgage Payment',
  'New Laptop',
  'Groceries',
  'Flight tickets',
  'Electricity Bill',
  'Restaurant Dinner',
  'Car Insurance',
  'Internet Bill',
  'Gasoline',
  'Salary Deposit', // Not an expense, but good to exclude
  'Consulting Gig',
  'Stock Dividend',
];


export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [barChartData, setBarChartData] = useState<any[]>([]);
  const [pieChartData, setPieChartData] = useState<{ name: string; value: number }[]>([]);
  const [topSpendingCategory, setTopSpendingCategory] = useState<{ name: string, value: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      const fetchData = async () => {
        try {
          const data = await getFinancialData(user.uid);
          setFinancialData(data);
          processBarChartData(data.transactions);
          processPieChartData(data.transactions);
        } catch (error) {
          console.error("Failed to fetch financial data:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [user, router]);

  const processBarChartData = (transactions: Transaction[]) => {
    const months = Array.from({ length: 3 }, (_, i) => subMonths(new Date(), i));
    const monthlyData = months.map(month => {
      const monthStart = startOfMonth(month);
      const monthName = format(monthStart, 'MMM');
      
      const monthlyTransactions = transactions.filter(t => format(new Date(t.date), 'yyyy-MM') === format(monthStart, 'yyyy-MM'));
      
      const income = monthlyTransactions
        .filter(t => t.category === 'Income')
        .reduce((acc, t) => acc + t.amount, 0);
        
      const expense = monthlyTransactions
        .filter(t => t.category !== 'Income')
        .reduce((acc, t) => acc + Math.abs(t.amount), 0);

      return { name: monthName, Income: income, Expenses: expense };
    }).reverse();

    setBarChartData(monthlyData);
  };
  
  const processPieChartData = (transactions: Transaction[]) => {
    const expenseByCategory = transactions
      .filter(t => t.category === 'Expense' && !PIE_CHART_EXCLUSIONS.includes(t.description))
      .reduce((acc, t) => {
        // Use description as the category for more granular insight
        const category = t.description;
        const amount = Math.abs(t.amount);
        if (!acc[category]) {
          acc[category] = 0;
        }
        acc[category] += amount;
        return acc;
      }, {} as Record<string, number>);

    const sortedCategories = Object.entries(expenseByCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
    
    if (sortedCategories.length > 0) {
      setTopSpendingCategory(sortedCategories[0]);
    }

    setPieChartData(sortedCategories.slice(0, 5)); // Take top 5 for the pie chart
  };

  if (loading || !financialData) {
    return <div className="flex items-center justify-center min-h-screen">Loading financial dashboard...</div>;
  }
  
  const netWorth = financialData.assets.reduce((sum, asset) => sum + asset.value, 0) - financialData.liabilities.reduce((sum, lia) => sum + lia.amount, 0);

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Financial Overview</h1>
        <p className="text-muted-foreground">A summary of your financial health.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Net Worth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(netWorth)}</p>
            <p className="text-xs text-muted-foreground">Total Assets - Total Liabilities</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Assets</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(financialData.assets.reduce((s, a) => s + a.value, 0))}</p>
             <p className="text-xs text-muted-foreground">{financialData.assets.length} assets</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Liabilities</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(financialData.liabilities.reduce((s, l) => s + l.amount, 0))}</p>
            <p className="text-xs text-muted-foreground">{financialData.liabilities.length} liabilities</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle>Credit Score</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{financialData.creditScore.score}</p>
            <p className="text-xs text-muted-foreground">{financialData.creditScore.rating} Rating</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Income vs. Expenses</CardTitle>
            <CardDescription>Comparison for the last 3 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `₹${Number(value) / 1000}k`} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    cursor={{ fill: 'hsl(var(--muted))' }}
                  />
                  <Legend />
                  <Bar dataKey="Income" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Top Spending Categories</CardTitle>
            <CardDescription>Your top 5 expense categories.</CardDescription>
          </CardHeader>
          <CardContent>
             <div style={{ width: '100%', height: 300 }}>
              {pieChartData.length > 0 ? (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                        const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                        const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                        return (
                          <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                            {`${(percent * 100).toFixed(0)}%`}
                          </text>
                        );
                      }}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                    <Legend iconSize={10} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No spending data to display.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
