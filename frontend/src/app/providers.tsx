import type { ReactNode } from 'react';
import { AuthProvider } from '@contexts/AuthContext';

interface ProvidersProps {
  children: ReactNode;
}

/**
 * Global providers wrapper.
 * Provides AuthContext and application global state.
 */
export default function Providers({ children }: ProvidersProps) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
