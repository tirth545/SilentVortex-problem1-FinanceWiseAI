"use client";

import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Transaction, FinancialData } from '@/types';
import { format } from 'date-fns';
import { getFinancialData } from '@/lib/financial-data-service';
import { ArrowRightLeft } from 'lucide-react';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(value);
};

export default function TransactionsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      const fetchData = async () => {
        try {
          const data = await getFinancialData(user.uid);
          // Sort transactions by date, most recent first
          data.transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setFinancialData(data);
        } catch (error) {
          console.error("Failed to fetch financial data:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [user, router]);

  if (loading || !financialData) {
    return <div className="flex items-center justify-center min-h-screen">Loading transactions...</div>;
  }
  
  const { transactions } = financialData;

  return (
    <div className="container mx-auto p-4 md:p-8">
       <Card className="max-w-4xl mx-auto">
        <CardHeader>
            <div className="flex items-center gap-4">
                <ArrowRightLeft className="h-8 w-8 text-primary" />
                <div>
                    <CardTitle className="text-3xl font-headline">All Transactions</CardTitle>
                    <CardDescription>A complete record of your income and expenses.</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {transactions.map((txn: Transaction) => (
                    <TableRow key={txn.id}>
                        <TableCell className="hidden md:table-cell">{format(new Date(txn.date), 'MMM dd, yyyy')}</TableCell>
                        <TableCell className="md:hidden table-cell">{format(new Date(txn.date), 'dd/MM/yy')}</TableCell>
                        <TableCell>{txn.description}</TableCell>
                        <TableCell>
                        <Badge 
                            variant={txn.category === 'Income' ? 'default' : txn.category === 'Expense' ? 'destructive' : 'secondary'}
                            className="whitespace-nowrap"
                        >
                            {txn.category}
                        </Badge>
                        </TableCell>
                        <TableCell className={`text-right font-medium ${txn.amount < 0 ? 'text-destructive' : 'text-green-600'}`}>{formatCurrency(txn.amount)}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
            </Table>
             {transactions.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No transactions found.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
