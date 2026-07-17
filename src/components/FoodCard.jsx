import React from "react";
import { useNavigate } from "react-router-dom";
import CountdownTimer from "./CountdownTimer";

export default function FoodCard({ donation }) {
  const navigate = useNavigate();
  const { id, food_name, photo_url, quantity, veg_flag, expiry_time, address, donor_name } = donation;

  return (
    <div
      className="food-card cursor-pointer"
      onClick={() => navigate(`/browse/${id}`)}
    >
      {/* Photo */}
      <div className="relative overflow-hidden" style={{ aspectRatio: "4/3", background: "#F0F4F0" }}>
        {photo_url ? (
          <img
            src={photo_url}
            alt={food_name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl bg-green-50">
            🍱
          </div>
        )}

        {/* Veg badge */}
        <div className="absolute top-2 left-2">
          <span className={veg_flag ? "badge-veg" : "badge-nonveg"}>
            {veg_flag ? "● Veg" : "● Non-Veg"}
          </span>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "0.75rem 0.875rem 0.875rem" }}>

        {/* Food name — most prominent */}
        <h3
          className="line-clamp-1 mb-1"
          style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#1A1A1A", letterSpacing: "-0.01em", lineHeight: 1.3 }}
        >
          {food_name}
        </h3>

        {/* Quantity */}
        <p
          className="flex items-center gap-1 mb-1.5"
          style={{ fontSize: "0.8125rem", fontWeight: 500, color: "#6B6B6B" }}
        >
          <span style={{ fontSize: "0.75rem" }}>🍽</span>
          {quantity}
        </p>

        {/* Location */}
        {address && (
          <p
            className="truncate mb-2 flex items-center gap-1"
            style={{ fontSize: "0.75rem", fontWeight: 400, color: "#A3A3A3" }}
          >
            <span style={{ fontSize: "0.7rem" }}>📍</span>
            {address}
          </p>
        )}

        {/* Countdown */}
        <CountdownTimer expiryTime={expiry_time} />
      </div>
    </div>
  );
}
