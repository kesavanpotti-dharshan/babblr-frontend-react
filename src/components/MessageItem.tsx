import React, { useState } from 'react';
import { format } from 'date-fns';
import { Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Message } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { useChatStore } from '../store/useChatStore';
import { usePresence } from '../hooks/usePresence';
import { messagesApi } from '../services/api';
import { cn } from '../lib/utils';
import { Avatar } from './Avatar';
import { ConfirmModal } from './ConfirmModal';

interface Props {
  message: Message;
  roomId: string;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
}

export const MessageItem: React.FC<Props> = ({
  message,
  roomId,
  isFirstInGroup = true,
  isLastInGroup = true
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const isOwn = message.senderId === currentUser?.userId;
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { isUserOnline } = usePresence();
  const isOnline = isUserOnline(message.senderId);

  const { updateMessage, deleteMessage: localDeleteMessage } = useChatStore();

  const handleEdit = async () => {
    if (!editContent.trim() || editContent === message.content) {
      setIsEditing(false);
      return;
    }
    try {
      const response = await messagesApi.editMessage(message.messageId, editContent);
      const updatedMessage = response.data as any;
      updateMessage(roomId, message.messageId, editContent, updatedMessage.editedAt || new Date().toISOString());
      setIsEditing(false);
    } catch (err: any) {
      console.error('Failed to edit message:', err.userMessage || err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await messagesApi.deleteMessage(message.messageId);
      localDeleteMessage(roomId, message.messageId);
    } catch (err: any) {
      console.error('Failed to delete message:', err.userMessage || err.message);
    }
  };

  const displayName = message.senderDisplayName || message.senderName;
  const time = format(new Date(message.sentAt), 'h:mm a');
  const fileMatch = message.content.match(/^\[File\] (.*) — (.*)$/);

  const renderEditor = () => (
    <div className="flex flex-col gap-2 w-full min-w-[260px] max-w-[560px]">
      <label htmlFor={`edit-${message.messageId}`} className="sr-only">Edit message</label>
      <textarea
        id={`edit-${message.messageId}`}
        value={editContent}
        onChange={(e) => setEditContent(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setIsEditing(false)}
        className="field h-auto min-h-[84px] py-3 resize-none leading-relaxed"
        autoFocus
      />
      <div className="flex justify-end gap-1">
        <button type="button" onClick={() => setIsEditing(false)} className="btn-ghost h-9 px-3 text-sm">
          Cancel
        </button>
        <button type="button" onClick={handleEdit} className="btn-primary h-9 px-3.5 text-sm">
          Save
        </button>
      </div>
    </div>
  );

  const renderFile = (fileName: string, fileUrl: string) => {
    const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);
    const ext = fileName.split('.').pop()?.toUpperCase().slice(0, 4) || 'FILE';

    if (isImage) {
      return (
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block max-w-sm rounded-xl overflow-hidden border border-line"
        >
          <img
            src={fileUrl}
            alt={fileName}
            className="w-full h-auto max-h-80 object-cover"
            referrerPolicy="no-referrer"
          />
        </a>
      );
    }

    return (
      <a
        href={fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 max-w-full py-2.5 pl-2.5 pr-3.5 rounded-xl border border-line bg-paper text-ink hover:border-ink/30 transition-colors"
      >
        <span className="w-10 h-11 shrink-0 rounded-md bg-sheet border border-line flex items-end justify-center pb-1.5 font-mono text-[10px] font-medium text-signal">
          {ext}
        </span>
        <span className="flex flex-col gap-0.5 min-w-0">
          <span className="text-sm font-semibold truncate">{fileName}</span>
          <span className="text-xs text-muted">Open attachment</span>
        </span>
        <ArrowUpRight size={16} strokeWidth={1.75} className="shrink-0 text-muted" />
      </a>
    );
  };

  if (message.isDeleted) {
    return (
      <p className={cn("mt-1.5 text-sm italic text-muted", isOwn ? "text-right" : "pl-12")}>
        {isOwn ? 'You deleted a message' : `${displayName} deleted a message`}
      </p>
    );
  }

  const ownActions = isOwn && !isEditing && (
    <div className="flex items-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
      <button
        type="button"
        onClick={() => setIsEditing(true)}
        aria-label="Edit message"
        className="icon-btn size-8 rounded-lg"
      >
        <Pencil size={14} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        onClick={() => setIsDeleteModalOpen(true)}
        aria-label="Delete message"
        className="icon-btn size-8 rounded-lg hover:text-danger"
      >
        <Trash2 size={14} strokeWidth={1.75} />
      </button>
    </div>
  );

  const confirm = (
    <ConfirmModal
      isOpen={isDeleteModalOpen}
      onClose={() => setIsDeleteModalOpen(false)}
      onConfirm={handleDelete}
      title="Delete message?"
      message="It will show as deleted for everyone in the room. This can't be undone."
      confirmText="Delete"
      variant="danger"
    />
  );

  // Own messages: right-aligned ink bubbles.
  if (isOwn) {
    const radius = isFirstInGroup && isLastInGroup
      ? 'rounded-[16px_16px_4px_16px]'
      : isFirstInGroup
        ? 'rounded-[16px_16px_4px_16px]'
        : isLastInGroup
          ? 'rounded-[16px_4px_16px_16px]'
          : 'rounded-[16px_4px_4px_16px]';

    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn("group flex flex-col items-end", isFirstInGroup ? "pt-[18px]" : "pt-1")}
      >
        <div className="flex items-center gap-1 max-w-full">
          {ownActions}
          {isEditing ? renderEditor() : fileMatch ? (
            renderFile(fileMatch[1], fileMatch[2])
          ) : (
            <p className={cn(
              "m-0 max-w-[min(560px,80vw)] px-3.5 py-2.5 bg-own text-on-own text-[15px] leading-normal whitespace-pre-wrap break-words",
              radius
            )}>
              {message.content}
            </p>
          )}
        </div>
        {isLastInGroup && !isEditing && (
          <span className="mt-[5px] font-mono text-[11px] text-muted">
            {time}{message.editedAt && ' · edited'}
          </span>
        )}
        {confirm}
      </motion.div>
    );
  }

  // Everyone else: transcript rows — avatar, name, time, text.
  const body = fileMatch ? (
    <div className="mt-1">{renderFile(fileMatch[1], fileMatch[2])}</div>
  ) : (
    <p className="m-0 text-[15px] leading-[1.55] text-ink-2 whitespace-pre-wrap break-words [text-wrap:pretty]">
      {message.content}
      {message.editedAt && <span className="ml-1.5 font-mono text-[11px] text-muted">(edited)</span>}
    </p>
  );

  if (!isFirstInGroup) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="group relative mt-1 pl-12"
      >
        <span className="absolute left-0 top-[3px] w-9 text-center font-mono text-[10px] text-muted opacity-0 group-hover:opacity-100 transition-opacity">
          {format(new Date(message.sentAt), 'h:mm')}
        </span>
        {body}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 pt-[18px]"
    >
      <div className="relative shrink-0">
        <Avatar displayName={displayName} senderId={message.senderId} className="size-9 text-[13px]" />
        {isOnline && (
          <span
            title="Online"
            className="absolute -right-[3px] -bottom-[3px] size-2.5 rounded-full bg-live ring-2 ring-sheet"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2.5">
          <span className="text-sm font-semibold text-ink">{displayName}</span>
          <span className="font-mono text-xs text-muted">{time}</span>
        </div>
        <div className="mt-[3px]">{body}</div>
      </div>
    </motion.div>
  );
};
