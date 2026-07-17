import React from "react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { signInWithGoogle } = useAuth();

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Sign-in error:", err);
      alert("Sign-in failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] flex flex-col">

      {/* ── Hero ─────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 pt-12 pb-6">

        {/* Logo mark */}
        <div className="mb-10 relative">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center shadow-md p-4">
            <img src="/food-grain.svg" alt="Anndaan" className="w-full h-full object-contain" />
          </div>
          <span className="absolute -bottom-2 -right-3 text-2xl select-none">🍱</span>
        </div>

        {/* App label */}
        <p className="text-xs font-bold tracking-[0.18em] uppercase text-green-700 mb-4">
          Anndaan
        </p>

        {/* Hero headline — DM Serif Display */}
        <h1 className="font-display text-center mb-5" style={{ fontSize: "clamp(2.2rem, 8vw, 3rem)", lineHeight: 1.1, letterSpacing: "-0.02em", color: "#1A1A1A", maxWidth: "16ch" }}>
          What's extra for you is&nbsp;
          <span style={{ color: "#2E7D32" }}>everything</span>
          &nbsp;for someone else.
        </h1>

        {/* Sub-copy */}
        <p className="text-center mb-10 leading-relaxed" style={{ fontSize: "0.9375rem", color: "#6B6B6B", maxWidth: "30ch", fontWeight: 400 }}>
          Share surplus food from your home, restaurant, or event — and help neighbors who need it most.
        </p>

        {/* Feature chips */}
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {[
            { icon: "📷", label: "Photo-verified" },
            { icon: "⏱", label: "Expiry tracked" },
            { icon: "🔒", label: "Safe & private" },
          ].map(({ icon, label }) => (
            <span
              key={label}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full border border-gray-200 shadow-sm"
              style={{ fontSize: "0.75rem", fontWeight: 600, color: "#4B4B4B", letterSpacing: "0.01em" }}
            >
              <span>{icon}</span> {label}
            </span>
          ))}
        </div>

        {/* Google sign-in button */}
        <button
          id="google-signin-btn"
          onClick={handleSignIn}
          className="w-full max-w-[320px] flex items-center justify-center gap-3 bg-white border border-gray-200 hover:border-green-400 hover:bg-green-50 active:scale-[0.97] rounded-2xl transition-all duration-200"
          style={{ padding: "0.875rem 1.5rem", boxShadow: "0 2px 12px rgba(0,0,0,0.08)" }}
        >
          {/* Google G */}
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#1A1A1A", letterSpacing: "-0.01em" }}>
            Continue with Google
          </span>
        </button>

        {/* Legal note */}
        <p className="mt-6 text-center leading-relaxed" style={{ fontSize: "0.75rem", color: "#A3A3A3", maxWidth: "32ch" }}>
          By continuing, you agree that donors are responsible for food safety.
        </p>
      </div>

      {/* ── Footer strip ─────────────────── */}
      <div className="py-5 text-center">
        <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.14em", color: "#D1D5DB" }} className="uppercase">
          Made with 💚 for the community
        </p>
      </div>
    </div>
  );
}
