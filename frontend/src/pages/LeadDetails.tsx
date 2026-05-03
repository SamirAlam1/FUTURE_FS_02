import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Phone, Mail, MapPin, Calendar,
  Edit, Trash2, DollarSign, Home, Loader2, Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import { leadsApi } from '../lib/api';
import type { Lead } from '../lib/api';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { STATUS_COLORS, cn, formatDate, formatDateTime } from '../lib/utils';

interface InfoRowProps { icon: React.ElementType; label: string; value: string; color: string; }
function InfoRow({ icon: Icon, label, value, color }: InfoRowProps) {
  return (
    <div className="flex items-start gap-3">
      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-900 dark:text-white">{value || '—'}</p>
      </div>
    </div>
  );
}

export function LeadDetails() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  useEffect(() => {
    if (!id) return;
    leadsApi.getOne(id)
      .then(({ data }) => setLead(data))
      .catch(() => { toast.error('Lead not found'); navigate('/leads'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!lead || !window.confirm(`Delete lead "${lead.name}"?`)) return;
    try {
      await leadsApi.delete(lead._id);
      toast.success('Lead deleted');
      navigate('/leads');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete lead');
    }
  };

  // BUG FIX: use addNote endpoint (not full update which would replace all notes)
  const handleAddNote = async () => {
    if (!noteText.trim() || !lead) return;
    setAddingNote(true);
    try {
      const { data: notes } = await leadsApi.addNote(lead._id, noteText.trim());
      setLead({ ...lead, notes });
      setNoteText('');
      toast.success('Note added');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!lead) return null;

  return (
    <div className="max-w-6xl animate-fade-in">
      <button onClick={() => navigate('/leads')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Leads
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header card */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 text-2xl font-bold">
                  {lead.name[0].toUpperCase()}
                </div>
                <div>
                  <h1 className="text-slate-900 dark:text-white">{lead.name}</h1>
                  <span className={cn('badge mt-1', STATUS_COLORS[lead.status])}>{lead.status}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => navigate(`/edit-lead/${lead._id}`)} className="btn-secondary p-2">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={handleDelete} className="btn-danger p-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Contact</h3>
                <InfoRow icon={Phone} label="Phone" value={lead.phone} color="bg-primary-500" />
                <InfoRow icon={Mail} label="Email" value={lead.email || 'Not provided'} color="bg-emerald-500" />
                <InfoRow icon={MapPin} label="Location" value={lead.location} color="bg-violet-500" />
              </div>
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Property</h3>
                <InfoRow icon={Home} label="Type" value={lead.propertyType} color="bg-amber-500" />
                <InfoRow icon={DollarSign} label="Budget" value={lead.budget} color="bg-teal-500" />
                <InfoRow icon={Calendar} label="Source" value={lead.source} color="bg-pink-500" />
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-6 text-xs text-slate-400 dark:text-slate-500">
              <span>Created: {formatDate(lead.createdAt)}</span>
              <span>Updated: {formatDate(lead.updatedAt)}</span>
              {lead.assignedTo && <span>Assigned: {lead.assignedTo.name}</span>}
            </div>
          </div>

          {/* Notes */}
          <div className="card p-6">
            <h3 className="text-slate-700 dark:text-slate-200 mb-4">Notes</h3>
            <div className="space-y-3 mb-4">
              {lead.notes.length === 0 && (
                <p className="text-sm text-slate-400 dark:text-slate-500 italic">No notes yet.</p>
              )}
              {lead.notes.map((note, i) => (
                <div key={note._id ?? i} className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Note {i + 1}</span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">{formatDateTime(note.date)}</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{note.text}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note…"
                rows={2}
                className="input-base flex-1 resize-none"
                onKeyDown={(e) => { if (e.key === 'Enter' && e.ctrlKey) handleAddNote(); }}
              />
              <button
                onClick={handleAddNote}
                disabled={addingNote || !noteText.trim()}
                className="btn-primary self-start px-3"
              >
                {addingNote ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">Ctrl+Enter to save</p>
          </div>

          {/* Follow-ups */}
          {lead.followUps.length > 0 && (
            <div className="card p-6">
              <h3 className="text-slate-700 dark:text-slate-200 mb-4">Follow-ups</h3>
              <div className="space-y-3">
                {lead.followUps.map((fu, i) => (
                  <div key={fu._id ?? i} className="flex items-start gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-slate-400 mb-0.5">{formatDate(fu.date)}</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{fu.remark}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-slate-700 dark:text-slate-200 mb-4">Quick Actions</h3>
            <div className="space-y-2.5">
              <a href={`tel:${lead.phone}`} className="btn-primary w-full justify-center">
                <Phone className="w-4 h-4" /> Call Lead
              </a>
              {lead.email && (
                <a href={`mailto:${lead.email}`} className="btn-secondary w-full justify-center">
                  <Mail className="w-4 h-4" /> Send Email
                </a>
              )}
              <button onClick={() => navigate(`/edit-lead/${lead._id}`)} className="btn-secondary w-full justify-center">
                <Edit className="w-4 h-4" /> Edit Lead
              </button>
            </div>
          </div>

          {/* Status change */}
          <div className="card p-5">
            <h3 className="text-slate-700 dark:text-slate-200 mb-3">Update Status</h3>
            <select
              value={lead.status}
              onChange={async (e) => {
                try {
                  const updated = await leadsApi.update(lead._id, { status: e.target.value as never });
                  setLead(updated.data);
                  toast.success('Status updated');
                } catch (err: unknown) {
                  toast.error(err instanceof Error ? err.message : 'Failed to update status');
                }
              }}
              className="input-base"
            >
              {['New','Contacted','Site Visit','Converted','Lost'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          <div className="card p-5">
            <h3 className="text-slate-700 dark:text-slate-200 mb-3">Lead Info</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Notes</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{lead.notes.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Follow-ups</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{lead.followUps.length}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
