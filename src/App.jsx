import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vendors from './pages/Vendors';
import Servers from './pages/Servers';
import Users from './pages/Users';
import PlaceholderPage from './pages/PlaceholderPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/vendors" element={<Vendors />} />
                    <Route path="/servers" element={<Servers />} />
                    <Route
                      path="/vulnerabilities"
                      element={<PlaceholderPage title="Vulnerability Tracker" />}
                    />
                    <Route
                      path="/dependencies"
                      element={<PlaceholderPage title="Dependency Map" />}
                    />
                    <Route
                      path="/simulator"
                      element={<PlaceholderPage title="Attack Impact Simulator" />}
                    />
                    <Route
                      path="/alerts"
                      element={<PlaceholderPage title="Security Alerts" />}
                    />
                    <Route
                      path="/risk-analysis"
                      element={<PlaceholderPage title="Risk Analysis" />}
                    />
                    <Route
                      path="/reports"
                      element={<PlaceholderPage title="Reports" />}
                    />
                    <Route
                      path="/case-studies"
                      element={<PlaceholderPage title="Case Studies" />}
                    />
                    <Route
                      path="/users"
                      element={
                        <AdminRoute>
                          <Users />
                        </AdminRoute>
                      }
                    />
                    <Route
                      path="/settings"
                      element={
                        <AdminRoute>
                          <PlaceholderPage title="Settings" adminOnly />
                        </AdminRoute>
                      }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
