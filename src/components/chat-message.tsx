"use client";

import type { FC } from 'react';
import { Bot, User, Leaf } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { Message } from '@/types';

const BlinkingCursor: FC = () => (
  <span className="inline-block w-2.5 h-5 bg-foreground animate-pulse" />
);

export const ChatMessage: FC<{ message: Message }> = ({ message }) => {
  const isUser = message.role === 'user';
  return (
    <div
      className={cn(
        'flex items-start gap-4 p-4 rounded-lg',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      {!isUser && (
        <Avatar className="h-8 w-8 border-2 border-primary/50">
          <AvatarFallback className="bg-primary text-primary-foreground">
            <Leaf className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          'max-w-md lg:max-w-2xl px-4 py-3 rounded-xl shadow-sm prose prose-sm dark:prose-invert',
          isUser
            ? 'bg-primary text-primary-foreground rounded-br-none'
            : 'bg-card text-card-foreground rounded-bl-none'
        )}
      >
        <p className="whitespace-pre-wrap">
          {message.content}
          {message.isStreaming && <BlinkingCursor />}
        </p>
      </div>
      {isUser && (
        <Avatar className="h-8 w-8">
          <AvatarFallback>
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};
