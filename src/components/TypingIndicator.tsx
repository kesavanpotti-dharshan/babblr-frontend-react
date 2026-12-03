import React from 'react';
import { TypingIndicator as ITypingIndicator } from '../types';

interface Props {
  typingUsers: ITypingIndicator[];
}

export const TypingIndicator: React.FC<Props> = ({ typingUsers }) => {
  const first = typingUsers[0]?.displayName;
  const rest =
    typingUsers.length === 1
      ? ' is typing'
      : typingUsers.length === 2
        ? <> and <strong className="font-semibold text-ink-2">{typingUsers[1].displayName}</strong> are typing</>
        : ` and ${typingUsers.length - 1} others are typing`;

  return (
    <div aria-live="polite" className="h-[26px] flex items-center gap-2 text-[13px] text-muted">
      {typingUsers.length > 0 && (
        <>
          <span aria-hidden="true" className="flex gap-[3px]">
            <span className="typing-dot size-[5px] rounded-full bg-muted" />
            <span className="typing-dot size-[5px] rounded-full bg-muted" />
            <span className="typing-dot size-[5px] rounded-full bg-muted" />
          </span>
          <span>
            <strong className="font-semibold text-ink-2">{first}</strong>
            {rest}
          </span>
        </>
      )}
    </div>
  );
};
