// Root component: sets up login state, page routes and the navigation bar.
// Style imports
import './App.css';

// Page imports
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu';
import Login from './pages/Login';
import Settings from './pages/Settings';

// Layout and login imports
import NavBar from "./components/layout/NavBar"
import { AuthProvider, useAuth } from "./context/AuthContext";

// Routing imports
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

// ===== Route guards =====
// Shows the page only to logged-in users; others are sent to /login.
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="text-white text-center mt-10">Loading...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// ===== App =====
// Draws the navigation bar and the page that matches the address.
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className='min-h-screen w-full font-mono bg-gray-800 overflow-hidden'>
          <NavBar/>
          <Routes>
            <Route path="/login" element={<Login/>} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard/>
                </ProtectedRoute>
              }
            />

            <Route
              path="/menu"
              element={
                <ProtectedRoute>
                  <Menu/>
                </ProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings/>
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
