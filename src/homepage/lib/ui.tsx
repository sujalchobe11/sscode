import { createContext, useContext, useEffect, useId, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../utils/cn';

export type Panel =
  | { kind: 'menu' | 'refunds' | 'intern' }
  | { kind: 'brief'; service?: number; quote?: boolean; reference?: string }
  | { kind: 'application'; role: number }
  | { kind: 'study'; id: string }
  | { kind: 'checkout'; tier?: number; app?: boolean; advance?: boolean };

export const PanelContext = createContext<(next: Panel | null) => void>(() => {});
export const usePanel = () => useContext(PanelContext);

export function focusStep(node: HTMLHeadingElement | null) {
  if (node) {
    node.closest('.sheet-scroll')?.scrollTo(0, 0);
    node.focus({ preventScroll: true });
  }
}

export function formatINR(n: number, decimals = 0) {
  return `\u20b9${n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <svg viewBox="0 0 60 34" fill="currentColor" aria-hidden="true">
        <path d="M34.8 2H14.1a9.4 9.4 0 0 0 0 18.8h7a1.9 1.9 0 0 1 0 3.8H5L0 32h21.6a9.4 9.4 0 0 0 0-18.8h-7a1.9 1.9 0 0 1 0-3.8h15.2z" />
        <path d="M60 2H42.2a9.4 9.4 0 0 0 0 18.8H46a1.9 1.9 0 0 1 0 3.8H33.5A12.7 12.7 0 0 1 29.8 32h16.6a9.4 9.4 0 0 0 0-18.8h-3.7a1.9 1.9 0 0 1 0-3.8H55z" />
      </svg>
      <span className="wordmark-text">
        <span className="wordmark-strong">Sift</span>span<span className="wordmark-dot">.</span>
      </span>
    </span>
  );
}

export function ProjectButton({ className }: { className?: string }) {
  const show = usePanel();
  return (
    <button type="button" className={cn('action', className)} onClick={() => show({ kind: 'brief' })}>
      Start a Project <ArrowUpRight aria-hidden size={18} />
    </button>
  );
}

export function Index({ text, number }: { text: string; number: string }) {
  return (
    <div className="section-index mono">
      <span>{number}</span>
      {text}
    </div>
  );
}

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  // Server-rendered HTML cannot know the media preference. Render it at rest,
  // then enable the scroll reveal on the client only when motion is welcome.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ y: 24 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: '90px' }}
      transition={{ ease: [0.18, 0.77, 0.23, 1], duration: 0.6 }}
    >
      {children}
    </motion.div>
  );
}

export function Tracks({
  items,
  name,
  active,
  change,
  children,
  className,
  heading,
}: {
  name: string;
  items: string[];
  active: number;
  change: (index: number) => void;
  children: ReactNode;
  className?: string;
  heading?: ReactNode;
}) {
  const id = useId();
  return (
    <Tabs.Root
      className={cn('tracks', className)}
      value={String(active)}
      onValueChange={(value) => change(Number(value))}
    >
      <div className={heading ? 'chapter-heading' : undefined}>
        {heading}
        <Tabs.List aria-label={name} className="track-list">
          {items.map((item, i) => (
            <Tabs.Trigger key={item} value={String(i)}>
              {i === active && (
                <motion.span
                  aria-hidden
                  className="track-ink"
                  layoutId={id}
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                />
              )}
              <span className="relative">{item}</span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </div>
      {items.map((item, i) => (
        <Tabs.Content forceMount key={item} value={String(i)} hidden={i !== active} tabIndex={-1}>
          {i === active && children}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
