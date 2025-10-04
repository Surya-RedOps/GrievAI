import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      
      // Initialize theme from system preference or stored value
      initializeTheme: () => {
        const storedTheme = localStorage.getItem('theme');
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        const initialTheme = storedTheme || systemTheme;
        
        set({ theme: initialTheme });
        
        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
          if (!localStorage.getItem('theme')) {
            set({ theme: e.matches ? 'dark' : 'light' });
          }
        });
      },
      
      // Toggle theme
      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: newTheme });
        localStorage.setItem('theme', newTheme);
      },
      
      // Set specific theme
      setTheme: (theme) => {
        set({ theme });
        localStorage.setItem('theme', theme);
      },
      
      // Check if dark mode is active
      isDark: () => get().theme === 'dark',
      
      // Get theme-specific colors
      getColors: () => {
        const { theme } = get();
        
        if (theme === 'dark') {
          return {
            primary: '#3b82f6',
            secondary: '#22c55e',
            accent: '#d946ef',
            background: '#0f172a',
            surface: '#1e293b',
            text: '#f8fafc',
            textSecondary: '#cbd5e1',
            border: '#334155',
            success: '#22c55e',
            warning: '#f59e0b',
            error: '#ef4444',
            info: '#3b82f6'
          };
        }
        
        return {
          primary: '#2563eb',
          secondary: '#16a34a',
          accent: '#c026d3',
          background: '#ffffff',
          surface: '#f8fafc',
          text: '#1f2937',
          textSecondary: '#6b7280',
          border: '#e5e7eb',
          success: '#16a34a',
          warning: '#d97706',
          error: '#dc2626',
          info: '#2563eb'
        };
      }
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({ theme: state.theme })
    }
  )
);