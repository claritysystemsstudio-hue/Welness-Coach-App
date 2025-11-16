export type AppTheme = {
  name: 'light' | 'dark';
  colors: {
    primary: string;
    background: string;
    card: string;
    text: string;
    border: string;
    muted: string;
    gradient: string[];
    buttonText: string;
  };
};

export const lightTheme: AppTheme = {
  name: 'light',
  colors: {
    primary: '#4CAF50',
    background: '#F6FAF7',
    card: '#FFFFFF',
    text: '#0C1A0C',
    border: '#E4E9E7',
    muted: '#6B7A6B',
    gradient: ['#E6F7EE', '#F6FAF7'],
    buttonText: '#0C1A0C',
  },
};

export const darkTheme: AppTheme = {
  name: 'dark',
  colors: {
    primary: '#4CAF50',
    background: '#0C1210',
    card: '#121A16',
    text: '#ECF4EF',
    border: '#28332D',
    muted: '#90A498',
    gradient: ['#0C1210', '#121A16'],
    buttonText: '#ECF4EF',
  },
};