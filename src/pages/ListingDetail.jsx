import React, { useEffect, useState } from "react";
import { useParams, useNavigate }      from "react-router-dom";
import { doc, onSnapshot, updateDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db }       from "../firebase";
import { useAuth }  from "../context/AuthContext";
import StatusBadge  from "../components/StatusBadge";
import CountdownTimer from "../components/CountdownTimer";

export default function ListingDetail() {
  const { id }          = useParams();
  const { currentUser } = useAuth();
  const navigate        = useNavigate();

  const [donation,  setDonation]  = useState(null);
  const [contact,   setContact]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [reserving, setReserving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "donations", id), async (snap) => {
      if (!snap.exists()) { navigate("/browse"); return; }
      const data = { id: snap.id, ...snap.data() };

      if (
        data.status === "reserved" &&
        data.reserved_at?.toDate &&
        Date.now() - data.reserved_at.toDate().getTime() > 30 * 60 * 1000
      ) {
        await updateDoc(doc(db, "donations", id), {
          status: "available",
          reserved_by: null,
          reserved_at: null,
        });
        return;
      }

      setDonation(data);
      setLoading(false);

      if (
        data.status === "reserved" &&
        (data.donor_id === currentUser?.uid || data.reserved_by === currentUser?.uid)
      ) {
        const counterpartId = data.donor_id === currentUser.uid ? data.reserved_by : data.donor_id;
        if (counterpartId) {
          const cSnap = await getDoc(doc(db, "users", counterpartId));
          if (cSnap.exists()) setContact(cSnap.data());
        }
      } else {
        setContact(null);
      }
    });
    return unsub;
  }, [id, currentUser]);

  const handleReserve = async () => {
    setReserving(true);
    try {
      await updateDoc(doc(db, "donations", id), {
        status:      "reserved",
        reserved_by: currentUser.uid,
        reserved_at: serverTimestamp(),
      });
    } catch (err) {
      console.error("Reserve error:", err);
      alert("Could not reserve. Please try again.");
    } finally {
      setReserving(false);
    }
  };

  if (loading) {
    return (
      <main className="page-content flex items-center justify-center">
        <div className="spinner" />
      </main>
    );
  }

  if (!donation) return null;

  const isOwn       = donation.donor_id    === currentUser?.uid;
  const isReserver  = donation.reserved_by === currentUser?.uid;
  const canReserve  = !isOwn && donation.status === "available";
  const expiryDate  = donation.expiry_time?.toDate?.() || new Date(donation.expiry_time);
  const isExpired   = expiryDate < new Date();

  return (
    <main className="page-content page-enter max-w-lg mx-auto">
      {/* ── Back Navigation ────────────────── */}
      <button
        onClick={() => navigate("/browse")}
        className="flex items-center gap-1.5 px-4 pt-3 pb-2 hover:opacity-70 transition-opacity"
        style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#2E7D32", letterSpacing: "-0.01em" }}
      >
        <span style={{ fontSize: "1rem", lineHeight: 1 }}>←</span> Back to Browse
      </button>

      {/* ── Hero Image ─────────────────────── */}
      <div className="w-full bg-[#F0F4F0] overflow-hidden" style={{ aspectRatio: "16/10" }}>
        {donation.photo_url ? (
          <img src={donation.photo_url} alt={donation.food_name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-7xl bg-green-50">🍱</div>
        )}
      </div>

      <div style={{ padding: "1.25rem 1rem" }}>
        
        {/* ── Title Area ─────────────────────── */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <h1 
            className="font-display"
            style={{ fontSize: "1.75rem", fontWeight: 400, color: "#1A1A1A", letterSpacing: "-0.02em", lineHeight: 1.15 }}
          >
            {donation.food_name}
          </h1>
          <div className="shrink-0 pt-1">
            <StatusBadge status={isExpired ? "expired" : donation.status} />
          </div>
        </div>

        {/* ── Meta Grid ──────────────────────── */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <InfoTile icon="🍽" label="Quantity"  value={donation.quantity} />
          <InfoTile icon={donation.veg_flag ? "🟢" : "🔴"} label="Type" value={donation.veg_flag ? "Vegetarian" : "Non-Veg"} />
          {donation.address && <InfoTile icon="📍" label="Pickup"  value={donation.address} />}
          
          {/* Expiry Tile */}
          <div className="bg-[#FAFAF7] border border-gray-100 rounded-2xl" style={{ padding: "0.75rem 0.875rem" }}>
            <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.04em", color: "#A3A3A3", textTransform: "uppercase", marginBottom: "0.25rem" }}>
              Expires
            </p>
            {isExpired ? (
              <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#EF4444" }}>Expired</span>
            ) : (
              <CountdownTimer expiryTime={donation.expiry_time} />
            )}
          </div>
        </div>

        {/* ── Contact Card (if reserved) ─────── */}
        {contact && (isOwn || isReserver) && (
          <div className="bg-green-50 border border-green-200 rounded-2xl mb-6" style={{ padding: "1.25rem" }}>
            <p style={{ fontSize: "0.6875rem", fontWeight: 800, color: "#2E7D32", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.75rem" }}>
              {isOwn ? "Reserver's Contact" : "Donor's Contact"}
            </p>
            
            <div className="space-y-1.5 mb-3">
              {contact.name  && <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#1A1A1A" }}>👤 {contact.name}</p>}
              {contact.email && <p style={{ fontSize: "0.875rem", color: "#4B4B4B" }}>✉️ {contact.email}</p>}
              {contact.phone && <p style={{ fontSize: "0.875rem", color: "#4B4B4B" }}>📞 {contact.phone}</p>}
            </div>
            
            <p style={{ fontSize: "0.75rem", color: "#6B6B6B", lineHeight: 1.5, borderTop: "1px solid rgba(46,125,50,0.1)", paddingTop: "0.75rem" }}>
              Please coordinate pickup directly. Mark "Picked Up" once done.
            </p>
          </div>
        )}

        {/* ── Actions ────────────────────────── */}
        {canReserve && !isExpired && (
          <button
            onClick={handleReserve}
            disabled={reserving}
            className="btn-reserve w-full flex items-center justify-center gap-2"
          >
            {reserving ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Reserving…</>
            ) : (
              "🙏 Reserve This"
            )}
          </button>
        )}

        {/* ── Contextual Messages ────────────── */}
        {isOwn && (
          <p className="text-center" style={{ fontSize: "0.8125rem", color: "#A3A3A3", padding: "1rem 0" }}>
            This is your listing — manage it from My Gives.
          </p>
        )}
        {isReserver && donation.status === "reserved" && (
          <div className="text-center bg-[#F0F4F0] rounded-xl" style={{ padding: "1rem", marginTop: "0.5rem" }}>
            <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "#2E7D32", letterSpacing: "-0.01em" }}>
              ✅ You've reserved this.
            </p>
            <p style={{ fontSize: "0.75rem", color: "#4B4B4B", marginTop: "0.25rem" }}>Coordinate pickup above.</p>
          </div>
        )}
        {donation.status !== "available" && !isOwn && !isReserver && (
          <p className="text-center" style={{ fontSize: "0.8125rem", color: "#A3A3A3", padding: "1rem 0" }}>
            This listing is no longer available.
          </p>
        )}
      </div>
    </main>
  );
}

function InfoTile({ icon, label, value }) {
  return (
    <div className="bg-[#FAFAF7] border border-gray-100 rounded-2xl" style={{ padding: "0.75rem 0.875rem" }}>
      <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.04em", color: "#A3A3A3", textTransform: "uppercase", marginBottom: "0.25rem" }}>
        {label}
      </p>
      <p className="flex items-center gap-1.5" style={{ fontSize: "0.875rem", fontWeight: 700, color: "#1A1A1A", letterSpacing: "-0.01em" }}>
        <span style={{ fontSize: "0.8125rem", opacity: 0.8 }}>{icon}</span> {value}
      </p>
    </div>
  );
}
