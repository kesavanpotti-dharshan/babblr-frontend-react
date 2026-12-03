import React, { useState } from 'react';
import { Loader2, Check } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { useAuthStore } from '../store/useAuthStore';
import { authApi } from '../services/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

import { Avatar } from './Avatar';

export const UserProfileModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { user, setAuth } = useAuthStore();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;

    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await authApi.updateMe({ displayName, avatarUrl });
      // Update local auth state
      const token = useAuthStore.getState().token;
      if (token) {
        setAuth(res.data, token);
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.userMessage || err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalShell isOpen={isOpen} onClose={onClose} title="Profile" description="How you appear to others.">
      <form onSubmit={handleSave} className="px-6 pt-5 pb-6 flex flex-col gap-5 overflow-y-auto">
        {error && (
          <p role="alert" className="px-3.5 py-3 rounded-[10px] border border-danger/30 bg-danger/10 text-sm text-danger">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="flex items-center gap-2 px-3.5 py-3 rounded-[10px] border border-live/30 bg-live/10 text-sm text-live">
            <Check size={16} strokeWidth={2} />
            Profile saved.
          </p>
        )}

        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="size-16 rounded-[14px] object-cover border border-line"
              referrerPolicy="no-referrer"
            />
          ) : (
            <Avatar
              displayName={displayName}
              senderId={user?.userId || ''}
              email={user?.email}
              className="size-16 rounded-[14px] text-xl"
            />
          )}
          <div className="min-w-0">
            <p className="font-semibold truncate">{displayName || 'Your name'}</p>
            <p className="text-sm text-muted truncate">{user?.email}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="profile-name" className="text-sm font-semibold">Display name</label>
          <input
            id="profile-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            className="field"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="profile-avatar" className="text-sm font-semibold">
            Avatar image URL <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="profile-avatar"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://"
            className="field"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="profile-email" className="text-sm font-semibold">Email</label>
          <input
            id="profile-email"
            type="email"
            value={user?.email || ''}
            disabled
            className="field bg-paper text-muted cursor-not-allowed"
          />
          <p className="text-xs text-muted">Email can't be changed.</p>
        </div>

        <div className="pt-1 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">Close</button>
          <button type="submit" disabled={isLoading || !displayName.trim()} className="btn-primary">
            {isLoading && <Loader2 className="animate-spin" size={16} />}
            Save
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
