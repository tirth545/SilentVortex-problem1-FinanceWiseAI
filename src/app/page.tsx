"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Leaf, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();

  const handlePromptSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = event.currentTarget.prompt.value;
    if (user) {
      router.push(`/dashboard?q=${encodeURIComponent(prompt)}`);
    } else {
      router.push(`/login?q=${encodeURIComponent(prompt)}`);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground dark">
      <main className="text-center p-4 flex-1 flex flex-col justify-center w-full max-w-2xl mx-auto">
        <Leaf className="mx-auto h-16 w-16 text-primary mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4">
          Let AI speak to your money
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Welcome to FinanceWise AI. Your intelligent partner for navigating the complexities of personal finance. Gain insights, track your spending, and achieve your financial goals.
        </p>
        
        <form
          onSubmit={handlePromptSubmit}
          className="relative w-full max-w-xl mx-auto"
        >
          <Input
            name="prompt"
            placeholder="Ask about your finances..."
            className="h-14 text-lg pr-16 rounded-full bg-input border-2 border-border focus:border-primary focus:ring-primary/50"
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full"
            aria-label="Submit question"
          >
            <ArrowRight className="h-5 w-5" />
          </Button>
        </form>

        <div className="mt-8 text-sm text-muted-foreground">
          <p>Or try one of these:</p>
          <div className="flex gap-2 justify-center mt-2 flex-wrap">
            <Button variant="link" size="sm" asChild><Link href="/dashboard?q=How%20much%20did%20I%20spend%20last%20month?">"How much did I spend last month?"</Link></Button>
            <Button variant="link" size="sm" asChild><Link href="/dashboard?q=Can%20I%20afford%20a%20vacation?">"Can I afford a vacation?"</Link></Button>
            <Button variant="link" size="sm" asChild><Link href="/dashboard?q=Show%20my%20investment%20portfolio">"Show my investment portfolio"</Link></Button>
          </div>
        </div>

      </main>
      <footer className="p-4 text-center text-xs text-muted-foreground w-full">
        <p>&copy; {new Date().getFullYear()} FinanceWise AI. All Rights Reserved.</p>
        <p className="mt-1">Your data is encrypted and secure. We will not share your information.</p>
      </footer>
    </div>
  );
}
