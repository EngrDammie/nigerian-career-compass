import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { ToastContainer, useToast } from '@/components/shared/Toast'
import { LandingPage } from '@/pages/LandingPage'
import { WAECEntryPage } from '@/pages/WAECEntryPage'
import { PreferencesPage } from '@/pages/PreferencesPage'
import { ResultsPage } from '@/pages/ResultsPage'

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
        <BrowserRouter>
          <PageContainer>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/enter-grades" element={<WAECEntryPage />} />
              <Route path="/preferences" element={<PreferencesPage />} />
              <Route path="/results" element={<ResultsPage />} />
            </Routes>
          </PageContainer>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}

export default App