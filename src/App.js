// src/App.js
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import AuthPage from "./pages/AuthPage";
import TrackerPage from "./pages/TrackerPage";

function AppInner() {
  const { currentUser } = useAuth();
  return currentUser ? <TrackerPage /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
