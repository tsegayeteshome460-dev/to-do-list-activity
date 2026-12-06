import { useColorScheme } from 'react-native';

const light = {
  background: '#f5f5f5',
  card: '#ffffff',
  text: '#1a1a1a',
  subtext: '#666666',
  placeholder: '#999999',
  primary: '#2f80ed',
  onPrimary: '#ffffff',
  success: '#27ae60',
  danger: '#e74c3c',
  warning: '#e67e22',
  muted: '#e0e0e0',
  done: '#999999',
};

const dark: typeof light = {
  background: '#121212',
  card: '#1e1e1e',
  text: '#f2f2f2',
  subtext: '#a0a0a0',
  placeholder: '#777777',
  primary: '#4d94ff',
  onPrimary: '#ffffff',
  success: '#4cd137',
  danger: '#ff6b6b',
  warning: '#f0932b',
  muted: '#333333',
  done: '#6b6b6b',
};

export type Colors = typeof light;

export function useAppTheme(): Colors {
  const scheme = useColorScheme();
  return scheme === 'dark' ? dark : light;
}