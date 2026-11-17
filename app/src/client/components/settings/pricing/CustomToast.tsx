import React, { useEffect, useState } from "react";

const CustomToast = ({
  message,
  type = "success",
  duration = 3000,
}: {
  message: string;
  type: string;
  duration: number;
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) {
    return null;
  }

  const bgColor =
    type === "success"
      ? "bg-green-600"
      : type === "error"
        ? "bg-red-600"
        : "bg-gray-800";

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-2 text-white shadow-lg ${bgColor}`}>
      {message}
    </div>
  );
};

export default CustomToast;
