// Root component: sets up login state, page routes and the navigation bar.

// Page imports
import Play from './pages/Play';
import Menus from './pages/Menus';
import Welcome from './pages/Welcome';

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
// Shows the page only to logged-in users; others are sent to /welcome.
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="mt-10 text-center">Loading...</div>;
  }
  if (!user) {
    return <Navigate to="/welcome" replace />;
  }
  return children;
}

// ===== App =====
// Draws the navigation bar and the page that matches the address.
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className='min-h-screen w-full font-sans bg-latte text-espresso'>
          <NavBar/>
          <Routes>
            <Route path="/welcome" element={<Welcome/>} />

            {/* Old addresses still work */}
            <Route path="/login" element={<Navigate to="/welcome" replace />} />
            <Route path="/menu" element={<Navigate to="/menus" replace />} />
            <Route path="/settings" element={<Navigate to="/" replace />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Play/>
                </ProtectedRoute>
              }
            />

            <Route
              path="/menus"
              element={
                <ProtectedRoute>
                  <Menus/>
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
