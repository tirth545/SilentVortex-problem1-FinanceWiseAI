"use client";

import type { FC } from 'react';
import {
  Landmark,
  CreditCard,
  ArrowRightLeft,
  PiggyBank,
  Gauge,
  LineChart,
  type LucideIcon,
} from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { DataCategory, Permissions } from '@/types';

type PermissionsPanelProps = {
  permissions: Permissions;
  onPermissionChange: (category: DataCategory, value: boolean) => void;
};

const categoryDetails: Record<DataCategory, { label: string; icon: LucideIcon }> = {
  assets: { label: 'Assets', icon: Landmark },
  liabilities: { label: 'Liabilities', icon: CreditCard },
  transactions: { label: 'Transactions', icon: ArrowRightLeft },
  epfBalance: { label: 'Retirement/EPF', icon: PiggyBank },
  creditScore: { label: 'Credit Score', icon: Gauge },
  investments: { label: 'Investments', icon: LineChart },
};

export const PermissionsPanel: FC<PermissionsPanelProps> = ({ permissions, onPermissionChange }) => {
  return (
    <Sidebar>
      <SidebarHeader>
        <h2 className="text-lg font-headline font-semibold">Data Permissions</h2>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Grant AI Access</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="space-y-4">
              {(Object.keys(permissions) as DataCategory[]).map((category) => {
                const details = categoryDetails[category];
                if (!details) return null;
                const Icon = details.icon;
                return (
                  <div key={category} className="flex items-center justify-between p-2 rounded-lg hover:bg-sidebar-accent">
                    <div className="flex items-center space-x-3">
                      <Icon className="h-5 w-5 text-sidebar-foreground/80" />
                      <Label htmlFor={`switch-${category}`} className="font-medium cursor-pointer">
                        {details.label}
                      </Label>
                    </div>
                    <Switch
                      id={`switch-${category}`}
                      checked={permissions[category]}
                      onCheckedChange={(checked) => onPermissionChange(category, checked)}
                      aria-label={`Toggle access to ${details.label}`}
                    />
                  </div>
                );
              })}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};
