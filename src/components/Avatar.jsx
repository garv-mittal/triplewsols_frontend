import { UserRound } from "lucide-react";

export function Avatar({ name, small = false }) {
  const colors = ["sage", "clay", "sky", "sand"];
  const initial = name?.charAt(0).toUpperCase();
  const color = initial
    ? colors[initial.charCodeAt(0) % colors.length]
    : "sage";
  return (
    <span
      aria-hidden="true"
      className={`avatar ${color}${small ? " small" : ""}`}
    >
      {initial || <UserRound size={18} />}
    </span>
  );
}
