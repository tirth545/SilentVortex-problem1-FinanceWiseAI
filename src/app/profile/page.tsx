"use client";

import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockFinancialData } from '@/data/financial-data';
import type { Asset, Liability, Transaction, Investment } from '@/types';
import { format } from 'date-fns';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
};

export default function ProfilePage() {
  const { user, logOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  const handleLogout = async () => {
    await logOut();
    router.push('/login');
  };

  if (!user) {
    return null; // or a loading spinner
  }

  const getInitials = (email: string) => {
    if (!email) return 'U';
    return email.substring(0, 2).toUpperCase();
  };

  const { assets, liabilities, transactions, epfBalance, creditScore, investments } = mockFinancialData;

  return (
    <div className="container mx-auto p-4 md:p-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="text-center">
          <Avatar className="h-24 w-24 mx-auto mb-4 text-3xl">
            <AvatarFallback>{getInitials(user.email || '')}</AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl">Profile</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="assets">
              <AccordionTrigger className="text-xl font-headline">Assets</AccordionTrigger>
              <AccordionContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assets.map((asset: Asset) => (
                      <TableRow key={asset.id}>
                        <TableCell>{asset.name}</TableCell>
                        <TableCell>{asset.type}</TableCell>
                        <TableCell className="text-right">{formatCurrency(asset.value)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="liabilities">
              <AccordionTrigger className="text-xl font-headline">Liabilities</AccordionTrigger>
              <AccordionContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Interest Rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {liabilities.map((liability: Liability) => (
                      <TableRow key={liability.id}>
                        <TableCell>{liability.name}</TableCell>
                        <TableCell>{liability.type}</TableCell>
                        <TableCell className="text-right">{formatCurrency(liability.amount)}</TableCell>
                        <TableCell className="text-right">{liability.interestRate}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="investments">
              <AccordionTrigger className="text-xl font-headline">Investments</AccordionTrigger>
              <AccordionContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Units</TableHead>
                      <TableHead className="text-right">Current Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {investments.map((investment: Investment) => (
                      <TableRow key={investment.id}>
                        <TableCell>{investment.name}</TableCell>
                        <TableCell>{investment.type}</TableCell>
                        <TableCell className="text-right">{investment.units}</TableCell>
                        <TableCell className="text-right">{formatCurrency(investment.currentValue)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="transactions">
              <AccordionTrigger className="text-xl font-headline">Recent Transactions</AccordionTrigger>
              <AccordionContent>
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
                    {transactions.slice(0, 5).map((txn: Transaction) => (
                      <TableRow key={txn.id}>
                        <TableCell>{format(new Date(txn.date), 'MMM dd, yyyy')}</TableCell>
                        <TableCell>{txn.description}</TableCell>
                        <TableCell>
                           <Badge variant={txn.category === 'Income' ? 'default' : 'secondary'}>{txn.category}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(txn.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </AccordionContent>
            </AccordionItem>

             <AccordionItem value="summary">
              <AccordionTrigger className="text-xl font-headline">Financial Summary</AccordionTrigger>
              <AccordionContent className="space-y-4">
                 <Card>
                  <CardHeader>
                    <CardTitle>Retirement/EPF Balance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{formatCurrency(epfBalance.currentBalance)}</p>
                    <p className="text-muted-foreground">Employee Contribution: {formatCurrency(epfBalance.employeeContribution)}/month</p>
                    <p className="text-muted-foreground">Employer Contribution: {formatCurrency(epfBalance.employerContribution)}/month</p>
                    <p className="text-muted-foreground">Annual Growth Rate: {epfBalance.growthRate}%</p>
                  </CardContent>
                </Card>
                 <Card>
                  <CardHeader>
                    <CardTitle>Credit Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                     <p className="text-3xl font-bold">{creditScore.score}</p>
                    <Badge>{creditScore.rating}</Badge>
                  </CardContent>
                </Card>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="mt-8 text-center">
            <Button onClick={handleLogout} variant="destructive">
              Log Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
