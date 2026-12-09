import React from "react";

export default function ImageInput({ label, value, onChange }) {
  return (
    <label>
      {label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const f = e.target.files[0];
          if (!f) return;
          if (f.size > 1024 * 1024) {
            alert("Image must be under 1 MB");
            return;
          }
          const r = new FileReader();
          r.onload = () => onChange(r.result);
          r.readAsDataURL(f);
        }}
      />
      {value && <img className="thumb" src={value} />}
    </label>
  );
}
