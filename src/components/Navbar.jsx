import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const tabs = [
  { path: "/browse",       icon: "🏠", label: "Browse"    },
  { path: "/donate",       icon: "➕", label: "Donate"    },
  { path: "/my-donations", icon: "📦", label: "My Gives"  },
  { path: "/my-claims",    icon: "🙏", label: "My Claims" },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <>
      {/* ── Top bar ──────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-lg mx-auto flex items-center justify-between px-4" style={{ height: "56px" }}>

          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <img src="/food-grain.svg" alt="Anndaan" className="w-7 h-7 object-contain" />
            <span style={{ fontSize: "1.0625rem", fontWeight: 800, color: "#1A1A1A", letterSpacing: "-0.02em" }}>
              Anndaan
            </span>
          </div>

          {/* User area */}
          {currentUser && (
            <div className="flex items-center gap-3">
              <img
                src={currentUser.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${currentUser.displayName}`}
                alt="avatar"
                className="w-8 h-8 rounded-full border-2 border-green-100 object-cover"
              />
              <button
                onClick={handleSignOut}
                style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A3A3A3", letterSpacing: "-0.01em" }}
                className="hover:text-red-400 transition-colors"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ── Bottom tab bar ───────────────────────── */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/97 backdrop-blur-md border-t border-gray-100">
        <div className="max-w-lg mx-auto flex" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          {tabs.map((tab) => {
            const active = location.pathname === tab.path;
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className="flex-1 flex flex-col items-center transition-all duration-150"
                style={{ paddingTop: "0.625rem", paddingBottom: "0.5rem", gap: "0.2rem" }}
              >
                <span
                  className="transition-transform duration-150"
                  style={{ fontSize: "1.25rem", transform: active ? "scale(1.12)" : "scale(1)" }}
                >
                  {tab.icon}
                </span>
                <span style={{
                  fontSize: "0.6875rem",
                  fontWeight: active ? 700 : 500,
                  letterSpacing: "0.02em",
                  color: active ? "#2E7D32" : "#A3A3A3",
                  lineHeight: 1,
                }}>
                  {tab.label}
                </span>
                {/* Active indicator */}
                <span
                  className="rounded-full bg-green-600 transition-all duration-200"
                  style={{
                    height: "2px",
                    width: active ? "20px" : "0px",
                    opacity: active ? 1 : 0,
                    marginTop: "1px",
                  }}
                />
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
