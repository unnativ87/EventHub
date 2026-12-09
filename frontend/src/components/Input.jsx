import React from "react";

export default function Input({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}) {
  return (
    <label>
      {label}
      {type === "textarea" ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          onChange={(e) =>
            onChange(
              type === "number" ? Number(e.target.value) : e.target.value,
            )
          }
          required={required}
        />
      )}
    </label>
  );
}
