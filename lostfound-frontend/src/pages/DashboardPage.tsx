import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  PackageOpen,
  FileCheck,
  CheckCircle,
  Plus,
  ArrowRight,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { StatCard } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { ClaimStatusBadge, LostStatusBadge, FoundStatusBadge } from '../components/ui/Badge';
import { formatDateTime } from '../utils/formatters';
import lostItemService from '../services/lostItemService';
import foundItemService from '../services/foundItemService';
import claimService from '../services/claimService';
import type { LostItemResponse, FoundItemResponse, ClaimResponseDto } from '../types';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [lostItems, setLostItems] = useState<LostItemResponse[]>([]);
  const [foundItems, setFoundItems] = useState<FoundItemResponse[]>([]);
  const [claims, setClaims] = useState<ClaimResponseDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      lostItemService.getAll(),
      foundItemService.getAll(),
      claimService.getClaims(),
    ])
      .then(([lost, found, claimList]) => {
        setLostItems(lost);
        setFoundItems(found);
        setClaims(claimList);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pendingClaims = claims.filter((c) => c.status === 'PENDING');
  const approvedClaims = claims.filter((c) => c.status === 'APPROVED');

  const displayName = user?.email?.split('@')[0] ?? 'User';

  // Recent activity: merge and sort by date
  const recentActivity = [
    ...lostItems.slice(0, 3).map((i) => ({
      type: 'lost' as const,
      id: i.id,
      title: i.title,
      status: i.status,
      date: i.createdAt,
    })),
    ...foundItems.slice(0, 3).map((i) => ({
      type: 'found' as const,
      id: i.id,
      title: i.title,
      status: i.status,
      date: i.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  if (loading) return <LoadingSpinner text="Loading dashboard…" />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good day, {displayName}! 👋
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {isAdmin
              ? 'Manage the campus lost & found platform'
              : "Here's what's happening on campus"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/lost-items/new')}
          >
            Report Lost
          </Button>
          <Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/found-items/new')}
          >
            Report Found
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Lost Items"
          value={lostItems.length}
          icon={<Search className="h-5 w-5" />}
          color="blue"
        />
        <StatCard
          title="Found Items"
          value={foundItems.length}
          icon={<PackageOpen className="h-5 w-5" />}
          color="green"
        />
        <StatCard
          title="Pending Claims"
          value={pendingClaims.length}
          icon={<Clock className="h-5 w-5" />}
          color="amber"
        />
        <StatCard
          title="Approved Claims"
          value={approvedClaims.length}
          icon={<CheckCircle className="h-5 w-5" />}
          color="purple"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              {
                label: 'Report a Lost Item',
                description: 'Something missing? Let the campus know.',
                to: '/lost-items/new',
                icon: <Search className="h-5 w-5 text-blue-600" />,
                bg: 'bg-blue-50',
              },
              {
                label: 'Report a Found Item',
                description: "Found something? Help return it to its owner.",
                to: '/found-items/new',
                icon: <PackageOpen className="h-5 w-5 text-emerald-600" />,
                bg: 'bg-emerald-50',
              },
              {
                label: 'View Lost Items',
                description: 'Browse all reported lost items.',
                to: '/lost-items',
                icon: <TrendingUp className="h-5 w-5 text-amber-600" />,
                bg: 'bg-amber-50',
              },
              {
                label: 'My Claims',
                description: 'Track your submitted claims.',
                to: '/claims',
                icon: <FileCheck className="h-5 w-5 text-purple-600" />,
                bg: 'bg-purple-50',
              },
            ].map((action) => (
              <button
                key={action.to}
                onClick={() => navigate(action.to)}
                className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-slate-50
                  transition-colors text-left group"
              >
                <div className={`p-2 rounded-lg shrink-0 ${action.bg}`}>{action.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">{action.label}</p>
                  <p className="text-xs text-slate-500 truncate">{action.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-slate-600 shrink-0" />
              </button>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2" padding="none">
          <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate('/lost-items')}
            >
              View all
            </Button>
          </div>
          <div className="divide-y divide-slate-100">
            {recentActivity.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-slate-500">
                No recent activity yet.
              </div>
            ) : (
              recentActivity.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/${item.type}-items/${item.id}`)}
                >
                  <div
                    className={`p-2 rounded-lg shrink-0 ${
                      item.type === 'lost' ? 'bg-blue-50' : 'bg-emerald-50'
                    }`}
                  >
                    {item.type === 'lost' ? (
                      <Search className="h-4 w-4 text-blue-600" />
                    ) : (
                      <PackageOpen className="h-4 w-4 text-emerald-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(item.date)}</p>
                  </div>
                  <div>
                    {item.type === 'lost' ? (
                      <LostStatusBadge status={item.status} />
                    ) : (
                      <FoundStatusBadge status={item.status} />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Claims summary */}
      {claims.length > 0 && (
        <Card padding="none">
          <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              {isAdmin ? 'Recent Claims' : 'My Recent Claims'}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => navigate('/claims')}
            >
              View all
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-medium text-slate-500 uppercase tracking-wide bg-slate-50">
                  <th className="px-6 py-3 text-left">Claim #</th>
                  <th className="px-6 py-3 text-left">Type</th>
                  <th className="px-6 py-3 text-left">Description</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {claims.slice(0, 5).map((claim) => (
                  <tr key={claim.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3 text-slate-600">#{claim.id}</td>
                    <td className="px-6 py-3 text-slate-600">
                      {claim.lostItemId ? 'Lost Item' : 'Found Item'}
                    </td>
                    <td className="px-6 py-3 text-slate-700 max-w-[200px] truncate">
                      {claim.description}
                    </td>
                    <td className="px-6 py-3">
                      <ClaimStatusBadge status={claim.status} />
                    </td>
                    <td className="px-6 py-3 text-slate-500 whitespace-nowrap">
                      {formatDateTime(claim.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
