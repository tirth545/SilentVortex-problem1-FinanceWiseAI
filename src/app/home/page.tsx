"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { getFinancialData } from '@/lib/financial-data-service';
import type { FinancialData, Transaction, Investment } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, subMonths, startOfMonth } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(value);
};

// Colors for the pie chart, aligning with the app's theme
const PIE_CHART_COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const spendingCategoriesToExclude = [
  'Mortgage Payment',
  'Salary Deposit',
  'Stock Dividend',
  'Consulting Gig'
];

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [barChartData, setBarChartData] = useState<any[]>([]);
  const [investmentChartData, setInvestmentChartData] = useState<any[]>([]);
  const [spendingChartData, setSpendingChartData] = useState<any[]>([]);
  const [topInvestments, setTopInvestments] = useState<Investment[]>([]);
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
          processInvestmentData(data.investments);
          processSpendingData(data.transactions);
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
  
  const processSpendingData = (transactions: Transaction[]) => {
      const expenses = transactions.filter(
        t => t.category === 'Expense' && !spendingCategoriesToExclude.includes(t.description)
      );
      
      const spendingByCategory = expenses.reduce((acc, t) => {
        const category = t.description; // Using description as category as per previous logic
        acc[category] = (acc[category] || 0) + Math.abs(t.amount);
        return acc;
      }, {} as Record<string, number>);

      const totalSpending = Object.values(spendingByCategory).reduce((sum, amount) => sum + amount, 0);

      const chartData = Object.entries(spendingByCategory)
        .map(([name, value]) => ({
          name,
          value,
          percentage: totalSpending > 0 ? (value / totalSpending) * 100 : 0,
        }))
        .sort((a,b) => b.value - a.value)
        .slice(0, 5); // Take top 5

      setSpendingChartData(chartData);
  }

  const processInvestmentData = (investments: Investment[]) => {
    const totalValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
    
    const allocation = investments.reduce((acc, inv) => {
      acc[inv.type] = (acc[inv.type] || 0) + inv.currentValue;
      return acc;
    }, {} as Record<string, number>);

    const chartData = Object.entries(allocation).map(([name, value]) => ({
      name,
      value,
      percentage: totalValue > 0 ? (value / totalValue) * 100 : 0,
    }));
    
    setInvestmentChartData(chartData);
    
    const sortedInvestments = [...investments].sort((a, b) => b.currentValue - a.currentValue);
    setTopInvestments(sortedInvestments.slice(0, 3));
  };


  if (loading || !financialData) {
    return <div className="flex items-center justify-center min-h-screen">Loading financial dashboard...</div>;
  }
  
  const netWorth = financialData.assets.reduce((sum, asset) => sum + asset.value, 0) - financialData.liabilities.reduce((sum, lia) => sum + lia.amount, 0);
  const totalInvestmentValue = financialData.investments.reduce((sum, inv) => sum + inv.currentValue, 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background/80 backdrop-blur-sm p-2 border border-border rounded-lg shadow-sm">
          <p className="font-bold">{`${data.name}: ${data.percentage.toFixed(1)}%`}</p>
          <p>{`Value: ${formatCurrency(data.value)}`}</p>
        </div>
      );
    }
    return null;
  };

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
      
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Income vs. Expenses</CardTitle>
            <CardDescription>Comparison for the last 3 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ width: '100%', height: 400 }}>
              <ResponsiveContainer>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `₹${Number(value) / 1000}k`} />
                  <RechartsTooltip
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

        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Top Spending Categories</CardTitle>
                <CardDescription>Your main areas of discretionary spending.</CardDescription>
            </CardHeader>
            <CardContent>
                <div style={{ width: '100%', height: 400 }}>
                <ResponsiveContainer>
                    <PieChart>
                    <Pie
                        data={spendingChartData}
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        innerRadius={60}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                        paddingAngle={5}
                    >
                        {spendingChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_CHART_COLORS[index % PIE_CHART_COLORS.length]} />
                        ))}
                    </Pie>
                    <RechartsTooltip content={<CustomTooltip />} />
                    </PieChart>
                </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Investment Portfolio</CardTitle>
            <CardDescription>Your asset allocation and top investments.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
            <div>
                <h3 className="font-semibold mb-2">Asset Allocation</h3>
                 <p className="text-sm text-muted-foreground mb-4">Total Value: {formatCurrency(totalInvestmentValue)}</p>
                <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                    <PieChart>
                    <Pie
                        data={investmentChartData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        innerRadius={50}
                        fill="#8884d8"
                        dataKey="value"
                        nameKey="name"
                        paddingAngle={5}
                    >
                        {investmentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_CHART_COLORS[index % PIE_CHART_COLORS.length]} />
                        ))}
                    </Pie>
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
                </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Top Investments</h3>
              <Table>
                 <TableBody>
                   {topInvestments.map(inv => (
                     <TableRow key={inv.id}>
                        <TableCell>
                          <div className="font-medium">{inv.name}</div>
                          <div className="text-xs text-muted-foreground">{inv.type}</div>
                        </TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(inv.currentValue)}</TableCell>
                     </TableRow>
                   ))}
                 </TableBody>
              </Table>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
