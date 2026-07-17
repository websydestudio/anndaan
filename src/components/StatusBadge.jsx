import React from "react";

const STATUS_MAP = {
  available:  { label: "Available",  cls: "bg-green-100 text-green-800 border-green-200" },
  reserved:   { label: "Reserved",   cls: "bg-orange-100 text-orange-700 border-orange-200" },
  picked_up:  { label: "Picked Up",  cls: "bg-gray-100 text-gray-600 border-gray-200" },
  cancelled:  { label: "Cancelled",  cls: "bg-red-100 text-red-600 border-red-200" },
  expired:    { label: "Expired",    cls: "bg-red-50 text-red-400 border-red-100" },
};

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || STATUS_MAP.available;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${config.cls}`}>
      {config.label}
    </span>
  );
}
