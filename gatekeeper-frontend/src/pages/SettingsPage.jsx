import { useState } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { usePermissions } from '../hooks/usePermissions';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

const NOTIFICATION_OPTIONS = [
  { id: 'notify_new_order',   label: 'New order alerts',        description: 'Get notified when a new order is placed.' },
  { id: 'notify_status',      label: 'Order status changes',    description: 'Get notified when an order status changes.' },
  { id: 'notify_user_added',  label: 'New user registrations',  description: 'Get notified when a new user is created.' },
];

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark',  label: 'Dark (coming soon)', disabled: true },
  { value: 'auto',  label: 'System default', disabled: true },
];

export function SettingsPage() {
  const { can } = usePermissions();
  const { user } = useAuth();
  const canEdit = can('settings', 'edit');

  const [notifications, setNotifications] = useState({
    notify_new_order:  true,
    notify_status:     true,
    notify_user_added: false,
  });
  const [theme, setTheme] = useState('light');
  const [saving, setSaving] = useState(false);

  function handleToggle(key) {
    if (!canEdit) return;
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    // Simulate a save delay (settings backend stub)
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    toast.success('Settings saved');
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" />

      <form onSubmit={handleSave} className="space-y-8">
        {/* Account Info */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Account Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Name</label>
              <p className="mt-1 text-sm text-gray-900 font-medium">{user?.name || '—'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Email</label>
              <p className="mt-1 text-sm text-gray-900">{user?.email || '—'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Role</label>
              <span className="mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                {user?.role || '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-1">Notification Preferences</h2>
          <p className="text-sm text-gray-500 mb-4">Choose which events you want to be notified about.</p>
          <div className="space-y-4">
            {NOTIFICATION_OPTIONS.map(({ id, label, description }) => (
              <div key={id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900">{label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications[id]}
                  disabled={!canEdit}
                  onClick={() => handleToggle(id)}
                  className={
                    'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ' +
                    (notifications[id] ? 'bg-indigo-600' : 'bg-gray-200') +
                    (!canEdit ? ' opacity-50 cursor-not-allowed' : '')
                  }
                >
                  <span
                    className={
                      'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition duration-200 ease-in-out ' +
                      (notifications[id] ? 'translate-x-5' : 'translate-x-0')
                    }
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Appearance</h2>
          <div>
            <label htmlFor="theme-select" className="block text-sm font-medium text-gray-700 mb-1">Theme</label>
            <select
              id="theme-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              disabled={!canEdit}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {THEME_OPTIONS.map(({ value, label, disabled }) => (
                <option key={value} value={value} disabled={disabled}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {canEdit && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </div>
        )}

        {!canEdit && (
          <p className="text-sm text-gray-400 text-center">
            You have view-only access to settings.
          </p>
        )}
      </form>
    </div>
  );
}
