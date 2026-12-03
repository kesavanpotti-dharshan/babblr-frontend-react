import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SendHorizontal, Loader2, LogOut, Menu, Search, X, Paperclip } from 'lucide-react';
import { useChat } from '../hooks/useChat';
import { useChatStore } from '../store/useChatStore';
import { useRoomStore } from '../store/useRoomStore';
import { useRooms } from '../hooks/useRooms';
import { useUIStore } from '../store/useUIStore';
import { usePresence } from '../hooks/usePresence';
import { roomsApi, messagesApi, authApi, uploadsApi } from '../services/api';
import { MessageItem } from '../components/MessageItem';
import { TypingIndicator } from '../components/TypingIndicator';
import { cn } from '../lib/utils';
import { Message } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';
import { Toast, ToastType } from '../components/Toast';

import { ThemeToggle } from '../components/ThemeToggle';

export const ChatRoomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: ToastType; isVisible: boolean }>({
    message: '',
    type: 'info',
    isVisible: false
  });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ message, type, isVisible: true });
  };
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Message[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { currentRoom, setCurrentRoom } = useRoomStore();
  const { messages: allMessages, typingUsers: allTypingUsers, setOnlineUsers } = useChatStore();
  const { onlineCount } = usePresence();
  const { sendMessage, startTyping, stopTyping } = useChat(id);
  const { leaveRoom } = useRooms();
  const { openSidebar } = useUIStore();
  
  const messages = allMessages[id!] || [];
  const typingUsers = allTypingUsers[id!] || [];
  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    if (!id) return;

    const fetchRoomData = async () => {
      setIsLoading(true);
      try {
        const [roomRes, messagesRes] = await Promise.all([
          roomsApi.getRoom(id),
          messagesApi.getRoomMessages(id, 1, 20),
        ]);
        setCurrentRoom(roomRes.data);
        const data = messagesRes.data;
        useChatStore.getState().setMessages(id, data.messages.reverse());
        setPage(1);
        setHasMore(data.pagination.hasMore);
      } catch (err: any) {
        console.error(err);
        showToast(err.userMessage || 'Failed to load room data', 'error');
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoomData();
  }, [id]);

  useEffect(() => {
    if (scrollRef.current && !isSearching) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typingUsers, isSearching]);

  // Search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    
    setIsSearchLoading(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await messagesApi.searchMessages(id!, searchQuery);
        setSearchResults(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearchLoading(false);
      }
    }, 500);

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery, id]);

  const scrollToMessage = (messageId: string) => {
    const element = document.getElementById(`message-${messageId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('ring-2', 'ring-signal', 'ring-offset-4', 'ring-offset-sheet');
      setTimeout(() => {
        element.classList.remove('ring-2', 'ring-signal', 'ring-offset-4', 'ring-offset-sheet');
      }, 2000);
    }
    setIsSearching(false);
    setSearchQuery('');
  };

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      showToast('File is too large. Max size is 10MB.', 'error');
      return;
    }

    // Validate file type (images and PDFs)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Only images and PDFs are allowed.', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const res = await uploadsApi.uploadFile(file, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(progress);
      });

      const fileUrl = res.data.url;
      const messageContent = `[File] ${file.name} — ${fileUrl}`;
      await sendMessage(messageContent);
    } catch (err: any) {
      console.error(err);
      showToast(err.userMessage || 'Failed to upload file.', 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    try {
      await sendMessage(message);
      setMessage('');
      stopTyping();
      isTypingRef.current = false;
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTyping = () => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      startTyping();
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
      isTypingRef.current = false;
    }, 2000);
  };

  const handleLeave = async () => {
    if (!id) return;
    setIsLeaving(true);
    try {
      await leaveRoom(id);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      showToast(err.userMessage || 'Failed to leave room.', 'error');
    } finally {
      setIsLeaving(false);
    }
  };

  const loadMore = async () => {
    if (!id || !hasMore || loadingMore) return;
    const nextPage = page + 1;
    setLoadingMore(true);

    const scrollContainer = scrollRef.current;
    const previousScrollHeight = scrollContainer?.scrollHeight || 0;

    try {
      const res = await messagesApi.getRoomMessages(id, nextPage, 20);
      const data = res.data;
      
      setHasMore(data.pagination.hasMore);
      useChatStore.getState().setMessages(id, [...data.messages.reverse(), ...messages]);
      setPage(nextPage);

      // Maintain scroll position
      setTimeout(() => {
        if (scrollContainer) {
          const newScrollHeight = scrollContainer.scrollHeight;
          scrollContainer.scrollTop = newScrollHeight - previousScrollHeight;
        }
      }, 0);
    } catch (err: any) {
      console.error(err);
      showToast(err.userMessage || 'Failed to load more messages', 'error');
    } finally {
      setLoadingMore(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-sheet" role="status" aria-label="Loading room">
        <Loader2 className="size-6 text-muted animate-spin" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-sheet relative overflow-hidden lg:border-l-0">
      <header className="px-4 sm:px-7 pt-4 pb-3.5 border-b border-line flex items-center gap-3 shrink-0 z-20 bg-sheet">
        <button
          type="button"
          onClick={openSidebar}
          aria-label="Open rooms"
          className="icon-btn lg:hidden -ml-1"
        >
          <Menu size={20} strokeWidth={1.75} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] leading-tight truncate">
            <span className="text-signal font-medium">#</span>{currentRoom?.name}
          </h1>
          <div className="mt-1 flex items-center gap-3 flex-wrap text-[13px] text-muted">
            {currentRoom?.description && (
              <span className="hidden md:inline truncate max-w-[420px]">{currentRoom.description}</span>
            )}
            <span className="flex items-center gap-3 font-mono text-xs">
              <span>{currentRoom?.memberCount} members</span>
              <span className="flex items-center gap-1.5 text-live">
                <span className="size-[7px] rounded-full bg-live" />
                {onlineCount} online
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsSearching(!isSearching)}
            aria-label="Search messages"
            aria-pressed={isSearching}
            className={cn("icon-btn", isSearching && "bg-hover text-ink")}
          >
            <Search size={18} strokeWidth={1.75} />
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsLeaveModalOpen(true)}
            disabled={isLeaving}
            aria-label="Leave room"
            className="icon-btn hover:text-danger"
          >
            {isLeaving ? <Loader2 className="animate-spin" size={18} /> : <LogOut size={18} strokeWidth={1.75} />}
          </button>
        </div>
      </header>

      {/* Search */}
      {isSearching && (
        <div className="absolute top-[76px] left-0 right-0 z-30 bg-sheet border-b border-line px-4 sm:px-7 py-4 shadow-[0_12px_24px_-16px_rgba(25,23,19,0.25)]">
          <div className="max-w-[820px] mx-auto relative">
            <label htmlFor="message-search" className="sr-only">Search messages in this room</label>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={16} strokeWidth={1.75} />
            <input
              id="message-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search #${currentRoom?.name ?? ''}`}
              autoFocus
              className="field h-11 pl-10 pr-11 bg-paper"
              onKeyDown={(e) => e.key === 'Escape' && setIsSearching(false)}
            />
            <button
              type="button"
              onClick={() => setIsSearching(false)}
              aria-label="Close search"
              className="icon-btn size-9 absolute right-1 top-1/2 -translate-y-1/2"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          </div>

          {searchQuery && (
            <div className="max-w-[820px] mx-auto mt-3 max-h-[40vh] overflow-y-auto custom-scrollbar rounded-xl border border-line divide-y divide-line bg-paper">
              {isSearchLoading ? (
                <div className="p-8 flex justify-center" role="status" aria-label="Searching">
                  <Loader2 className="animate-spin text-muted" size={20} />
                </div>
              ) : searchResults.length > 0 ? (
                searchResults.map((res) => (
                  <button
                    type="button"
                    key={res.messageId}
                    onClick={() => scrollToMessage(res.messageId)}
                    className="w-full px-4 py-3 text-left hover:bg-hover transition-colors flex flex-col gap-1"
                  >
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="text-sm font-semibold">{res.senderDisplayName || res.senderName}</span>
                      <span className="font-mono text-xs text-muted">{new Date(res.sentAt).toLocaleDateString()}</span>
                    </span>
                    <span className="text-sm text-ink-2 line-clamp-2 leading-relaxed">{res.content}</span>
                  </button>
                ))
              ) : (
                <p className="p-8 text-center text-sm text-muted">No messages match “{searchQuery}”.</p>
              )}
            </div>
          )}
        </div>
      )}

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 sm:px-7 pt-2 pb-3 custom-scrollbar scroll-smooth relative"
      >
        <div className="max-w-[820px] mx-auto flex flex-col">
          {hasMore ? (
            <div className="flex justify-center py-5">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="btn-ghost h-9 px-3.5 text-sm border border-line"
              >
                {loadingMore && <Loader2 size={14} className="animate-spin" />}
                {loadingMore ? 'Loading…' : 'Load earlier messages'}
              </button>
            </div>
          ) : messages.length > 0 ? (
            <div className="flex items-center gap-3.5 pt-6 pb-1">
              <span className="flex-1 h-px bg-line" />
              <span className="font-mono text-xs text-muted">Start of #{currentRoom?.name}</span>
              <span className="flex-1 h-px bg-line" />
            </div>
          ) : null}

          {messages.length === 0 && (
            <div className="py-24 text-center">
              <p className="font-display text-3xl font-bold tracking-[-0.02em]">
                <span className="text-signal font-medium">#</span>{currentRoom?.name}
              </p>
              <p className="mt-2 text-[15px] text-muted">No messages yet. Say hello.</p>
            </div>
          )}

          {messages.map((msg, index) => {
            const prevMsg = messages[index - 1];
            const nextMsg = messages[index + 1];

            const isFirstInGroup = !prevMsg ||
              prevMsg.senderId !== msg.senderId ||
              prevMsg.isDeleted ||
              new Date(msg.sentAt).getTime() - new Date(prevMsg.sentAt).getTime() > 5 * 60 * 1000;

            const isLastInGroup = !nextMsg ||
              nextMsg.senderId !== msg.senderId ||
              nextMsg.isDeleted ||
              new Date(nextMsg.sentAt).getTime() - new Date(msg.sentAt).getTime() > 5 * 60 * 1000;

            return (
              <div key={msg.messageId} id={`message-${msg.messageId}`} className="rounded-lg">
                <MessageItem
                  message={msg}
                  roomId={id!}
                  isFirstInGroup={isFirstInGroup}
                  isLastInGroup={isLastInGroup}
                />
              </div>
            );
          })}
          <div className="h-4" />
        </div>
      </div>

      <div className="px-4 sm:px-7 pb-[22px] bg-sheet">
        <div className="max-w-[820px] mx-auto">
          <TypingIndicator typingUsers={typingUsers} />

          {isUploading && (
            <div className="mb-2.5" role="status">
              <div className="flex items-center justify-between mb-1.5 text-xs text-muted">
                <span>Uploading file…</span>
                <span className="font-mono">{uploadProgress}%</span>
              </div>
              <div className="h-1 w-full bg-line rounded-full overflow-hidden">
                <div
                  className="h-full bg-signal transition-[width] duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-center gap-1.5 p-1.5 rounded-[14px] border border-line bg-paper focus-within:border-ink/40 transition-colors"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*,application/pdf"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              aria-label="Attach an image or PDF"
              className="icon-btn size-11 shrink-0"
            >
              <Paperclip size={19} strokeWidth={1.75} />
            </button>
            <label htmlFor="composer" className="sr-only">Message #{currentRoom?.name}</label>
            <input
              id="composer"
              type="text"
              autoComplete="off"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                handleTyping();
              }}
              placeholder={`Message #${currentRoom?.name ?? ''}`}
              className="flex-1 min-w-0 h-11 bg-transparent border-0 outline-none focus-visible:outline-none text-[15px] text-ink"
            />
            <button
              type="submit"
              disabled={!message.trim() || isUploading}
              aria-label="Send message"
              className="size-11 shrink-0 rounded-[10px] flex items-center justify-center bg-signal text-on-signal transition-[filter,opacity] hover:brightness-110 disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <SendHorizontal size={18} strokeWidth={2} />
            </button>
          </form>
        </div>
      </div>

      <ConfirmModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        onConfirm={handleLeave}
        title={`Leave #${currentRoom?.name ?? 'room'}?`}
        message="You'll stop getting messages from this room. You can join again from Discover."
        confirmText="Leave room"
        variant="danger"
      />

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
};
