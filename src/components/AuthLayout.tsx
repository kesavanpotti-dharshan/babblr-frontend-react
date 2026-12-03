import React from 'react';

interface Props {
  headline: string;
  children: React.ReactNode;
}

const SAMPLE = [
  { initials: 'PR', tint: 'bg-[#E9C9B5] text-[#7A2E12]', name: 'Priya', time: '9:12', text: 'Reconnect is working on staging now.' },
  { initials: 'MB', tint: 'bg-[#CFDCC8] text-[#2E5032]', name: 'Marcus', time: '9:15', text: 'Nice. Merging after lunch.' },
];

/** Split screen used by sign-in and register: ink panel with a live-looking excerpt, form on paper. */
export const AuthLayout: React.FC<Props> = ({ headline, children }) => (
  <div className="min-h-screen flex flex-wrap bg-paper text-ink">
    <section
      aria-hidden="true"
      className="hidden md:flex flex-[1_1_520px] flex-col justify-between gap-14 px-14 py-12 bg-[#191713] text-[#F3F0E8]"
    >
      <div className="font-display font-bold text-[30px] leading-none tracking-[-0.03em]">
        babblr<span className="text-[#EE7A44]">.</span>
      </div>

      <div className="flex flex-col gap-10 max-w-[560px]">
        <p className="font-display font-bold text-[56px] lg:text-[64px] leading-[0.98] tracking-[-0.04em] [text-wrap:balance]">
          {headline}
        </p>

        <div className="flex flex-col gap-4 pt-7 border-t border-[#36322B]">
          {SAMPLE.map((m) => (
            <div key={m.initials} className="flex gap-3">
              <div className={`size-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-semibold ${m.tint}`}>
                {m.initials}
              </div>
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-sm font-semibold">{m.name}</span>
                  <span className="font-mono text-xs text-[#A0998C]">{m.time}</span>
                </div>
                <p className="mt-0.5 text-[15px] leading-normal text-[#CFC8BA]">{m.text}</p>
              </div>
            </div>
          ))}
          <div className="flex items-center gap-2 pl-11 text-[13px] text-[#A0998C]">
            <span className="flex gap-[3px]">
              <span className="typing-dot size-[5px] rounded-full bg-[#A0998C]" />
              <span className="typing-dot size-[5px] rounded-full bg-[#A0998C]" />
              <span className="typing-dot size-[5px] rounded-full bg-[#A0998C]" />
            </span>
            Lena is typing
          </div>
        </div>
      </div>

      <p className="font-mono text-xs text-[#A0998C]">Public rooms · live presence · file sharing</p>
    </section>

    <main className="flex-[1_1_480px] flex items-center justify-center px-6 sm:px-8 py-12">
      <div className="w-full max-w-[380px]">
        <div className="md:hidden mb-10 font-display font-bold text-[28px] leading-none tracking-[-0.03em]">
          babblr<span className="text-signal">.</span>
        </div>
        {children}
      </div>
    </main>
  </div>
);
