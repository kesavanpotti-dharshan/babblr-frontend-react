import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AuthLayout } from '../components/AuthLayout';

export const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const { register, isLoading, error } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    register({ email, password, displayName });
  };

  return (
    <AuthLayout headline="Rooms for the people you actually talk to.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-[22px]">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-[-0.03em]">Create an account</h1>
          <p className="mt-2 text-[15px] text-muted">It takes a minute. You can change your name later.</p>
        </div>

        {error && (
          <p role="alert" className="px-3.5 py-3 rounded-[10px] border border-danger/30 bg-danger/10 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="displayName" className="text-sm font-semibold">Display name</label>
          <input
            id="displayName"
            type="text"
            required
            autoComplete="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="field"
            placeholder="How others will see you"
          />
        </div>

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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
          />
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary h-12 mt-1">
          {isLoading ? <Loader2 className="animate-spin" size={18} aria-label="Creating account" /> : 'Create account'}
        </button>

        <p className="mt-1.5 text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-signal hover:text-ink transition-colors">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
