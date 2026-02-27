import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    CloudSun, LayoutDashboard, Heart, Bot, Settings,
    LogOut, Menu, X, ChevronRight, Thermometer
} from 'lucide-react';

const NAV_ITEMS = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Heart, label: 'Favorites', path: '/favorites' },
    { icon: Bot, label: 'AI Assistant', path: '/ai' },
    { icon: Settings, label: 'Settings', path: '/settings' },
];

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="hidden lg:flex flex-col w-64 min-h-screen glass border-r border-white/5 px-4 py-6 fixed left-0 top-0 z-40">
                {/* Logo */}
                <Link to="/dashboard" className="flex items-center gap-3 px-3 mb-10 group">
                    <div className="w-10 h-10 rounded-xl bg-primary-600/20 border border-primary-500/30 flex items-center justify-center group-hover:bg-primary-600/30 transition-colors">
                        <CloudSun className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                        <span className="text-lg font-bold gradient-text">SkyPulse</span>
                        <p className="text-xs text-white/30 -mt-1">Weather Dashboard</p>
                    </div>
                </Link>

                {/* Navigation */}
                <nav className="flex-1 space-y-1">
                    {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
                        const active = location.pathname === path;
                        return (
                            <Link
                                key={path}
                                to={path}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group
                  ${active
                                        ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
                                        : 'text-white/50 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 ${active ? 'text-primary-400' : 'text-white/40 group-hover:text-white/70'}`} />
                                <span className="text-sm font-medium">{label}</span>
                                {active && <ChevronRight className="w-4 h-4 ml-auto text-primary-400" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* User section */}
                <div className="mt-auto border-t border-white/10 pt-4">
                    <div className="flex items-center gap-3 px-3 py-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center text-sm font-bold shrink-0">
                            {user?.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{user?.name}</p>
                            <p className="text-xs text-white/30 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        id="logout-btn"
                        onClick={logout}
                        className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 text-sm"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Mobile header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 z-40 glass border-b border-white/10 px-4 py-3 flex items-center justify-between">
                <Link to="/dashboard" className="flex items-center gap-2">
                    <CloudSun className="w-6 h-6 text-primary-400" />
                    <span className="font-bold gradient-text">SkyPulse</span>
                </Link>
                <button
                    id="mobile-menu-btn"
                    onClick={() => setMobileOpen(p => !p)}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </header>

            {/* Mobile menu overlay */}
            {mobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
                    onClick={() => setMobileOpen(false)}
                >
                    <div
                        className="absolute top-16 left-0 right-0 bg-dark-900 border-b border-white/10 p-4 space-y-1"
                        onClick={e => e.stopPropagation()}
                    >
                        {NAV_ITEMS.map(({ icon: Icon, label, path }) => {
                            const active = location.pathname === path;
                            return (
                                <Link
                                    key={path}
                                    to={path}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                    ${active ? 'bg-primary-600/20 text-primary-300' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="font-medium">{label}</span>
                                </Link>
                            );
                        })}
                        <button
                            onClick={logout}
                            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                            Sign out
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
