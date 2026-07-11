import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../store/slices/authSlice.js";
import { authApi } from "../api/authApi.js";

export default function Navbar() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await authApi.logout();
    } catch {
      /* ignore network errors on logout */
    }
    dispatch(logout());
    navigate("/login");
  }

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-line">
      <div className="font-mono text-xs text-muted">
        {new Date().toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">{user?.name}</span>
        <div className="w-8 h-8 rounded-full bg-panel2 border border-line flex items-center justify-center text-xs font-semibold">
          {user?.name?.[0]?.toUpperCase() || "U"}
        </div>
        <button onClick={handleLogout} className="btn-ghost !py-1.5 !px-3 text-xs">
          Log out
        </button>
      </div>
    </header>
  );
}
