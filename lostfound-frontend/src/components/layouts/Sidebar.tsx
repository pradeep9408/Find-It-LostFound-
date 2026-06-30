import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  PackageOpen,
  FileCheck,
  User,
  Settings,
  LogOut,
  Users,
  ClipboardList,
  BarChart3,
  X,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../ui/Avatar';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const userNavItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/lost-items', label: 'Lost Items', icon: <Search className="h-4 w-4" /> },
  { to: '/found-items', label: 'Found Items', icon: <PackageOpen className="h-4 w-4" /> },
  { to: '/claims', label: 'My Claims', icon: <FileCheck className="h-4 w-4" /> },
  { to: '/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
];

const adminNavItems: NavItem[] = [
  { to: '/admin/users', label: 'User Management', icon: <Users className="h-4 w-4" /> },
  { to: '/admin/claims', label: 'Claim Management', icon: <ClipboardList className="h-4 w-4" /> },
];

function NavItemLink({ item, onClick }: { item: NavItem; onClick?: () => void }) {
  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
          isActive
            ? 'bg-blue-50 text-blue-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        ].join(' ')
      }
    >
      {item.icon}
      {item.label}
    </NavLink>
  );
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-slate-200">
        <div className="p-1.5 rounded-lg bg-blue-600">
          <MapPin className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-900 text-sm leading-none">LostFound</p>
          <p className="text-xs text-slate-500 mt-0.5">Campus Platform</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        <p className="px-3 pb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Main
        </p>
        {userNavItems.map((item) => (
          <NavItemLink key={item.to} item={item} onClick={onClose} />
        ))}

        {isAdmin && (
          <>
            <p className="px-3 pt-4 pb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Administration
            </p>
            {adminNavItems.map((item) => (
              <NavItemLink key={item.to} item={item} onClick={onClose} />
            ))}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 p-3 space-y-1">
        <NavItemLink
          item={{ to: '/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> }}
          onClick={onClose}
        />
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
            text-slate-600 hover:bg-red-50 hover:text-red-600 w-full transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
        {user && (
          <div className="flex items-center gap-2 px-3 py-2 mt-1">
            <Avatar name={user.email} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-700 truncate">{user.email}</p>
              <p className="text-xs text-slate-400">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white border-r border-slate-200 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-end px-3 pt-3">
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
