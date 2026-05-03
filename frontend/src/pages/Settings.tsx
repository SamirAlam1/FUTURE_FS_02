import { useState, useEffect } from 'react';
import { User, Bell, Shield, Database, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { authApi } from '../lib/api';

function Section({ icon: Icon, title, color, children }: {
  icon: React.ElementType; title: string; color: string; children: React.ReactNode;
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-slate-900 dark:text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export function Settings() {
  const storedUser = JSON.parse(localStorage.getItem('user') ?? '{}');

  const [profile, setProfile] = useState({ name: storedUser.name ?? '', phone: storedUser.phone ?? '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  const [notifs, setNotifs] = useState({
    emailNew: true, smsVisit: true, pushFollowUp: false, weeklySummary: true,
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim()) { toast.error('Name is required'); return; }
    setSavingProfile(true);
    try {
      const { data } = await authApi.updateProfile(profile);
      localStorage.setItem('user', JSON.stringify({ ...storedUser, ...data }));
      toast.success('Profile updated');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    if (passwords.newPassword !== passwords.confirm) { toast.error('Passwords do not match'); return; }
    setSavingPwd(true);
    try {
      await authApi.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your account preferences</p>
      </div>

      {/* Profile */}
      <Section icon={User} title="Profile" color="bg-primary-600">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
              <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input-base" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Phone</label>
              <input type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input-base" placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
              <input type="email" value={storedUser.email ?? ''} disabled className="input-base opacity-60 cursor-not-allowed" />
              <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Role</label>
              <input type="text" value={storedUser.role ?? 'agent'} disabled className="input-base opacity-60 cursor-not-allowed capitalize" />
            </div>
          </div>
          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Save Profile
          </button>
        </form>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notifications" color="bg-violet-500">
        <div className="space-y-4">
          {([
            { key: 'emailNew', label: 'Email notifications for new leads' },
            { key: 'smsVisit', label: 'SMS alerts for site visits' },
            { key: 'pushFollowUp', label: 'Push notifications for follow-ups' },
            { key: 'weeklySummary', label: 'Weekly performance summary' },
          ] as const).map(({ key, label }) => (
            <label key={key} className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-slate-700 dark:text-slate-300">{label}</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={notifs[key]}
                  onChange={(e) => setNotifs({ ...notifs, [key]: e.target.checked })}
                  className="sr-only"
                />
                <div
                  onClick={() => setNotifs({ ...notifs, [key]: !notifs[key] })}
                  className={`w-10 h-5.5 rounded-full cursor-pointer transition-colors duration-200 ${notifs[key] ? 'bg-primary-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 mt-0.5 ${notifs[key] ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'}`} />
                </div>
              </div>
            </label>
          ))}
        </div>
      </Section>

      {/* Security */}
      <Section icon={Shield} title="Security" color="bg-emerald-500">
        <form onSubmit={handleChangePassword} className="space-y-4">
          {(['currentPassword', 'newPassword', 'confirm'] as const).map((field) => (
            <div key={field}>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm New Password'}
              </label>
              <input
                type="password"
                value={passwords[field]}
                onChange={(e) => setPasswords({ ...passwords, [field]: e.target.value })}
                className="input-base"
                placeholder="••••••••"
                required
              />
            </div>
          ))}
          <button type="submit" disabled={savingPwd} className="btn-primary">
            {savingPwd ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            Change Password
          </button>
        </form>
      </Section>

      {/* Data */}
      <Section icon={Database} title="Data Management" color="bg-amber-500">
        <div className="space-y-3">
          <button
            onClick={() => toast.info('CSV export coming soon')}
            className="btn-secondary w-full justify-start"
          >
            <Database className="w-4 h-4" />
            Export All Leads (CSV)
          </button>
          <button
            onClick={() => {
              if (window.confirm('This will clear your session. Are you sure?')) {
                localStorage.clear();
                window.location.href = '/login';
              }
            }}
            className="btn-danger w-full justify-start"
          >
            Clear Session Data
          </button>
        </div>
      </Section>
    </div>
  );
}
