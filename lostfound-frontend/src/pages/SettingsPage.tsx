import React from 'react';
import { Bell, Globe, Palette, Info } from 'lucide-react';
import Card from '../components/ui/Card';

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your preferences</p>
      </div>

      {/* Preferences */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900 mb-4">Preferences</h2>
        <div className="space-y-4">
          {[
            {
              icon: <Bell className="h-5 w-5 text-slate-400" />,
              label: 'Notifications',
              description: 'Email notifications when claims are updated',
              value: 'Email only',
            },
            {
              icon: <Globe className="h-5 w-5 text-slate-400" />,
              label: 'Language',
              description: 'Choose your preferred display language',
              value: 'English (US)',
            },
            {
              icon: <Palette className="h-5 w-5 text-slate-400" />,
              label: 'Theme',
              description: 'Appearance preference',
              value: 'Light',
            },
          ].map((setting) => (
            <div
              key={setting.label}
              className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 last:border-0"
            >
              <div className="flex items-center gap-3">
                <span className="shrink-0">{setting.icon}</span>
                <div>
                  <p className="text-sm font-medium text-slate-900">{setting.label}</p>
                  <p className="text-xs text-slate-500">{setting.description}</p>
                </div>
              </div>
              <span className="text-sm text-slate-600 bg-slate-100 px-3 py-1 rounded-lg shrink-0">
                {setting.value}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* App info */}
      <Card>
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Campus Lost &amp; Found Platform</h3>
            <p className="text-xs text-slate-500 mt-0.5">Version 1.0.0</p>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Built with React, TypeScript, Vite, and Tailwind CSS. Backend powered by Spring Boot
              with JWT authentication and PostgreSQL.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
