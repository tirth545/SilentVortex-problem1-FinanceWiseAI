"use client";

import { useState, useRef, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Leaf, Send } from 'lucide-react';
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { PermissionsPanel } from '@/components/permissions-panel';
import { ChatMessage } from '@/components/chat-message';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateFinancialInsights } from '@/ai/flows/generate-financial-insights';
import { getFinancialData } from '@/lib/financial-data-service';
import type { Message, Permissions, DataCategory, FinancialData } from '@/types';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';

const initialPermissions: Permissions = {
  assets: true,
  liabilities: true,
  transactions: true,
  epfBalance: true,
  creditScore: true,
  investments: true,
};

const initialMessages: Message[] = [
  {
    id: 'init',
    role: 'assistant',
    content: "Hello! I'm FinanceWise AI, your personal finance assistant. How can I help you get a clearer picture of your finances today? You can ask me things like:\n\n- \"Can I afford to take a vacation next month?\"\n- \"Why did my expenses increase last quarter?\"\n\nUse the panel on the left to control which data I can access.",
  },
];

function DashboardContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [permissions, setPermissions] = useState<Permissions>(initialPermissions);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      const fetchInitialData = async () => {
        const data = await getFinancialData(user.uid);
        setFinancialData(data);
      }
      fetchInitialData();
    }
  }, [user, router]);

  useEffect(() => {
    const initialQuery = searchParams.get('q');
    if (initialQuery && financialData) {
      // Decode the query and submit it
      const decodedQuery = decodeURIComponent(initialQuery);
      setInput(decodedQuery);
      // We need to trigger submit. A bit of a hack, but works for this case.
      // We'll put the query in the input and then simulate the form submission.
      // We'll use a timeout to make sure the state has been updated.
      setTimeout(() => {
        document.getElementById('chat-form')?.requestSubmit();
      }, 100);
    }
  }, [financialData, searchParams]);

  
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handlePermissionChange = (category: DataCategory, value: boolean) => {
    setPermissions((prev) => ({ ...prev, [category]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !financialData) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const assistantMessageId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      isStreaming: true,
    };
    setMessages((prev) => [...prev, assistantMessage]);

    try {
      const accessibleData: Partial<FinancialData> = {};
      (Object.keys(permissions) as DataCategory[]).forEach((key) => {
        if (permissions[key] && financialData[key]) {
          accessibleData[key] = financialData[key];
        }
      });
      
      const financialDataString = JSON.stringify(accessibleData, null, 2);
      
      const conversationHistory = messages
        .filter(m => m.id !== 'init') // Exclude the initial message
        .slice(-4)
        .map(m => `${m.role}: ${m.content}`)
        .join('\n');
      
      const queryWithContext = `Considering the recent conversation:\n${conversationHistory}\n\nMy new question is: ${input}`;

      const result = await generateFinancialInsights({
        query: queryWithContext,
        financialData: financialDataString,
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: result, isStreaming: false }
            : msg
        )
      );
    } catch (error) {
      console.error('Error generating financial insights:', error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "There was a problem communicating with the AI. Please try again.",
      })
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: 'Sorry, I encountered an error. Please try again.', isStreaming: false }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <SidebarProvider>
      <PermissionsPanel
        permissions={permissions}
        onPermissionChange={handlePermissionChange}
      />
      <SidebarInset className="flex flex-col h-screen">
        <header className="flex items-center justify-between p-4 border-b bg-card/80 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="md:hidden" />
            <Leaf className="h-7 w-7 text-primary" />
            <h1 className="text-xl font-bold font-headline text-foreground">
              FinanceWise AI
            </h1>
          </div>
        </header>
        
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="p-4 md:p-6 space-y-4">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="p-4 border-t bg-background">
          <form onSubmit={handleSubmit} id="chat-form" className="relative">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a financial question..."
              className="pr-20 min-h-[60px] resize-none"
              rows={1}
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              className="absolute right-3 top-1/2 -translate-y-1/2"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
            >
              <Send className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}


export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
