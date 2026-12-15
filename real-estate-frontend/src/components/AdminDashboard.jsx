import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
  Building2,
  Users,
  Clock,
  Smartphone,
  Info,
  Search,
  ChevronDown,
  ChevronUp,
  Ban,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { getLocalListings } from '../data/propertyStore';
import { API_BASE_URL } from '../config/featureFlags';
import { ADMIN_EMAIL, USING_DEFAULT_ADMIN_PASSWORD } from '../auth/adminAccount';
import { apiFetch } from '../api/client';

// Platform-wide superadmin view: registered users, their roles/status,
// how many properties each user has posted, and all properties with owner details.
// Never invents or falls back to sample/mock data when the API fails.

const LISTINGS_URL = `${API_BASE_URL}/api/v1/properties?limit=100&sortBy=createdAt&sortOrder=desc`;

const formatPrice = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '--';
  if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `${(num / 100000).toFixed(2)} Lac`;
  return num.toLocaleString('en-IN');
};

const formatDate = (value) => {
  if (!value) return '--';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '--';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const titleOf = (prop) =>
  prop.title || prop.name || `Listing #${prop.id !== undefined ? prop.id : '?'}`;

const placeOf = (prop) =>
  [prop.locality, prop.city].filter(Boolean).join(', ') || prop.address || '--';

const posterOf = (prop) => {
  const owner = prop.owner && typeof prop.owner === 'object' ? prop.owner : null;
  const name = owner && owner.name ? owner.name : '';
  const role = owner && owner.role ? String(owner.role).toLowerCase() : '';
  const id = prop.ownerId !== undefined && prop.ownerId !== null ? prop.ownerId : owner && owner.id;
  if (name) return role ? `${name} (${role})` : name;
  if (id !== undefined && id !== null) return `User #${id}`;
  return 'No owner on the row';
};

const roleBadgeClass = (role) => {
  switch (String(role || '').toUpperCase()) {
    case 'ADMIN':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'BUILDER':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'AGENT':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    case 'OWNER':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const statusBadgeClass = (status) => {
  switch (String(status || '').toUpperCase()) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'SUSPENDED':
    case 'BANNED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};

export default function AdminDashboard({ user, onNavigate }) {
  const [status, setStatus] = useState('loading'); // loading | ok | error
  const [overviewError, setOverviewError] = useState('');
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // users | properties
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [deletingPropertyId, setDeletingPropertyId] = useState(null);
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    setOverviewError('');
    setActionError('');

    try {
      const body = await apiFetch('/api/v1/users/admin/overview');
      const data = body && body.data ? body.data : null;
      if (!data || !Array.isArray(data.users) || !Array.isArray(data.properties)) {
        throw new Error('The superadmin overview endpoint returned an unexpected response.');
      }
      setSummary(data.summary || null);
      setUsers(data.users);
      setRows(data.properties);
      setTotal(
        data.summary && Number.isFinite(Number(data.summary.totalProperties))
          ? Number(data.summary.totalProperties)
          : data.properties.length
      );
      setStatus('ok');
      return;
    } catch (err) {
      setOverviewError(
        err && err.message
          ? err.message
          : 'Could not load superadmin user overview (requires backend ADMIN session).'
      );
      setSummary(null);
      setUsers([]);
    }

    // Fallback to public properties endpoint so property list still loads if available.
    try {
      const res = await fetch(LISTINGS_URL, { credentials: 'include' });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        throw new Error(
          `The properties API answered ${res.status} with ${
            contentType || 'no content type'
          }, not JSON. Backend API is not reachable on this origin.`
        );
      }
      const body = await res.json();
      if (!res.ok) {
        const reason = (body && (body.message || body.error)) || `status ${res.status}`;
        throw new Error(`The properties API refused the request: ${reason}`);
      }
      const payload = body && body.data ? body.data : null;
      const list = Array.isArray(payload)
        ? payload
        : payload && Array.isArray(payload.properties)
          ? payload.properties
          : null;
      if (!list) {
        throw new Error('The properties API returned a body with no properties array in it.');
      }
      setRows(list);
      setTotal(
        body && body.pagination && Number.isFinite(Number(body.pagination.total))
          ? Number(body.pagination.total)
          : list.length
      );
      setActiveTab('properties');
      setStatus('ok');
    } catch (err) {
      setRows([]);
      setTotal(null);
      setError(err && err.message ? err.message : 'request failed');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggleUserStatus = async (targetUser) => {
    if (!targetUser || targetUser.role === 'ADMIN') return;
    const nextStatus = targetUser.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setUpdatingUserId(targetUser.id);
    setActionError('');
    try {
      await apiFetch(`/api/v1/users/${targetUser.id}/status`, {
        method: 'PATCH',
        json: { status: nextStatus }
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, status: nextStatus } : u))
      );
    } catch (err) {
      setActionError(err && err.message ? err.message : 'Failed to update user status');
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Superadmin removal of a listing. The backend soft-deletes the row
  // (DELETE /api/v1/properties/:id already allows role ADMIN), so the listing
  // stops showing for every visitor, not just in this browser. Nothing is taken
  // off the screen unless the API confirms the delete.
  const handleDeleteProperty = async (prop) => {
    if (!prop || prop.id === undefined || prop.id === null) return;
    if (
      !window.confirm(
        `Remove "${titleOf(prop)}"? The listing stops showing on the site for everyone.`
      )
    ) {
      return;
    }
    const gone = String(prop.id);
    setDeletingPropertyId(gone);
    setActionError('');
    try {
      await apiFetch(`/api/v1/properties/${prop.id}`, { method: 'DELETE' });
    } catch (err) {
      setActionError(
        `Not removed — ${
          err && err.message ? err.message : 'the properties API refused the request'
        }`
      );
      setDeletingPropertyId(null);
      return;
    }
    setUsers((prev) =>
      prev.map((u) => {
        if (!Array.isArray(u.properties) || !u.properties.some((p) => String(p.id) === gone)) {
          return u;
        }
        const kept = u.properties.filter((p) => String(p.id) !== gone);
        const nextCount =
          u._count && Number.isFinite(Number(u._count.properties))
            ? { ...u._count, properties: Math.max(0, Number(u._count.properties) - 1) }
            : u._count;
        return { ...u, properties: kept, _count: nextCount };
      })
    );
    setRows((prev) => prev.filter((p) => String(p.id) !== gone));
    setTotal((prev) => (typeof prev === 'number' && Number.isFinite(prev) ? Math.max(0, prev - 1) : prev));
    setDeletingPropertyId(null);
  };

  const localListings = useMemo(() => getLocalListings(), []);

  const posters = useMemo(() => {
    if (summary && Number.isFinite(Number(summary.uniquePosters))) {
      return Number(summary.uniquePosters);
    }
    const seen = new Set();
    for (const prop of rows) {
      const owner = prop.owner && typeof prop.owner === 'object' ? prop.owner : null;
      const id = prop.ownerId !== undefined && prop.ownerId !== null ? prop.ownerId : owner && owner.id;
      if (id !== undefined && id !== null) seen.add(String(id));
    }
    return seen.size;
  }, [rows, summary]);

  const recentCount = useMemo(() => {
    if (summary && Number.isFinite(Number(summary.recentProperties7d))) {
      return Number(summary.recentProperties7d);
    }
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return rows.filter((prop) => {
      const created = prop.createdAt ? new Date(prop.createdAt).getTime() : NaN;
      return Number.isFinite(created) && created >= cutoff;
    }).length;
  }, [rows, summary]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && String(u.role || '').toUpperCase() !== roleFilter) return false;
      if (!q) return true;
      return [u.name, u.email, u.phone, u.role, u.companyName]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [users, searchQuery, roleFilter]);

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((prop) => {
      const owner = prop.owner && typeof prop.owner === 'object' ? prop.owner : {};
      return [
        prop.title,
        prop.locality,
        prop.city,
        prop.address,
        owner.name,
        owner.email,
        owner.phone,
        owner.role
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [rows, searchQuery]);

  const rolesBreakdown = useMemo(() => {
    if (!summary || !summary.usersByRole) return '';
    const map = summary.usersByRole;
    return [
      map.USER ? `${map.USER} Buyer` : null,
      map.OWNER ? `${map.OWNER} Owner` : null,
      map.AGENT ? `${map.AGENT} Agent` : null,
      map.BUILDER ? `${map.BUILDER} Builder` : null,
      map.ADMIN ? `${map.ADMIN} Admin` : null
    ]
      .filter(Boolean)
      .join(' · ');
  }, [summary]);

  return (
    <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-start space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-brand-600 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 leading-tight">
              Superadmin — Platform Overview
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Signed in as {user && (user.name || user.email) ? user.name || user.email : 'superadmin'} ·
              all registered users, property counts per owner, and listings
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={load}
            className="bg-white border border-slate-200 hover:border-brand-300 text-slate-700 font-bold px-4 py-2 rounded-xl text-xs inline-flex items-center space-x-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${status === 'loading' ? 'animate-spin' : ''}`} />
            <span>{status === 'loading' ? 'Checking…' : 'Refresh'}</span>
          </button>
          <button
            onClick={() => (onNavigate ? onNavigate('/collection') : null)}
            className="text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            Browse site
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900 leading-none">
            {summary ? summary.totalUsers : '--'}
          </p>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1.5">
            Registered Users
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">
            {rolesBreakdown || 'Requires backend superadmin session'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center mb-3">
            <Building2 className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900 leading-none">
            {status === 'ok' && total !== null ? total : '--'}
          </p>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1.5">
            Total Properties
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">
            Active listings in database
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900 leading-none">
            {status === 'ok' ? recentCount : '--'}
          </p>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1.5">
            Properties (Last 7 Days)
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">
            {summary ? `${summary.recentUsers7d} new users in last 7 days` : 'Counted from loaded rows'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900 leading-none">
            {status === 'ok' ? posters : '--'}
          </p>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1.5">
            Active Property Posters
          </p>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">
            Unique accounts with listings
          </p>
        </div>
      </div>

      {overviewError && status !== 'error' ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-2.5 mb-5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-[12px] text-amber-900 leading-relaxed">
            <strong>User &amp; owner breakdown could not be loaded.</strong>
            <p className="mt-1">{overviewError}</p>
          </div>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start space-x-2.5 mb-5">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-[12px] text-rose-900 leading-relaxed">
            <strong>No platform data could be read, so this page is showing none.</strong>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      ) : null}

      {actionError ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 flex items-start space-x-2 mb-4 text-xs text-rose-800">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      ) : null}

      {USING_DEFAULT_ADMIN_PASSWORD ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-2.5 mb-5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-[12px] text-amber-900 leading-relaxed">
            <strong>This admin account is still on its built-in password.</strong>
            <p className="mt-1">
              Set <code className="mx-1 px-1 py-0.5 bg-amber-100 rounded">VITE_ADMIN_PASSWORD</code> in
              Vercel and redeploy.
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'users'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            Registered Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('properties')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'properties'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            All Properties ({rows.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === 'users' ? (
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
              {['ALL', 'USER', 'OWNER', 'AGENT', 'BUILDER', 'ADMIN'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    roleFilter === r
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {r === 'USER' ? 'BUYER' : r}
                </button>
              ))}
            </div>
          ) : null}

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'users'
                  ? 'Search name, email, phone...'
                  : 'Search property, city, owner...'
              }
              className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-400 w-56"
            />
          </div>
        </div>
      </div>

      {activeTab === 'users' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Properties</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center">
                      <p className="text-sm font-bold text-slate-700">
                        {status === 'loading'
                          ? 'Loading registered users…'
                          : overviewError
                            ? 'User list unavailable — sign in with the backend superadmin account.'
                            : 'No registered users match this filter.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const propCount =
                      u._count && Number.isFinite(Number(u._count.properties))
                        ? Number(u._count.properties)
                        : Array.isArray(u.properties)
                          ? u.properties.length
                          : 0;
                    const isExpanded = expandedUserId === u.id;
                    return (
                      <React.Fragment key={String(u.id)}>
                        <tr className="text-sm hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-bold text-slate-900 leading-snug">{u.name || '--'}</p>
                            {u.companyName ? (
                              <p className="text-[11px] text-slate-500 mt-0.5">{u.companyName}</p>
                            ) : null}
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-xs text-slate-800">{u.email}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {u.phone || 'No phone'}
                              {u.emailVerified ? ' · Email ✓' : ''}
                              {u.phoneVerified ? ' · Phone ✓' : ''}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${roleBadgeClass(
                                u.role
                              )}`}
                            >
                              {u.role === 'USER' ? 'BUYER' : u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${statusBadgeClass(
                                u.status
                              )}`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {propCount > 0 ? (
                              <button
                                onClick={() => setExpandedUserId(isExpanded ? null : u.id)}
                                className="inline-flex items-center space-x-1 text-xs font-bold text-brand-700 hover:text-brand-800"
                              >
                                <span>{propCount} {propCount === 1 ? 'property' : 'properties'}</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">0</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">{formatDate(u.createdAt)}</td>
                          <td className="px-4 py-3 text-right">
                            {u.role === 'ADMIN' ? (
                              <span className="text-[11px] font-bold text-slate-400">Protected</span>
                            ) : (
                              <button
                                onClick={() => handleToggleUserStatus(u)}
                                disabled={updatingUserId === u.id}
                                className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                                  u.status === 'ACTIVE'
                                    ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                    : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                }`}
                              >
                                {u.status === 'ACTIVE' ? (
                                  <>
                                    <Ban className="w-3 h-3" />
                                    <span>{updatingUserId === u.id ? 'Saving…' : 'Suspend'}</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>{updatingUserId === u.id ? 'Saving…' : 'Activate'}</span>
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                        {isExpanded && Array.isArray(u.properties) && u.properties.length > 0 ? (
                          <tr className="bg-slate-50/80">
                            <td colSpan={7} className="px-6 py-3">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                                Properties posted by {u.name}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {u.properties.map((p) => (
                                  <div
                                    key={String(p.id)}
                                    className="bg-white border border-slate-200 rounded-xl p-2.5 text-xs"
                                  >
                                    <p className="font-bold text-slate-900 truncate">{titleOf(p)}</p>
                                    <p className="text-slate-500 text-[11px] truncate">{placeOf(p)}</p>
                                    <p className="text-slate-700 font-semibold mt-1">
                                      ₹ {formatPrice(p.price)} · {String(p.propertyFor || '').toLowerCase()} ·{' '}
                                      {formatDate(p.createdAt)}
                                    </p>
                                    <div className="mt-2 pt-2 border-t border-slate-100 flex justify-end">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteProperty(p)}
                                        disabled={deletingPropertyId === String(p.id)}
                                        title="Remove this listing from the site"
                                        className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg border border-rose-200 text-rose-700 text-[11px] font-bold hover:bg-rose-50 disabled:opacity-60"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        <span>
                                          {deletingPropertyId === String(p.id)
                                            ? 'Removing…'
                                            : 'Remove property'}
                                        </span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Owner / Posted by</th>
                  <th className="px-4 py-3">For</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Posted on</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProperties.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center">
                      <p className="text-sm font-bold text-slate-700">
                        {status === 'loading'
                          ? 'Reading the properties API…'
                          : status === 'ok'
                            ? 'No listings match.'
                            : 'Nothing to show — the API could not be read.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredProperties.map((prop) => {
                    const owner = prop.owner && typeof prop.owner === 'object' ? prop.owner : null;
                    return (
                      <tr key={String(prop.id)} className="text-sm hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-bold text-slate-900 leading-snug">{titleOf(prop)}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{placeOf(prop)}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-slate-800 font-medium">{posterOf(prop)}</p>
                          {owner && (owner.email || owner.phone) ? (
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {[owner.email, owner.phone].filter(Boolean).join(' · ')}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {prop.propertyFor ? String(prop.propertyFor).toLowerCase() : '--'}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">₹ {formatPrice(prop.price)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatDate(prop.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteProperty(prop)}
                            disabled={deletingPropertyId === String(prop.id)}
                            title="Remove this listing from the site"
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 text-[11px] font-bold hover:bg-rose-50 disabled:opacity-60"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>
                              {deletingPropertyId === String(prop.id) ? 'Removing…' : 'Remove property'}
                            </span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-start space-x-2.5">
        <Smartphone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <div className="text-[11px] text-slate-600 leading-relaxed">
          <strong>What this page cannot see.</strong> While the backend API is not reachable, the
          Post Property form keeps a new listing in the visitor's own browser
          (src/data/propertyStore.js). Those never leave that device, so they cannot appear here
          for anyone else.{' '}
          {localListings.length > 0
            ? `This browser itself is holding ${localListings.length} such listing${
                localListings.length === 1 ? '' : 's'
              }.`
            : 'This browser is holding none of them.'}
        </div>
      </div>

      <div className="mt-3 bg-white border border-slate-200 rounded-2xl p-4 flex items-start space-x-2.5">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <div className="text-[11px] text-slate-600 leading-relaxed">
          <strong>Who sees this page.</strong> The default superadmin account ({ADMIN_EMAIL}) and
          any email listed in <code className="mx-1 px-1 py-0.5 bg-slate-100 rounded">VITE_ADMIN_EMAILS</code>{' '}
          or having database role <code className="mx-1 px-1 py-0.5 bg-slate-100 rounded">ADMIN</code>.
          Public registration for {ADMIN_EMAIL} is blocked on both frontend and backend.
        </div>
      </div>
    </main>
  );
}
