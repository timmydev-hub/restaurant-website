'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api-client';
import { Loader2, Shield, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [isSetup, setIsSetup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (isAuthenticated) router.push('/admin/dashboard'); }, [isAuthenticated, router]);

  useEffect(() => {
    api.get<any>('/admin/check')
      .then(res => setHasAdmin(res.hasAdmin))
      .catch(() => setHasAdmin(true));
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api.post<any>('/auth/login', { email, password });
      login({ token: data.token, admin: data.user });
      router.push('/admin/dashboard');
    } catch (err: any) {
      toast({ title: 'Login failed', description: err.message || 'Invalid credentials', variant: 'destructive' });
    } finally { setLoading(false); }
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/admin/setup', { name, email, password, setupSecret });
      toast({ title: 'Admin created!', description: 'You can now sign in. Login details were emailed to you.' });
      setIsSetup(false);
      setHasAdmin(true);
      setName(''); setEmail(''); setPassword('');
    } catch (err: any) {
      toast({ title: 'Setup failed', description: err.message, variant: 'destructive' });
    } finally { setLoading(false); }
  }

  if (hasAdmin === null) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  const showSetup = !hasAdmin || isSetup;

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-[#6b3f1d] to-[#d6a548] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">{showSetup ? 'Create First Admin' : 'Admin Portal'}</h1>
          <p className="text-gray-400 text-sm mt-1">
            {showSetup ? 'Set up your first administrator account' : 'Sign in to manage Karl Experience Lounge'}
          </p>
        </div>

        {showSetup ? (
          <form onSubmit={handleSetup} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-300">Full Name</label>
              <input type="text" required value={name} onChange={e => setName(e.target.value)}
                className="mt-1 w-full bg-gray-700 border border-gray-600 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#d6a548] placeholder-gray-500" placeholder="John Doe" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="mt-1 w-full bg-gray-700 border border-gray-600 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#d6a548] placeholder-gray-500" placeholder="admin@example.com" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Password</label>
              <div className="relative mt-1">
                <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 text-white p-3 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#d6a548] placeholder-gray-500" placeholder="Secure password" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Setup Secret</label>
              <input type="password" required value={setupSecret} onChange={e => setSetupSecret(e.target.value)}
                className="mt-1 w-full bg-gray-700 border border-gray-600 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#d6a548] placeholder-gray-500" placeholder="Provided setup secret" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-[#6b3f1d] to-[#d6a548] text-white py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create Admin
            </button>
            {hasAdmin && (
              <button type="button" onClick={() => setIsSetup(false)}
                className="w-full text-sm text-gray-400 hover:text-white transition-colors">
                Back to login
              </button>
            )}
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-300">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="mt-1 w-full bg-gray-700 border border-gray-600 text-white p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#d6a548] placeholder-gray-500" placeholder="admin@example.com" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300">Password</label>
              <div className="relative mt-1">
                <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 text-white p-3 pr-12 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#d6a548] placeholder-gray-500" placeholder="Your password" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-[#6b3f1d] to-[#d6a548] text-white py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />} Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
