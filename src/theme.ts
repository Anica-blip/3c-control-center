// 3C Control Centre - one theme file (inline-style side)
// =======================================================
// The same values as src/theme.css. Components that use inline styles import
// { theme } from './theme'; components that use classes use the CSS variables.
// Change a colour in BOTH files.
//
// Designed and Built with ❤️ by Claude (Anthropic) × Chef Anica · 3C Thread To Success™ Cooking Lab 🧪👨‍🍳

import type { CSSProperties } from 'react';

export const theme = {
  colors: {
    bg: '#0a0416',
    sidebar: 'rgba(10, 4, 22, 0.85)',
    card: 'rgba(255, 255, 255, 0.04)',
    cardBorder: 'rgba(255, 255, 255, 0.08)',
    cardHover: 'rgba(123, 63, 228, 0.10)',
    cardHoverBorder: 'rgba(0, 212, 200, 0.25)',
    text: '#f0eaf8',
    text2: '#c8b8e8',
    text3: '#8878a8',
    purple: '#7b3fe4',
    purpleLight: '#c084fc',
    btnBg: 'rgba(123, 63, 228, 0.15)',
    btnBorder: 'rgba(155, 89, 182, 0.40)',
    btnBgHover: 'rgba(123, 63, 228, 0.28)',
    btnBorderHover: 'rgba(155, 89, 182, 0.65)',
    teal: '#00d4c8',
    gold: '#c9a84c',
    ok: '#10b981',
    warn: '#f59e0b',
    bad: '#ef4444',
  },
  radius: '12px',
  radiusSm: '8px',
  font: "'Open Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  fontLabel: "'Raleway', 'Open Sans', ui-sans-serif, system-ui, sans-serif",
} as const;

// Ready-made style objects for the shared look
export const card: CSSProperties = {
  background: theme.colors.card,
  border: `1px solid ${theme.colors.cardBorder}`,
  borderRadius: theme.radius,
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  color: theme.colors.text,
};

export const button: CSSProperties = {
  background: theme.colors.btnBg,
  border: `1px solid ${theme.colors.btnBorder}`,
  color: theme.colors.purpleLight,
  borderRadius: theme.radiusSm,
  padding: '8px 16px',
  fontFamily: theme.font,
  fontSize: '14px',
  cursor: 'pointer',
  transition: 'background 0.2s, border-color 0.2s',
};

export const buttonHover: CSSProperties = {
  background: theme.colors.btnBgHover,
  border: `1px solid ${theme.colors.btnBorderHover}`,
};

// Transparent tab (sidebar): normal and active
export const tab: CSSProperties = {
  background: 'transparent',
  border: '1px solid transparent',
  color: theme.colors.text2,
  borderRadius: theme.radiusSm,
  fontFamily: theme.font,
};

export const tabActive: CSSProperties = {
  background: theme.colors.btnBg,
  border: `1px solid ${theme.colors.btnBorder}`,
  borderLeft: `3px solid ${theme.colors.teal}`,
  color: theme.colors.text,
};
