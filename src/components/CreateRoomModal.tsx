import React, { useState } from 'react';
import { Lock, Globe, AlertCircle, Loader2 } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { useRooms } from '../hooks/useRooms';
import { cn } from '../lib/utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateRoomModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { createRoom } = useRooms();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.length < 3) {
      setError('Room name must be at least 3 characters long');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    try {
      await createRoom({ name, description, isPrivate });
      handleClose();
    } catch (err: any) {
      setError(err.userMessage || err.message || 'Failed to create room. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setName('');
      setDescription('');
      setIsPrivate(false);
      setError(null);
    }, 200);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={handleClose}
      title="New room"
      description="Rooms are where conversations live. You can change these later."
      className="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="px-6 pt-5 pb-6 flex flex-col gap-5 overflow-y-auto">
        {error && (
          <p role="alert" className="flex items-center gap-2.5 px-3.5 py-3 rounded-[10px] border border-danger/30 bg-danger/10 text-sm text-danger">
            <AlertCircle size={16} className="shrink-0" />
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <label htmlFor="room-name" className="text-sm font-semibold">Name</label>
            <span className={cn("font-mono text-xs", name.length > 25 ? "text-danger" : "text-muted")}>
              {name.length}/30
            </span>
          </div>
          <div className="relative">
            <span aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[15px] text-signal">#</span>
            <input
              id="room-name"
              type="text"
              required
              maxLength={30}
              value={name}
              onChange={(e) => setName(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
              className="field pl-8"
              placeholder="design-crit"
              autoFocus
            />
          </div>
          <p className="text-xs text-muted">Lowercase, no spaces. At least 3 characters.</p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <label htmlFor="room-description" className="text-sm font-semibold">
              Description <span className="font-normal text-muted">(optional)</span>
            </label>
            <span className="font-mono text-xs text-muted">{description.length}/100</span>
          </div>
          <textarea
            id="room-description"
            value={description}
            maxLength={100}
            onChange={(e) => setDescription(e.target.value)}
            className="field h-24 py-3 resize-none leading-relaxed"
            placeholder="What's this room for?"
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-semibold mb-2">Who can join</legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: false, label: 'Public', hint: 'Anyone can find and join', Icon: Globe },
              { value: true, label: 'Private', hint: 'Invite only', Icon: Lock },
            ].map(({ value, label, hint, Icon }) => (
              <label
                key={label}
                className={cn(
                  "flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors",
                  isPrivate === value ? "border-ink bg-paper" : "border-line hover:border-ink/30"
                )}
              >
                <input
                  type="radio"
                  name="room-privacy"
                  checked={isPrivate === value}
                  onChange={() => setIsPrivate(value)}
                  className="sr-only"
                />
                <Icon size={18} strokeWidth={1.75} className={cn("mt-0.5 shrink-0", isPrivate === value ? "text-signal" : "text-muted")} />
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold">{label}</span>
                  <span className="text-xs text-muted">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="pt-2 flex justify-end gap-2">
          <button type="button" onClick={handleClose} className="btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={isLoading || name.length < 3} className="btn-primary">
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            {isLoading ? 'Creating…' : 'Create room'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
