import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Thermometer, Sun, Moon, User, Mail, Save, Loader2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const SettingsPage = () => {
    const { user, updatePreferences } = useAuth();
    const [prefs, setPrefs] = useState({
        unit: user?.preferences?.unit || 'metric',
        theme: user?.preferences?.theme || 'dark',
    });
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updatePreferences(prefs);
            toast.success('Preferences saved!');
        } catch {
            toast.error('Failed to save preferences');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Settings className="w-6 h-6 text-white/60" />
                    Settings
                </h1>
                <p className="text-white/40 text-sm mt-1">Manage your account and preferences</p>
            </div>

            {/* Profile info */}
            <div className="glass rounded-2xl p-6">
                <h2 className="font-semibold mb-4 flex items-center gap-2 text-white/80">
                    <User className="w-4 h-4" /> Profile
                </h2>
                <div className="space-y-3">
                    <div className="flex items-center gap-4 p-3 bg-white/5 rounded-xl">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-xl font-bold">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p className="font-semibold">{user?.name}</p>
                            <p className="text-white/40 text-sm flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {user?.email}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-white/30 px-1">
                        <Shield className="w-3 h-3 text-green-400" />
                        Account secured with JWT authentication
                    </div>
                </div>
            </div>

            {/* Unit preference */}
            <div className="glass rounded-2xl p-6">
                <h2 className="font-semibold mb-4 flex items-center gap-2 text-white/80">
                    <Thermometer className="w-4 h-4" /> Temperature Unit
                </h2>
                <div className="grid grid-cols-2 gap-3">
                    {[
                        { value: 'metric', label: 'Celsius', symbol: '°C', desc: 'Used in most countries' },
                        { value: 'imperial', label: 'Fahrenheit', symbol: '°F', desc: 'Used in the United States' },
                    ].map(({ value, label, symbol, desc }) => (
                        <button
                            id={`unit-${value}-btn`}
                            key={value}
                            onClick={() => setPrefs(p => ({ ...p, unit: value }))}
                            className={`p-4 rounded-xl border text-left transition-all
                ${prefs.unit === value
                                    ? 'border-primary-500 bg-primary-500/10 text-white'
                                    : 'border-white/10 hover:border-white/20 text-white/50 hover:text-white'
                                }`}
                        >
                            <div className="text-2xl font-bold mb-1">{symbol}</div>
                            <div className="font-medium text-sm">{label}</div>
                            <div className="text-xs text-white/40 mt-0.5">{desc}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Theme preference (visual only for now) */}
            <div className="glass rounded-2xl p-6">
                <h2 className="font-semibold mb-4 flex items-center gap-2 text-white/80">
                    <Sun className="w-4 h-4" /> Theme
                </h2>
                <div className="grid grid-cols-2 gap-3">
                    {[
                        { value: 'dark', label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
                        { value: 'light', label: 'Light', icon: Sun, desc: 'Coming soon' },
                    ].map(({ value, label, icon: Icon, desc }) => (
                        <button
                            id={`theme-${value}-btn`}
                            key={value}
                            onClick={() => value === 'dark' && setPrefs(p => ({ ...p, theme: value }))}
                            className={`p-4 rounded-xl border text-left transition-all
                ${prefs.theme === value
                                    ? 'border-primary-500 bg-primary-500/10 text-white'
                                    : 'border-white/10 hover:border-white/20 text-white/50'
                                } ${value === 'light' ? 'opacity-40 cursor-not-allowed' : ''}`}
                        >
                            <Icon className="w-6 h-6 mb-2" />
                            <div className="font-medium text-sm">{label}</div>
                            <div className="text-xs text-white/40 mt-0.5">{desc}</div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Save */}
            <button
                id="save-prefs-btn"
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex items-center gap-2"
            >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Preferences'}
            </button>
        </div>
    );
};

export default SettingsPage;
