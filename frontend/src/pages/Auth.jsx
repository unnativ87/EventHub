import React, { useState } from "react";
import Input from "../components/Input.jsx";
import ImageInput from "../components/ImageInput.jsx";
import { api } from "../services/api.js";

export default function Auth({ onLogin }) {
  const [signup, S] = useState(false),
    [b, B] = useState({}),
    [error, E] = useState(""),
    [busy, Q] = useState(false);
  const set = (k, v) => B((x) => ({ ...x, [k]: v }));
  return (
    <main className="auth">
      <h1>EventHub</h1>
      <p>Bring people together.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          Q(true);
          E("");
          try {
            onLogin(
              await api("/auth/" + (signup ? "signup" : "login"), "POST", b),
            );
          } catch (x) {
            E(x.message);
          } finally {
            Q(false);
          }
        }}
      >
        <h2>{signup ? "Create organization" : "Organizer login"}</h2>
        {signup && (
          <>
            <Input
              label="Organization name"
              required
              value={b.name}
              onChange={(v) => set("name", v)}
            />
            <Input
              label="Phone"
              value={b.phone}
              onChange={(v) => set("phone", v)}
            />
            <Input
              label="Description"
              type="textarea"
              value={b.description}
              onChange={(v) => set("description", v)}
            />
            <ImageInput
              label="Logo"
              value={b.logo}
              onChange={(v) => set("logo", v)}
            />
          </>
        )}
        <Input
          label="Email"
          type="email"
          required
          value={b.email}
          onChange={(v) => set("email", v)}
        />
        <Input
          label="Password"
          type="password"
          required
          value={b.password}
          onChange={(v) => set("password", v)}
        />
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>
          {busy ? "Please wait…" : signup ? "Sign up" : "Login"}
        </button>
        <button type="button" className="secondary" onClick={() => S(!signup)}>
          {signup ? "Already registered? Login" : "Create an account"}
        </button>
      </form>
    </main>
  );
}
