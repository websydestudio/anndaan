import React, { useEffect, useState } from "react";

export default function CountdownTimer({ expiryTime }) {
  const [timeLeft, setTimeLeft] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    const update = () => {
      const target = expiryTime?.toDate ? expiryTime.toDate() : new Date(expiryTime);
      const diff   = target - new Date();

      if (diff <= 0) {
        setTimeLeft("Expired");
        return;
      }

      const hrs  = Math.floor(diff / 1000 / 60 / 60);
      const mins = Math.floor((diff / 1000 / 60) % 60);

      if (hrs < 2) setIsUrgent(true);

      if (hrs > 0) {
        setTimeLeft(`${hrs}h ${mins}m left`);
      } else {
        const secs = Math.floor((diff / 1000) % 60);
        setTimeLeft(`${mins}m ${secs}s left`);
      }
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [expiryTime]);

  return (
    <span className={`text-xs font-semibold ${isUrgent ? "text-red-500" : "text-green-600"}`}>
      ⏱ {timeLeft}
    </span>
  );
}
