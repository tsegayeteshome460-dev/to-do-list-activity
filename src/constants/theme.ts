export const palette = {
  light: {
    bg: '#F3F6FC',
    card: '#FFFFFF',
    text: '#0F172A',
    sub: '#64748B',
    primary: '#1D5FF0',
    primarySoft: '#E7EFFE',
    onPrimary: '#FFFFFF',
    border: '#E3E8F2',
    danger: '#EF4444',
    muted: '#94A3B8',
  },
  dark: {
    bg: '#0B1220',
    card: '#151E30',
    text: '#F1F5F9',
    sub: '#94A3B8',
    primary: '#3B82F6',
    primarySoft: '#1B2A4A',
    onPrimary: '#FFFFFF',
    border: '#223049',
    danger: '#F87171',
    muted: '#64748B',
  },
};

export type Colors = typeof palette.light;

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };