import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster, toast } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { registerAuthFailureHandler } from '@/services/api/httpClient';
import { useAuthStore } from '@/stores/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const clearSession = useAuthStore((s) => s.clearSession);

  useEffect(() => {
    registerAuthFailureHandler((status, message) => {
      if (status === 401) {
        clearSession(message);
        toast.error('Session expired or unauthorized. Please sign in again.');
      } else if (status === 403) {
        toast.error(message || 'Access denied by server security policy.');
      }
    });
  }, [clearSession]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={200}>
        {children}
        <Toaster richColors position="top-right" closeButton />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
