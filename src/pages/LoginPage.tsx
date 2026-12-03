import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AuthLayout } from '../components/AuthLayout';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ email, password });
  };

  return (
    <AuthLayout headline="Pick up where the room left off.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-[22px]">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-[-0.03em]">Sign in</h1>
          <p className="mt-2 text-[15px] text-muted">Use the email you registered with.</p>
        </div>

        {error && (
          <p role="alert" className="px-3.5 py-3 rounded-[10px] border border-danger/30 bg-danger/10 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-semibold">Email</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            placeholder="you@company.com"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-semibold">Password</label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
          />
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary h-12 mt-1">
          {isLoading ? <Loader2 className="animate-spin" size={18} aria-label="Signing in" /> : 'Sign in'}
        </button>

        <p className="mt-1.5 text-sm text-muted">
          New to Babblr?{' '}
          <Link to="/register" className="font-semibold text-signal hover:text-ink transition-colors">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
