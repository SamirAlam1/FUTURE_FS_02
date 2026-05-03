import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { leadsApi } from '../lib/api';
import type { PropertyType, LeadSource, LeadStatus } from '../lib/api';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { cn } from '../lib/utils';

interface FormData {
  name: string; phone: string; email: string;
  propertyType: PropertyType; budget: string; location: string;
  source: LeadSource; status: LeadStatus;
}

const INITIAL: FormData = {
  name: '', phone: '', email: '',
  propertyType: '2BHK', budget: '', location: '',
  source: 'Website', status: 'New',
};

const Field = ({ label, error, required = false, children }: { label: string; error?: string; required?: boolean; children: React.ReactNode }) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
  </div>
);

export function AddLead() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormData>(INITIAL);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (!id) return;
    leadsApi.getOne(id)
      .then(({ data }) => {
        setForm({
          name: data.name,
          phone: data.phone,
          email: data.email ?? '',
          propertyType: data.propertyType,
          budget: data.budget,
          location: data.location,
          source: data.source,
          status: data.status,
        });
      })
      .catch(() => { toast.error('Lead not found'); navigate('/leads'); })
      .finally(() => setFetching(false));
  }, [id, navigate]);

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: '' }));
  };

  const validate = (): boolean => {
    const e: Partial<FormData> = {};
    if (!form.name.trim()) e.name = 'Name is required' as never;
    if (!form.phone.trim()) e.phone = 'Phone is required' as never;
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email' as never;
    if (!form.budget.trim()) e.budget = 'Budget is required' as never;
    if (!form.location.trim()) e.location = 'Location is required' as never;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (isEdit) {
        await leadsApi.update(id!, form);
        toast.success('Lead updated');
      } else {
        await leadsApi.create(form);
        toast.success('Lead added successfully');
      }
      navigate('/leads');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save lead');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <LoadingSpinner />;

  const inputCls = (field: keyof FormData) =>
    cn('input-base', errors[field] && 'ring-2 ring-red-500 focus:ring-red-500');

  return (
    <div className="max-w-4xl animate-fade-in">
      <button onClick={() => navigate('/leads')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Leads
      </button>

      <div className="mb-6">
        <h1 className="text-slate-900 dark:text-white">{isEdit ? 'Edit Lead' : 'Add New Lead'}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          {isEdit ? 'Update lead information' : 'Fill in the details for a new lead'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 md:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Full Name" error={errors.name as string} required>
            <input type="text" value={form.name} onChange={set('name')} className={inputCls('name')} placeholder="John Doe" />
          </Field>
          <Field label="Phone Number" error={errors.phone as string} required>
            <input type="tel" value={form.phone} onChange={set('phone')} className={inputCls('phone')} placeholder="+91 98765 43210" />
          </Field>
          <Field label="Email Address" error={errors.email as string}>
            <input type="email" value={form.email} onChange={set('email')} className={inputCls('email')} placeholder="email@example.com" />
          </Field>
          <Field label="Property Type">
            <select value={form.propertyType} onChange={set('propertyType')} className="input-base">
              {(['1BHK','2BHK','3BHK','Villa','Plot'] as PropertyType[]).map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Budget" error={errors.budget as string} required>
            <input type="text" value={form.budget} onChange={set('budget')} className={inputCls('budget')} placeholder="₹50–60 Lakhs" />
          </Field>
          <Field label="Preferred Location" error={errors.location as string} required>
            <input type="text" value={form.location} onChange={set('location')} className={inputCls('location')} placeholder="HSR Layout, Bangalore" />
          </Field>
          <Field label="Lead Source">
            <select value={form.source} onChange={set('source')} className="input-base">
              {(['Website','Instagram','Call','Referral','Social Media','Advertisement','Walk-in'] as LeadSource[]).map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select value={form.status} onChange={set('status')} className="input-base">
              {(['New','Contacted','Site Visit','Converted','Lost'] as LeadStatus[]).map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isEdit ? (loading ? 'Updating…' : 'Update Lead') : (loading ? 'Saving…' : 'Save Lead')}
          </button>
          <button type="button" onClick={() => navigate('/leads')} className="btn-secondary">
            <X className="w-4 h-4" /> Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
