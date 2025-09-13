"use client";

import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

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

  return (
    <div className="container mx-auto p-4 md:p-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle>Your Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6">
          <Avatar className="h-24 w-24 text-3xl">
            <AvatarFallback>{getInitials(user.email || '')}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-lg font-medium text-center">Email</p>
            <p className="text-muted-foreground text-center">{user.email}</p>
          </div>
          <div>
            <p className="text-lg font-medium text-center">User ID</p>
            <p className="text-muted-foreground text-center text-sm">{user.uid}</p>
          </div>
          <Button onClick={handleLogout} variant="destructive">
            Log Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
