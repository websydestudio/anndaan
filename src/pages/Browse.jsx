import React, { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import FoodCard from "../components/FoodCard";

export default function Browse() {
  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const q = query(collection(db, "donations"), where("status", "==", "available"));
    const unsub = onSnapshot(q, (snap) => {
      const now = new Date();
      const docs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((d) => {
          const expiry = d.expiry_time?.toDate ? d.expiry_time.toDate() : new Date(d.expiry_time);
          return expiry > now;
        })
        .sort((a, b) => {
          const ta = a.created_at?.toDate?.() || new Date(0);
          const tb = b.created_at?.toDate?.() || new Date(0);
          return tb - ta;
        });
      setDonations(docs);
      setLoading(false);
    }, (err) => {
      console.error("Browse error:", err);
      setLoading(false);
    });
    return unsub;
  }, []);

  return (
    <main className="page-content page-enter max-w-lg mx-auto px-4">

      {/* ── Page header ──────────────────── */}
      <div style={{ paddingTop: "1.25rem", paddingBottom: "1.25rem" }}>
        {/* Eyebrow */}
        <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.14em", color: "#2E7D32", marginBottom: "0.375rem" }}
           className="uppercase">
          Near you
        </p>
        {/* Title */}
        <h2 className="font-display" style={{ fontSize: "1.875rem", fontWeight: 400, color: "#1A1A1A", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
          Available Food
        </h2>
        {/* Subtitle */}
        <p style={{ fontSize: "0.875rem", color: "#6B6B6B", marginTop: "0.25rem", fontWeight: 400 }}>
          Pickup food shared by your neighbors
        </p>
      </div>

      {/* ── States ───────────────────────── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-28 gap-3">
          <div className="spinner" />
          <p style={{ fontSize: "0.875rem", color: "#A3A3A3", fontWeight: 500 }}>Loading listings…</p>
        </div>

      ) : donations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="text-5xl mb-5">🌱</div>
          <h3 style={{ fontSize: "1.125rem", fontWeight: 700, color: "#1A1A1A", marginBottom: "0.5rem", letterSpacing: "-0.01em" }}>
            Nothing here yet
          </h3>
          <p style={{ fontSize: "0.875rem", color: "#6B6B6B", maxWidth: "26ch", lineHeight: 1.6 }}>
            Check back soon — or be the first to donate today's surplus!
          </p>
        </div>

      ) : (
        <>
          {/* Count label */}
          <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "#A3A3A3", marginBottom: "0.875rem", letterSpacing: "0.02em" }}>
            {donations.length} {donations.length === 1 ? "listing" : "listings"} available
          </p>

          {/* Grid */}
          <div className="grid grid-cols-2 pb-6" style={{ gap: "0.875rem" }}>
            {donations.map((d) => (
              <FoodCard key={d.id} donation={d} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
