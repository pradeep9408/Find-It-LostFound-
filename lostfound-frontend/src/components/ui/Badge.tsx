import React from 'react';

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'purple'
  | 'gray';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-700',
  purple: 'bg-purple-100 text-purple-700',
  gray: 'bg-gray-100 text-gray-600',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center font-medium rounded-full',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}

// ─── Domain-specific badge helpers ───────────────────────────────────────────

export function LostStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    OPEN: 'info',
    CLAIMED: 'success',
    CLOSED: 'gray',
  };
  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>;
}

export function FoundStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    AVAILABLE: 'success',
    CLAIMED: 'purple',
    RETURNED: 'gray',
  };
  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>;
}

export function ClaimStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'danger',
  };
  return <Badge variant={map[status] ?? 'default'}>{status}</Badge>;
}

export function RoleBadge({ role }: { role: string }) {
  return (
    <Badge variant={role === 'ADMIN' ? 'purple' : 'info'}>
      {role}
    </Badge>
  );
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? 'success' : 'danger'}>
      {active ? 'Active' : 'Disabled'}
    </Badge>
  );
}
