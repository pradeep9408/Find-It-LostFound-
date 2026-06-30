import React from 'react';
import { Mail, Shield, UserCircle, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import Avatar from '../components/ui/Avatar';
import { RoleBadge, ActiveBadge } from '../components/ui/Badge';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  const displayName = user.email.split('@')[0];
  const joined = 'Campus Member'; // No join date in JWT payload

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your account information</p>
      </div>

      <Card>
        {/* Avatar section */}
        <div className="flex flex-col items-center text-center pb-6 border-b border-slate-100">
          <Avatar name={displayName} size="xl" className="mb-3" />
          <h2 className="text-xl font-bold text-slate-900">{displayName}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{user.email}</p>
          <div className="flex items-center gap-2 mt-3">
            <RoleBadge role={user.role} />
            <ActiveBadge active={true} />
          </div>
        </div>

        {/* Details */}
        <div className="pt-5 space-y-4">
          {[
            {
              icon: <Mail className="h-5 w-5 text-slate-400" />,
              label: 'Email Address',
              value: user.email,
            },
            {
              icon: <Shield className="h-5 w-5 text-slate-400" />,
              label: 'Role',
              value: user.role,
            },
            {
              icon: <UserCircle className="h-5 w-5 text-slate-400" />,
              label: 'Account Status',
              value: 'Active',
            },
            {
              icon: <Calendar className="h-5 w-5 text-slate-400" />,
              label: 'Platform',
              value: 'Campus Lost & Found',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-4 px-4 py-3 bg-slate-50 rounded-xl"
            >
              <span className="shrink-0">{item.icon}</span>
              <div>
                <p className="text-xs text-slate-500 font-medium">{item.label}</p>
                <p className="text-sm text-slate-900 font-medium">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Security card */}
      <Card>
        <h3 className="text-base font-semibold text-slate-900 mb-1">Security</h3>
        <p className="text-sm text-slate-500 mb-4">
          Your account is secured with JWT-based authentication. Passwords are managed by the backend.
        </p>
        <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 rounded-xl border border-emerald-200">
          <Shield className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-emerald-800">Account Protected</p>
            <p className="text-xs text-emerald-600">
              Your session is secured with a signed JWT token.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
