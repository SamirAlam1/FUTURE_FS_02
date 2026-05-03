import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Eye, Edit, Trash2, Phone, Mail, Users, X } from 'lucide-react';
import { toast } from 'sonner';
import { leadsApi } from '../lib/api';
import type { Lead, LeadStatus, PropertyType } from '../lib/api';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { STATUS_COLORS, cn } from '../lib/utils';

const STATUSES: LeadStatus[] = ['New', 'Contacted', 'Site Visit', 'Converted', 'Lost'];
const PROPERTY_TYPES: PropertyType[] = ['1BHK', '2BHK', '3BHK', 'Villa', 'Plot'];

export function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [propertyFilter, setPropertyFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await leadsApi.getAll({ limit: '100' });
      setLeads(res.data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  const filtered = leads.filter((l) => {
    const q = search.toLowerCase();
    const matchSearch = !search ||
      l.name.toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      l.phone.includes(q) ||
      l.location.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || l.status === statusFilter;
    const matchProp = propertyFilter === 'all' || l.propertyType === propertyFilter;
    return matchSearch && matchStatus && matchProp;
  });

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete lead "${name}"?`)) return;
    try {
      await leadsApi.delete(id);
      // BUG FIX: filter by _id (MongoDB) not id
      setLeads((prev) => prev.filter((l) => l._id !== id));
      toast.success('Lead deleted');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete lead');
    }
  };

  const hasFilters = statusFilter !== 'all' || propertyFilter !== 'all';

  const clearFilters = () => {
    setStatusFilter('all');
    setPropertyFilter('all');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-slate-900 dark:text-white">Leads</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {leads.length} total lead{leads.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/add-lead" className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Lead
        </Link>
      </div>

      <div className="card p-6">
        {/* Search + filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, email, phone, location…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-base pl-9"
            />
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn('btn-secondary', hasFilters && 'ring-2 ring-primary-500')}
          >
            <Filter className="w-4 h-4" />
            Filters
            {hasFilters && (
              <span className="ml-1 w-5 h-5 bg-primary-600 text-white rounded-full text-xs flex items-center justify-center">
                {(statusFilter !== 'all' ? 1 : 0) + (propertyFilter !== 'all' ? 1 : 0)}
              </span>
            )}
          </button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="mb-5 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
                  Status
                </label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-base">
                  <option value="all">All Statuses</option>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
                  Property Type
                </label>
                <select value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)} className="input-base">
                  <option value="all">All Types</option>
                  {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            {hasFilters && (
              <button onClick={clearFilters} className="mt-3 text-xs text-slate-500 hover:text-red-500 flex items-center gap-1 transition-colors">
                <X className="w-3 h-3" /> Clear filters
              </button>
            )}
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    {['Name', 'Contact', 'Property', 'Budget', 'Location', 'Status', 'Source', 'Actions'].map((h) => (
                      <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {filtered.map((lead) => (
                    <tr key={lead._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-3 font-medium text-slate-900 dark:text-white">{lead.name}</td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 text-xs">
                          <Phone className="w-3 h-3 text-slate-400" />{lead.phone}
                        </div>
                        {lead.email && (
                          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                            <Mail className="w-3 h-3 text-slate-400" />{lead.email}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">{lead.propertyType}</td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">{lead.budget}</td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">{lead.location}</td>
                      <td className="py-3.5 px-3">
                        <span className={cn('badge', STATUS_COLORS[lead.status])}>{lead.status}</span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-500 dark:text-slate-400">{lead.source}</td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1">
                          <Link to={`/leads/${lead._id}`} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors" title="View">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <Link to={`/edit-lead/${lead._id}`} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button onClick={() => handleDelete(lead._id, lead.name)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="lg:hidden space-y-3">
              {filtered.map((lead) => (
                <div key={lead._id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{lead.name}</p>
                      <span className={cn('badge mt-1', STATUS_COLORS[lead.status])}>{lead.status}</span>
                    </div>
                    <div className="flex gap-1">
                      <Link to={`/leads/${lead._id}`} className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-500 transition-colors">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link to={`/edit-lead/${lead._id}`} className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-500 transition-colors">
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button onClick={() => handleDelete(lead._id, lead.name)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                    <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" />{lead.phone}</p>
                    {lead.email && <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" />{lead.email}</p>}
                    <p>{lead.propertyType} · {lead.budget} · {lead.location}</p>
                  </div>
                </div>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-16">
                <Users className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  {search || hasFilters ? 'No leads match your filters.' : 'No leads yet.'}
                </p>
                {!(search || hasFilters) && (
                  <Link to="/add-lead" className="mt-3 inline-block text-primary-600 hover:underline text-sm">
                    Add your first lead →
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
