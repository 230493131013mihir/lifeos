import { Routes, Route } from "react-router-dom";
import { useAuthBootstrap } from "./hooks/useAuth.js";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import VerifyOtp from "./pages/VerifyOtp.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Tasks from "./pages/Tasks.jsx";
import Notes from "./pages/Notes.jsx";
import Habits from "./pages/Habits.jsx";
import Expenses from "./pages/Expenses.jsx";
import Vault from "./pages/Vault.jsx";
import Journal from "./pages/Journal.jsx";
import Admin from "./pages/Admin.jsx";

function AppShell({ children }) {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 min-h-screen">
        <Navbar />
        {children}
      </div>
    </div>
  );
}

function ShellRoute({ children }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}

export default function App() {
  const ready = useAuthBootstrap();

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted font-mono text-sm">
        Loading LifeOS AI...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route path="/" element={<ShellRoute><Dashboard /></ShellRoute>} />
      <Route path="/tasks" element={<ShellRoute><Tasks /></ShellRoute>} />
      <Route path="/notes" element={<ShellRoute><Notes /></ShellRoute>} />
      <Route path="/habits" element={<ShellRoute><Habits /></ShellRoute>} />
      <Route path="/expenses" element={<ShellRoute><Expenses /></ShellRoute>} />
      <Route path="/vault" element={<ShellRoute><Vault /></ShellRoute>} />
      <Route path="/journal" element={<ShellRoute><Journal /></ShellRoute>} />
      <Route path="/admin" element={<ShellRoute><Admin /></ShellRoute>} />
    </Routes>
  );
}
