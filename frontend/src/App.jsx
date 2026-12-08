import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import AgentPanel from './pages/AgentPanel';

function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-[#111315] text-[#F5F2EB]">
      <NavBar />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <AppShell>
                  <BookParcelPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/parcels"
            element={
              <ProtectedRoute>
                <AppShell>
                  <MyParcelsPage />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/agent"
            element={
              <ProtectedRoute allowedRoles={['agent', 'admin']}>
                <AppShell>
                  <AgentPanel />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/parcels" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
