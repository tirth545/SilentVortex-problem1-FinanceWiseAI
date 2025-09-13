"use client";

import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Asset, Liability, Transaction, Investment, FinancialData } from '@/types';
import { format } from 'date-fns';
import { getFinancialData, addAsset, removeAsset } from '@/lib/financial-data-service';
import { useToast } from '@/hooks/use-toast';
import { Trash2, Plus } from 'lucide-react';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(value);
};

export default function ProfilePage() {
  const { user, logOut } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [newAsset, setNewAsset] = useState({ name: '', type: '', value: '' });

  const fetchFinancialData = async () => {
    if (user) {
      try {
        const data = await getFinancialData(user.uid);
        setFinancialData(data);
      } catch (error) {
        console.error("Failed to fetch financial data:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not load financial data. Please try again later." });
      }
    }
  };

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      fetchFinancialData();
    }
  }, [user, router]);

  const handleLogout = async () => {
    await logOut();
    router.push('/login');
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newAsset.name || !newAsset.type || !newAsset.value) {
      toast({ variant: "destructive", title: "Error", description: "Please fill all asset fields." });
      return;
    }

    startTransition(async () => {
      try {
        const assetToAdd = {
          name: newAsset.name,
          type: newAsset.type,
          value: parseFloat(newAsset.value),
        };
        await addAsset(user.uid, assetToAdd);
        setNewAsset({ name: '', type: '', value: '' });
        await fetchFinancialData(); // Refetch data
        toast({ title: "Success", description: "Asset added successfully." });
      } catch (error) {
        console.error("Failed to add asset:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to add asset." });
      }
    });
  };

  const handleRemoveAsset = (assetId: string) => {
     if (!user) return;
     startTransition(async () => {
        try {
            await removeAsset(user.uid, assetId);
            await fetchFinancialData(); // Refetch data
            toast({ title: "Success", description: "Asset removed." });
        } catch (error) {
            console.error("Failed to remove asset:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to remove asset." });
        }
     });
  };


  if (!user || !financialData) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>; // or a loading spinner
  }

  const getInitials = (email: string) => {
    if (!email) return 'U';
    return email.substring(0, 2).toUpperCase();
  };
  
  const { assets, liabilities, investments, epfBalance, creditScore, transactions } = financialData;

  return (
    <div className="container mx-auto p-4 md:p-8 dark">
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="text-center">
          <Avatar className="h-24 w-24 mx-auto mb-4 text-3xl">
            <AvatarFallback>{getInitials(user.email || '')}</AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl">Profile</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent>
            <Accordion type="multiple" className="w-full" defaultValue={['summary']}>
              <AccordionItem value="summary">
                <AccordionTrigger className="text-xl font-headline">Financial Summary</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Retirement/EPF Balance</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                         <div className="flex justify-between"><span>Current Balance:</span> <strong>{formatCurrency(epfBalance.currentBalance)}</strong></div>
                         <div className="flex justify-between"><span>Employee Contribution:</span> <span>{formatCurrency(epfBalance.employeeContribution)}/mo</span></div>
                         <div className="flex justify-between"><span>Employer Contribution:</span> <span>{formatCurrency(epfBalance.employerContribution)}/mo</span></div>
                         <div className="flex justify-between"><span>Annual Growth Rate:</span> <span>{epfBalance.growthRate}%</span></div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle>Credit Score</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-3xl font-bold">{creditScore.score}</span>
                            <Badge>{creditScore.rating}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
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
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assets.map((asset: Asset) => (
                        <TableRow key={asset.id}>
                          <TableCell>{asset.name}</TableCell>
                          <TableCell>{asset.type}</TableCell>
                          <TableCell className="text-right">{formatCurrency(asset.value)}</TableCell>
                           <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveAsset(asset.id)} disabled={isPending}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <form onSubmit={handleAddAsset} className="mt-4 p-4 border rounded-lg space-y-4">
                    <h4 className="font-medium">Add New Asset</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="asset-name">Name</Label>
                        <Input id="asset-name" value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})} placeholder="e.g., Savings Account" />
                      </div>
                      <div>
                        <Label htmlFor="asset-type">Type</Label>
                        <Input id="asset-type" value={newAsset.type} onChange={e => setNewAsset({...newAsset, type: e.target.value})} placeholder="e.g., Bank Balance" />
                      </div>
                      <div>
                        <Label htmlFor="asset-value">Value (INR)</Label>
                        <Input id="asset-value" type="number" value={newAsset.value} onChange={e => setNewAsset({...newAsset, value: e.target.value})} placeholder="e.g., 50000" />
                      </div>
                    </div>
                     <Button type="submit" disabled={isPending}>
                        <Plus className="mr-2 h-4 w-4" />
                        {isPending ? 'Adding...' : 'Add Asset'}
                      </Button>
                  </form>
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
                      {transactions.slice(0, 10).map((txn: Transaction) => (
                        <TableRow key={txn.id}>
                          <TableCell>{format(new Date(txn.date), 'MMM dd, yyyy')}</TableCell>
                          <TableCell>{txn.description}</TableCell>
                          <TableCell>
                            <Badge variant={txn.category === 'Income' ? 'default' : 'secondary'}>{txn.category}</Badge>
                          </TableCell>
                          <TableCell className={`text-right ${txn.amount < 0 ? 'text-destructive' : ''}`}>{formatCurrency(txn.amount)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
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
