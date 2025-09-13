"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { getFinancialData } from '@/lib/financial-data-service';
import type { FinancialData, Transaction } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subMonths, startOfMonth } from 'date-fns';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(value);
};

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [barChartData, setBarChartData] = useState<any[]>([]);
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

      <div className="grid gap-4">
        <Card>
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
      </div>
    </div>
  );
}
