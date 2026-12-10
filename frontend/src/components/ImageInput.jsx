import React, { useState } from "react";

export default function ImageInput({ label, value, onChange }) {
  const [error, setError] = useState("");
  return (
    <label>
      {label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const f = e.target.files[0];
          if (!f) return;
          setError("");
          if (!["image/png", "image/jpeg", "image/webp"].includes(f.type)) {
            setError("Choose a PNG, JPEG or WebP image.");
            e.target.value = "";
            return;
          }
          if (f.size > 1024 * 1024) {
            setError("Image must be under 1 MB");
            e.target.value = "";
            return;
          }
          const r = new FileReader();
          r.onload = () => onChange(r.result);
          r.onerror = () => setError("Could not read the image. Try again.");
          r.readAsDataURL(f);
        }}
      />
      {error && <span className="eh-image-error" role="alert">{error}</span>}
      {value && <img className="thumb" src={value} alt={`${label} preview`} />}
    </label>
  );
}
