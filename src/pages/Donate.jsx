import React, { useState, useRef } from "react";
import { useNavigate }              from "react-router-dom";
import { collection, addDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import imageCompression from "browser-image-compression";
import { db }           from "../firebase";
import { useAuth }      from "../context/AuthContext";

const CLOUDINARY_CLOUD_NAME  = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME  || "ccyii4lu";
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "awxh4xgv";

async function uploadToCloudinary(file) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", "anndaan");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  );
  if (!res.ok) throw new Error("Cloudinary upload failed");
  const data = await res.json();
  return data.secure_url;
}

export default function Donate() {
  const { currentUser } = useAuth();
  const navigate        = useNavigate();
  const fileRef         = useRef();

  const [form, setForm] = useState({
    food_name: "",
    quantity:  "",
    address:   "",
    veg_flag:  true,
    expiry_time: "",
  });
  const [photo,      setPhoto]      = useState(null);
  const [preview,    setPreview]    = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors,     setErrors]     = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const captureGeo = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      set("lat", pos.coords.latitude);
      set("lng", pos.coords.longitude);
    });
  };

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    const compressed = await imageCompression(file, {
      maxSizeMB: 0.48,
      maxWidthOrHeight: 1200,
      useWebWorker: true,
    });
    setPhoto(compressed);
  };

  const validate = () => {
    const errs = {};
    if (!form.food_name.trim())  errs.food_name = "Food name is required";
    if (form.food_name.length > 60) errs.food_name = "Max 60 characters";
    if (!form.quantity.trim())   errs.quantity  = "Quantity is required";
    if (!form.expiry_time)       errs.expiry_time = "Expiry time is required";
    else if (new Date(form.expiry_time) <= new Date()) errs.expiry_time = "Expiry must be in the future";
    if (!photo)                  errs.photo = "Please add a photo";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const photo_url = await uploadToCloudinary(photo);

      await addDoc(collection(db, "donations"), {
        donor_id:    currentUser.uid,
        food_name:   form.food_name.trim(),
        photo_url,
        quantity:    form.quantity.trim(),
        address:     form.address.trim(),
        lat:         form.lat || null,
        lng:         form.lng || null,
        veg_flag:    form.veg_flag,
        expiry_time: Timestamp.fromDate(new Date(form.expiry_time)),
        status:      "available",
        reserved_by: null,
        reserved_at: null,
        created_at:  serverTimestamp(),
      });

      navigate("/browse");
    } catch (err) {
      console.error("Donate error:", err);
      alert("Failed to post donation. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-content page-enter max-w-lg mx-auto px-4">
      {/* ── Header ───────────────────────── */}
      <div style={{ paddingTop: "1.25rem", paddingBottom: "1.25rem" }}>
        <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.14em", color: "#F57C00", marginBottom: "0.375rem" }}
           className="uppercase">
          Give back
        </p>
        <h2 className="font-display" style={{ fontSize: "1.875rem", fontWeight: 400, color: "#1A1A1A", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
          Donate Food
        </h2>
        <p style={{ fontSize: "0.875rem", color: "#6B6B6B", marginTop: "0.25rem", fontWeight: 400 }}>
          Share your surplus with the community
        </p>
      </div>

      {/* ── Disclaimer ───────────────────── */}
      <div className="bg-[#FFF8E1] border border-[#FFE082] rounded-xl mb-6" style={{ padding: "1rem" }}>
        <p style={{ fontSize: "0.75rem", color: "#B45309", lineHeight: 1.5 }}>
          <strong style={{ fontWeight: 700 }}>Safety Note:</strong> You are responsible for food safety. Anndaan is a connection platform. Only donate food that is safe to consume.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {/* Photo */}
        <div className="mb-6">
          <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "#1A1A1A", marginBottom: "0.5rem", letterSpacing: "-0.01em" }}>
            Photo <span className="text-red-500">*</span>
          </label>
          <div
            className={`relative w-full rounded-2xl border-2 border-dashed overflow-hidden cursor-pointer transition-all duration-200
              ${errors.photo ? "border-red-300 bg-red-50" : "border-green-200 bg-[#F0F4F0] hover:border-green-400"}`}
            style={{ aspectRatio: "16/10" }}
            onClick={() => fileRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-2 py-8">
                <span className="text-3xl">📷</span>
                <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#2E7D32" }}>Tap to add photo</span>
                <span style={{ fontSize: "0.6875rem", color: "#6B6B6B" }}>Compressed automatically</span>
              </div>
            )}
          </div>
          <input type="file" accept="image/*" capture="environment" ref={fileRef} className="hidden" onChange={handlePhoto} />
          {errors.photo && <p style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "0.375rem" }}>{errors.photo}</p>}
        </div>

        {/* Food name */}
        <Field label={<>Food Name <span className="text-red-500">*</span></>} error={errors.food_name}>
          <input
            className="input-field"
            placeholder="e.g. Dal rice, Biriyani, Veg curry…"
            maxLength={60}
            value={form.food_name}
            onChange={(e) => set("food_name", e.target.value)}
          />
          <p style={{ fontSize: "0.6875rem", color: "#A3A3A3", marginTop: "0.25rem", textAlign: "right" }}>{form.food_name.length}/60</p>
        </Field>

        {/* Quantity */}
        <Field label={<>Quantity <span className="text-red-500">*</span></>} error={errors.quantity}>
          <input
            className="input-field"
            placeholder="e.g. Serves 5, 2kg, 20 rotis…"
            value={form.quantity}
            onChange={(e) => set("quantity", e.target.value)}
          />
        </Field>

        {/* Veg toggle */}
        <div className="mb-6">
          <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "#1A1A1A", marginBottom: "0.5rem", letterSpacing: "-0.01em" }}>
            Food Type
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => set("veg_flag", true)}
              className={`flex-1 rounded-xl border-2 transition-all`}
              style={{
                padding: "0.875rem",
                fontSize: "0.875rem",
                fontWeight: 700,
                borderColor: form.veg_flag ? "#2E7D32" : "#E5E7EB",
                backgroundColor: form.veg_flag ? "#F0F4F0" : "transparent",
                color: form.veg_flag ? "#2E7D32" : "#6B6B6B",
              }}
            >
              ● Vegetarian
            </button>
            <button
              type="button"
              onClick={() => set("veg_flag", false)}
              className={`flex-1 rounded-xl border-2 transition-all`}
              style={{
                padding: "0.875rem",
                fontSize: "0.875rem",
                fontWeight: 700,
                borderColor: !form.veg_flag ? "#EF4444" : "#E5E7EB",
                backgroundColor: !form.veg_flag ? "#FEF2F2" : "transparent",
                color: !form.veg_flag ? "#DC2626" : "#6B6B6B",
              }}
            >
              ● Non-Veg
            </button>
          </div>
        </div>

        {/* Pickup address */}
        <Field label="Pickup Address (optional)" error={errors.address}>
          <div className="relative">
            <input
              className="input-field pr-20"
              placeholder="Street / area / landmark"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              onFocus={captureGeo}
            />
            <button
              type="button"
              onClick={captureGeo}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg hover:bg-[#F0F4F0] transition-colors"
              style={{ fontSize: "0.75rem", fontWeight: 700, color: "#2E7D32", padding: "0.375rem 0.625rem" }}
            >
              📍 Auto
            </button>
          </div>
        </Field>

        {/* Expiry */}
        <Field label={<>Best Before / Expiry <span className="text-red-500">*</span></>} error={errors.expiry_time}>
          <input
            type="datetime-local"
            className="input-field"
            min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
            value={form.expiry_time}
            onChange={(e) => set("expiry_time", e.target.value)}
          />
        </Field>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="btn-donate w-full mt-4 mb-6 flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Posting…
            </>
          ) : (
            "🤲 Post Donation"
          )}
        </button>
      </form>
    </main>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="mb-6">
      <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "#1A1A1A", marginBottom: "0.5rem", letterSpacing: "-0.01em" }}>
        {label}
      </label>
      {children}
      {error && <p style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "0.375rem" }}>{error}</p>}
    </div>
  );
}
