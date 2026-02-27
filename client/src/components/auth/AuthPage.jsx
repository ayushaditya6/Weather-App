import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, CloudSun, Loader2, Mail, Lock, User } from 'lucide-react';
import toast from 'react-hot-toast';

const AuthPage = ({ mode = 'login' }) => {
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const isLogin = mode === 'login';

    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isLogin) {
                await login(form.email, form.password);
                toast.success('Welcome back! 👋');
            } else {
                await register(form.name, form.email, form.password);
                toast.success('Account created! Welcome 🎉');
            }
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated background orbs */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow pointer-events-none" style={{ animationDelay: '2s' }} />
            <div className="absolute top-1/2 left-0 w-64 h-64 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md animate-slide-up relative z-10">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-600/20 border border-primary-500/30 mb-4 animate-float">
                        <CloudSun className="w-8 h-8 text-primary-400" />
                    </div>
                    <h1 className="text-3xl font-bold gradient-text mb-1">SkyPulse</h1>
                    <p className="text-white/50 text-sm">Your personalized weather dashboard</p>
                </div>

                {/* Form Card */}
                <div className="glass-strong rounded-2xl p-8">
                    <h2 className="text-xl font-semibold mb-6 text-center">
                        {isLogin ? 'Sign in to your account' : 'Create your account'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    placeholder="Full name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    className="input pl-11"
                                />
                            </div>
                        )}

                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Email address"
                                value={form.email}
                                onChange={handleChange}
                                required
                                className="input pl-11"
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder={isLogin ? 'Password' : 'Password (min 6 chars)'}
                                value={form.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                                className="input pl-11 pr-11"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(p => !p)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>

                        <button
                            id={isLogin ? 'login-btn' : 'register-btn'}
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
                        >
                            {loading ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> {isLogin ? 'Signing in...' : 'Creating account...'}</>
                            ) : (
                                isLogin ? 'Sign In' : 'Create Account'
                            )}
                        </button>
                    </form>

                    {/* Demo hint */}
                    {isLogin && (
                        <p className="text-white/30 text-xs text-center mt-4">
                            New here? <Link to="/register" className="text-primary-400 hover:text-primary-300">Create an account</Link>
                        </p>
                    )}

                    <div className="border-t border-white/10 mt-6 pt-5 text-center">
                        <p className="text-white/40 text-sm">
                            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                            <Link
                                to={isLogin ? '/register' : '/login'}
                                className="text-primary-400 hover:text-primary-300 font-medium transition-colors"
                            >
                                {isLogin ? 'Sign up' : 'Sign in'}
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
