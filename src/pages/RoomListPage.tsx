import React from 'react';
import { Menu, Plus, Search, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useRooms } from '../hooks/useRooms';
import { useUIStore } from '../store/useUIStore';
import { ThemeToggle } from '../components/ThemeToggle';

export const RoomListPage: React.FC = () => {
  const { rooms } = useRooms();
  const navigate = useNavigate();
  const { openSidebar, setDiscoverRoomsModalOpen, setCreateRoomModalOpen } = useUIStore();

  return (
    <div className="flex-1 flex flex-col bg-sheet overflow-hidden">
      <header className="h-14 px-4 sm:px-7 flex items-center justify-between shrink-0">
        <button type="button" onClick={openSidebar} aria-label="Open rooms" className="icon-btn lg:hidden -ml-1">
          <Menu size={20} strokeWidth={1.75} />
        </button>
        <span className="lg:hidden font-display font-bold text-xl tracking-[-0.03em]">
          babblr<span className="text-signal">.</span>
        </span>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="max-w-[1040px] mx-auto px-5 sm:px-10 pt-6 sm:pt-10 pb-16">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] leading-none">Your rooms</h1>
              <p className="mt-3 text-base text-muted">Jump back into a conversation, or start a new one.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setDiscoverRoomsModalOpen(true)} className="btn-ghost border border-line">
                <Search size={16} strokeWidth={1.75} />
                Discover rooms
              </button>
              <button type="button" onClick={() => setCreateRoomModalOpen(true)} className="btn-primary pl-3.5">
                <Plus size={18} strokeWidth={2} />
                New room
              </button>
            </div>
          </div>

          {rooms.length > 0 ? (
            <div className="grid gap-3.5 grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))]">
              {rooms.map((room) => (
                <button
                  type="button"
                  key={room.id}
                  onClick={() => navigate(`/rooms/${room.id}`)}
                  className="flex flex-col gap-2.5 min-h-[148px] p-5 pb-[18px] rounded-[14px] border border-line bg-paper text-left hover:border-ink transition-colors"
                >
                  <span className="font-display text-[21px] font-bold tracking-[-0.02em] truncate max-w-full">
                    <span className="text-signal font-medium">#</span>{room.name}
                  </span>
                  <span className="flex-1 text-sm leading-normal text-ink-2 line-clamp-2">
                    {room.description || <span className="text-muted">No description yet.</span>}
                  </span>
                  <span className="flex items-center gap-3.5 font-mono text-xs text-muted">
                    <span>{room.memberCount} {room.memberCount === 1 ? 'member' : 'members'}</span>
                    {room.isPrivate && (
                      <span className="flex items-center gap-1.5">
                        <Lock size={12} strokeWidth={2} />
                        Private
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-20 border-t border-line">
              <h2 className="font-display text-3xl font-bold tracking-[-0.025em]">No rooms yet</h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                Start one for your team, or browse the public rooms other people have opened.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                <button type="button" onClick={() => setCreateRoomModalOpen(true)} className="btn-primary pl-3.5">
                  <Plus size={18} strokeWidth={2} />
                  New room
                </button>
                <button type="button" onClick={() => setDiscoverRoomsModalOpen(true)} className="btn-ghost border border-line">
                  Discover rooms
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
