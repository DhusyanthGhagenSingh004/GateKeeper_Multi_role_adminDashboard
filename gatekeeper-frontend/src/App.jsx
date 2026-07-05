import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PermissionRoute } from './routes/PermissionRoute';
import { Shell } from './components/layout/Shell';
import { LoginPage } from './pages/LoginPage';
import { ROUTES } from './routes/routes.config.jsx';
import { Toaster } from 'react-hot-toast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Toaster position='top-right' toastOptions={{ duration: 3000 }} />
          <Routes>
            <Route path='/login' element={<LoginPage />} />
            {ROUTES.map(function(route) {
              return (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    <ProtectedRoute>
                      <PermissionRoute resource={route.resource} action={route.action}>
                        <Shell title={route.title}>
                          {route.element}
                        </Shell>
                      </PermissionRoute>
                    </ProtectedRoute>
                  }
                />
              );
            })}
            <Route path='/' element={<Navigate to='/dashboard' replace />} />
            <Route path='*' element={<Navigate to='/dashboard' replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

