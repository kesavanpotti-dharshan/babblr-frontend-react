import React, { useEffect, useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { useRooms } from '../hooks/useRooms';
import { Room } from '../types';
import { useNavigate } from 'react-router-dom';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const DiscoverRoomsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { discoverRooms, joinRoom, rooms: joinedRooms } = useRooms();
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchDiscoverable = async () => {
    setIsLoading(true);
    try {
      const data = await discoverRooms();
      setAvailableRooms(data);
    } catch (err: any) {
      console.error(err);
      setError(err.userMessage || 'Failed to discover rooms');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setError(null);
      fetchDiscoverable();
    }
  }, [isOpen]);

  const handleJoin = async (room: Room) => {
    setJoiningId(room.id);
    setError(null);
    try {
      await joinRoom(room);
      onClose();
      navigate(`/rooms/${room.id}`);
    } catch (err: any) {
      console.error(err);
      setError(err.userMessage || 'Failed to join room');
    } finally {
      setJoiningId(null);
    }
  };

  const filteredRooms = availableRooms.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) || 
    r.description.toLowerCase().includes(search.toLowerCase())
  );

  const isJoined = (roomId: string) => joinedRooms.some(r => r.id === roomId);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Discover rooms"
      description="Public rooms anyone can join."
      className="max-w-2xl"
    >
      <div className="px-6 py-4 border-b border-line">
        {error && (
          <p role="alert" className="mb-3 px-3.5 py-3 rounded-[10px] border border-danger/30 bg-danger/10 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="relative">
          <label htmlFor="discover-search" className="sr-only">Search public rooms</label>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={16} strokeWidth={1.75} />
          <input
            id="discover-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or description"
            className="field h-11 pl-10 bg-paper"
            autoFocus
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-6">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center gap-3 text-sm text-muted" role="status">
            <Loader2 className="animate-spin" size={20} />
            Loading rooms…
          </div>
        ) : filteredRooms.length > 0 ? (
          <ul className="divide-y divide-line">
            {filteredRooms.map((room) => {
              const joined = isJoined(room.id);
              return (
                <li key={room.id} className="py-4 flex items-center gap-5">
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold truncate">
                      <span className="font-mono font-normal text-muted mr-0.5">#</span>{room.name}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-2 line-clamp-1">
                      {room.description || <span className="text-muted">No description yet.</span>}
                    </p>
                  </div>
                  <span className="hidden sm:block w-[100px] font-mono text-xs text-muted">
                    {room.memberCount} {room.memberCount === 1 ? 'member' : 'members'}
                  </span>
                  {joined ? (
                    <span className="h-10 px-4 shrink-0 inline-flex items-center text-sm font-semibold text-muted">Joined</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleJoin(room)}
                      disabled={joiningId === room.id}
                      aria-label={`Join ${room.name}`}
                      className="h-10 min-w-[72px] px-4 shrink-0 inline-flex items-center justify-center rounded-[10px] border border-ink text-sm font-semibold text-ink hover:bg-ink hover:text-sheet transition-colors disabled:opacity-50"
                    >
                      {joiningId === room.id ? <Loader2 className="animate-spin" size={16} /> : 'Join'}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="py-20 text-center">
            <p className="text-[15px] font-semibold">No rooms found</p>
            <p className="mt-1 text-sm text-muted">
              {search ? 'Try a different search.' : 'Nobody has opened a public room yet.'}
            </p>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
