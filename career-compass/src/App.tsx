import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { ToastContainer, useToast } from '@/components/shared/Toast'
import { LandingPage } from '@/pages/LandingPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function ToastProvider({ children }: { children: ReactNode }) {
  const { toasts, closeToast } = useToast()
  return (
    <>
      {children}
      <ToastContainer toasts={toasts} onClose={closeToast} />
    </>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <PageContainer>
          <LandingPage />
        </PageContainer>
      </ToastProvider>
    </QueryClientProvider>
  )
}

export default App