import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Leaf } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
      <main className="text-center p-4">
        <Leaf className="mx-auto h-16 w-16 text-destructive mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4">
          404 - Page Not Found
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Oops! The page you're looking for doesn't seem to exist.
        </p>
        <div className="space-x-4">
          <Button asChild>
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">Go to Home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
