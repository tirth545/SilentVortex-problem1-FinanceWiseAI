"use client";

import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { Asset, Liability, Transaction, Investment, EpfBalance, CreditScore } from '@/types';
import { useForm, useFieldArray, SubmitHandler } from "react-hook-form";
import { format } from 'date-fns';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(value);
};

type ProfileFormValues = {
  assets: Asset[];
  liabilities: Liability[];
  investments: Investment[];
  epfBalance: EpfBalance;
  creditScore: CreditScore;
};

export default function ProfilePage() {
  const { user, logOut } = useAuth();
  const router = useRouter();
  
  const [financialData, setFinancialData] = useState<ProfileFormValues>({
    assets: [],
    liabilities: [],
    investments: [],
    epfBalance: { currentBalance: 0, employeeContribution: 0, employerContribution: 0, growthRate: 0 },
    creditScore: { score: 0, rating: 'Fair' }
  });

  const { register, control, handleSubmit, watch } = useForm<ProfileFormValues>({
    defaultValues: financialData,
  });

  const { fields: assetFields, append: appendAsset, remove: removeAsset } = useFieldArray({ control, name: "assets" });
  const { fields: liabilityFields, append: appendLiability, remove: removeLiability } = useFieldArray({ control, name: "liabilities" });
  const { fields: investmentFields, append: appendInvestment, remove: removeInvestment } = useFieldArray({ control, name: "investments" });
  
  const onSubmit: SubmitHandler<ProfileFormValues> = (data) => {
    setFinancialData(data);
  };

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);
  
  // Watch for changes and submit automatically
  useEffect(() => {
    const subscription = watch((value) => {
      setFinancialData(value as ProfileFormValues);
    });
    return () => subscription.unsubscribe();
  }, [watch]);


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
  
  const { assets, liabilities, transactions, epfBalance, creditScore, investments } = financialData;

  // Using some mock transactions as they are not editable yet
  const mockTransactions: Transaction[] = [
    { id: 'txn-1', date: new Date().toISOString(), description: 'Salary Deposit', amount: 6000, category: 'Income' },
    { id: 'txn-2', date: new Date().toISOString(), description: 'Groceries', amount: -450, category: 'Expense' },
  ];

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
          <form onChange={handleSubmit(onSubmit)}>
            <Accordion type="multiple" className="w-full" defaultValue={['summary']}>
              <AccordionItem value="summary">
                <AccordionTrigger className="text-xl font-headline">Financial Summary</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Retirement/EPF Balance</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                       <Label>Current Balance</Label>
                       <Input type="number" {...register("epfBalance.currentBalance", { valueAsNumber: true })} />
                       <Label>Employee Contribution (monthly)</Label>
                       <Input type="number" {...register("epfBalance.employeeContribution", { valueAsNumber: true })} />
                       <Label>Employer Contribution (monthly)</Label>
                       <Input type="number" {...register("epfBalance.employerContribution", { valueAsNumber: true })} />
                       <Label>Annual Growth Rate (%)</Label>
                       <Input type="number" {...register("epfBalance.growthRate", { valueAsNumber: true })} />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Credit Score</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Label>Score</Label>
                      <Input type="number" {...register("creditScore.score", { valueAsNumber: true })} />
                       <Label>Rating</Label>
                        <select {...register("creditScore.rating")} className="w-full p-2 border rounded-md">
                          <option value="Excellent">Excellent</option>
                          <option value="Good">Good</option>
                          <option value="Fair">Fair</option>
                          <option value="Poor">Poor</option>
                        </select>
                    </CardContent>
                  </Card>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="assets">
                <AccordionTrigger className="text-xl font-headline">Assets</AccordionTrigger>
                <AccordionContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right">Value</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assetFields.map((field, index) => (
                        <TableRow key={field.id}>
                          <TableCell><Input {...register(`assets.${index}.name`)} placeholder="e.g., Savings Account" /></TableCell>
                          <TableCell><Input {...register(`assets.${index}.type`)} placeholder="e.g., Cash" /></TableCell>
                          <TableCell><Input type="number" {...register(`assets.${index}.value`, { valueAsNumber: true })} className="text-right" placeholder="Value" /></TableCell>
                          <TableCell><Button type="button" variant="destructive" size="sm" onClick={() => removeAsset(index)}>Remove</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Button type="button" className="mt-4" onClick={() => appendAsset({ id: `asset-${Date.now()}`, name: '', type: '', value: 0 })}>Add Asset</Button>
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
                        <TableHead className="text-right">Interest Rate (%)</TableHead>
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {liabilityFields.map((field, index) => (
                        <TableRow key={field.id}>
                          <TableCell><Input {...register(`liabilities.${index}.name`)} placeholder="e.g., Mortgage" /></TableCell>
                          <TableCell><Input {...register(`liabilities.${index}.type`)} placeholder="e.g., Loan" /></TableCell>
                          <TableCell><Input type="number" {...register(`liabilities.${index}.amount`, { valueAsNumber: true })} className="text-right" placeholder="Amount" /></TableCell>
                          <TableCell><Input type="number" {...register(`liabilities.${index}.interestRate`, { valueAsNumber: true })} className="text-right" placeholder="Rate" /></TableCell>
                          <TableCell><Button type="button" variant="destructive" size="sm" onClick={() => removeLiability(index)}>Remove</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Button type="button" className="mt-4" onClick={() => appendLiability({ id: `lia-${Date.now()}`, name: '', type: '', amount: 0, interestRate: 0 })}>Add Liability</Button>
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
                        <TableHead />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {investmentFields.map((field, index) => (
                        <TableRow key={field.id}>
                          <TableCell><Input {...register(`investments.${index}.name`)} placeholder="e.g., Tech Corp" /></TableCell>
                          <TableCell>
                             <select {...register(`investments.${index}.type`)} className="w-full p-2 border rounded-md bg-transparent">
                              <option value="Stock">Stock</option>
                              <option value="Mutual Fund">Mutual Fund</option>
                              <option value="Bond">Bond</option>
                            </select>
                          </TableCell>
                          <TableCell><Input type="number" {...register(`investments.${index}.units`, { valueAsNumber: true })} className="text-right" placeholder="Units" /></TableCell>
                          <TableCell><Input type="number" {...register(`investments.${index}.currentValue`, { valueAsNumber: true })} className="text-right" placeholder="Value" /></TableCell>
                          <TableCell><Button type="button" variant="destructive" size="sm" onClick={() => removeInvestment(index)}>Remove</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <Button type="button" className="mt-4" onClick={() => appendInvestment({ id: `inv-${Date.now()}`, name: '', type: 'Stock', units: 0, currentValue: 0 })}>Add Investment</Button>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="transactions">
                <AccordionTrigger className="text-xl font-headline">Recent Transactions (Mock Data)</AccordionTrigger>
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
                      {mockTransactions.slice(0, 5).map((txn: Transaction) => (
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
            </Accordion>
          </form>
          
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

    