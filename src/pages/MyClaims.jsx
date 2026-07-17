import React, { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { db }       from "../firebase";
import { useAuth }  from "../context/AuthContext";
import StatusBadge  from "../components/StatusBadge";
import CountdownTimer from "../components/CountdownTimer";
import { useNavigate } from "react-router-dom";

export default function MyClaims() {
  const { currentUser } = useAuth();
  const navigate        = useNavigate();
  const [claims,  setClaims]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(
      collection(db, "donations"),
      where("reserved_by", "==", currentUser.uid)
    );
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const ta = a.reserved_at?.toDate?.() || new Date(0);
          const tb = b.reserved_at?.toDate?.() || new Date(0);
          return tb - ta;
        });
      setClaims(docs);
      setLoading(false);
    }, (err) => {
      console.error("MyClaims error:", err);
      setLoading(false);
    });
    return unsub;
  }, [currentUser]);

  const markPickedUp = async (id) => {
    await updateDoc(doc(db, "donations", id), { status: "picked_up" });
  };

  return (
    <main className="page-content page-enter max-w-lg mx-auto px-4">
      {/* ── Header ───────────────────────── */}
      <div style={{ paddingTop: "1.25rem", paddingBottom: "1.25rem" }}>
        <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.14em", color: "#2E7D32", marginBottom: "0.375rem" }}
           className="uppercase">
          Reserved
        </p>
        <h2 className="font-display" style={{ fontSize: "1.875rem", fontWeight: 400, color: "#1A1A1A", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
          My Claims
        </h2>
        <p style={{ fontSize: "0.875rem", color: "#6B6B6B", marginTop: "0.25rem", fontWeight: 400 }}>
          Food you've reserved from the community
        </p>
      </div>

      {/* ── States ───────────────────────── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-28 gap-3">
          <div className="spinner" />
          <p style={{ fontSize: "0.875rem", color: "#A3A3A3", fontWeight: 500 }}>Loading claims…</p>
        </div>
      ) : claims.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="text-5xl mb-5">🙏</div>
          <h3 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#1A1A1A", marginBottom: "0.5rem", letterSpacing: "-0.01em" }}>
            No claims yet
          </h3>
          <p style={{ fontSize: "0.875rem", color: "#6B6B6B", maxWidth: "26ch", lineHeight: 1.6, marginBottom: "1.25rem" }}>
            Browse available food and reserve something!
          </p>
          <button
            onClick={() => navigate("/browse")}
            className="btn-reserve px-8"
          >
            🏠 Browse Food
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 pb-6">
          {claims.map((d) => (
            <div
              key={d.id}
              className="food-card cursor-pointer"
              style={{ padding: "0.75rem", display: "flex", gap: "1rem" }}
              onClick={() => navigate(`/browse/${d.id}`)}
            >
              {/* Thumbnail */}
              <div className="rounded-xl overflow-hidden bg-[#F0F4F0] flex-shrink-0" style={{ width: "5rem", height: "5rem" }}>
                {d.photo_url ? (
                  <img src={d.photo_url} alt={d.food_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">🍱</div>
                )}
              </div>
              {/* Info */}
              <div className="flex-1 min-w-0 flex flex-col justify-center py-1">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="truncate" style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#1A1A1A", letterSpacing: "-0.01em" }}>{d.food_name}</h3>
                  <StatusBadge status={d.status} />
                </div>
                <p style={{ fontSize: "0.8125rem", fontWeight: 500, color: "#6B6B6B", marginBottom: "0.25rem" }}>
                  <span style={{ fontSize: "0.75rem" }}>🍽</span> {d.quantity}
                </p>
                {d.status === "reserved" && (
                  <div className="mt-1">
                    <CountdownTimer expiryTime={d.expiry_time} />
                  </div>
                )}
                {/* Actions / Meta */}
                {d.status === "reserved" && (
                  <button
                    onClick={(e) => { e.stopPropagation(); markPickedUp(d.id); }}
                    className="mt-3 rounded-lg transition-colors inline-block text-left"
                    style={{ padding: "0.375rem 0.625rem", fontSize: "0.75rem", fontWeight: 700, backgroundColor: "#DCFCE7", color: "#166534", alignSelf: "flex-start" }}
                  >
                    ✓ Mark Picked Up
                  </button>
                )}
                {d.status === "picked_up" && (
                  <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "#A3A3A3", marginTop: "0.5rem" }}>
                    ✅ Collected — Thank you!
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
