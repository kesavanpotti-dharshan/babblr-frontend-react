import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, LogOut, Search, X, Lock, UserRound } from 'lucide-react';
import { useRoomStore } from '../store/useRoomStore';
import { useAuthStore } from '../store/useAuthStore';
import { useUIStore } from '../store/useUIStore';
import { usePresence } from '../hooks/usePresence';
import { cn } from '../lib/utils';

import { Avatar } from './Avatar';

export const Sidebar: React.FC = () => {
  const { rooms } = useRoomStore();
  const { user, logout } = useAuthStore();
  // Keeps the presence subscription alive for the whole signed-in session.
  usePresence();
  const { isSidebarOpen, closeSidebar, setCreateRoomModalOpen, setDiscoverRoomsModalOpen, setUserProfileModalOpen } = useUIStore();
  const { id: currentRoomId } = useParams();
  const navigate = useNavigate();

  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 z-50 w-[272px] bg-paper flex flex-col border-r border-line transition-transform duration-300 ease-out lg:relative lg:translate-x-0",
      isSidebarOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="px-5 pt-[22px] pb-[18px] flex items-center justify-between">
        <Link to="/" className="font-display font-bold text-[28px] leading-none tracking-[-0.03em] text-ink">
          babblr<span className="text-signal">.</span>
        </Link>
        <button
          type="button"
          onClick={closeSidebar}
          aria-label="Close sidebar"
          className="icon-btn lg:hidden"
        >
          <X size={20} strokeWidth={1.75} />
        </button>
      </div>

      <div className="px-3.5 pb-[18px]">
        <button
          type="button"
          onClick={() => setDiscoverRoomsModalOpen(true)}
          className="w-full h-10 flex items-center gap-2.5 px-3 rounded-[10px] border border-line bg-sheet text-sm text-muted hover:text-ink hover:border-ink/30 transition-colors"
        >
          <Search size={16} strokeWidth={1.75} />
          <span>Find or discover rooms</span>
        </button>
      </div>

      <div className="pl-[22px] pr-3.5 pb-1.5 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold text-muted">Your rooms</h2>
        <button
          type="button"
          onClick={() => setCreateRoomModalOpen(true)}
          aria-label="New room"
          className="icon-btn size-8 rounded-lg"
        >
          <Plus size={16} strokeWidth={1.75} />
        </button>
      </div>

      <nav aria-label="Rooms" className="flex-1 overflow-y-auto px-2.5 flex flex-col gap-0.5 custom-scrollbar">
        {rooms.map((room) => {
          const isActive = currentRoomId === room.id;
          return (
            <button
              type="button"
              key={room.id}
              onClick={() => navigate(`/rooms/${room.id}`)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                "w-full h-10 shrink-0 flex items-center gap-2.5 px-3 rounded-[9px] text-sm text-left transition-colors",
                isActive
                  ? "bg-sheet text-ink font-semibold ring-1 ring-line"
                  : "text-ink-2 hover:bg-hover"
              )}
            >
              <span className={cn("font-mono text-sm", isActive ? "text-signal" : "text-muted")}>#</span>
              <span className="flex-1 truncate">{room.name}</span>
              {room.isPrivate && <Lock size={12} strokeWidth={2} className="text-muted" aria-label="Private" />}
              <span className="font-mono text-xs font-normal text-muted">{room.memberCount}</span>
            </button>
          );
        })}
        {rooms.length === 0 && (
          <p className="px-3 py-2 text-sm text-muted">No rooms yet.</p>
        )}
      </nav>

      <div className="p-3.5 border-t border-line flex items-center gap-2.5">
        <Avatar
          displayName={user?.displayName}
          senderId={user?.userId || ''}
          email={user?.email}
          className="size-9 text-[13px]"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{user?.displayName}</p>
          <p className="text-xs text-muted truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => setUserProfileModalOpen(true)}
          aria-label="Edit profile"
          className="icon-btn size-9 rounded-lg"
        >
          <UserRound size={18} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={logout}
          aria-label="Log out"
          className="icon-btn size-9 rounded-lg hover:text-danger"
        >
          <LogOut size={18} strokeWidth={1.75} />
        </button>
      </div>
    </aside>
  );
};
