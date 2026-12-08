import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import BookParcelPage from './pages/BookParcelPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyParcelsPage from './pages/MyParcelsPage.jsx';

const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="app-main">
            <Suspense
              fallback={
                <div className="page-container">
                  <div className="card loading-state">Loading agent tools…</div>
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<LoginPage />} />
                <Route
                  path="/book"
                  element={
                    <ProtectedRoute>
                      <BookParcelPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-parcels"
                  element={
                    <ProtectedRoute>
                      <MyParcelsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/agent"
                  element={
                    <ProtectedRoute requiredRole="agent">
                      <AgentPanel />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
