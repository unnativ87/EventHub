import React, { useState } from "react";
import Input from "../components/Input.jsx";
import ImageInput from "../components/ImageInput.jsx";
import { api } from "../services/api.js";

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [body, setBody] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (key, value) =>
    setBody((previous) => ({
      ...previous,
      [key]: value,
    }));

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await api(
        "/auth/" + (signup ? "signup" : "login"),
        "POST",
        body,
      );

      onLogin(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="brand-icon">E</span>
          EventHub
        </div>

        <div className="auth-hero-content">
          <span className="hero-eyebrow">YOUR EVENT MANAGEMENT WORKSPACE</span>

          <h1>
            Great events.
            <br />
            Effortless management.
          </h1>

          <p>
            Create memorable experiences, publish beautiful event pages and
            manage every registration from one powerful workspace.
          </p>

          <div className="hero-features">
            {[
              "Create and customize your events",
              "Publish your own registration pages",
              "Manage participants and export reports",
            ].map((feature) => (
              <div key={feature}>
                <span aria-hidden="true">✓</span>
                {feature}
              </div>
            ))}
          </div>
        </div>

        <small>EventHub · Event Management Platform</small>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-container">
          <span className="auth-kicker">ORGANIZER PORTAL</span>

          <h1>{signup ? "Create your workspace" : "Welcome back"}</h1>

          <p>
            {signup
              ? "Start creating and managing your events."
              : "Sign in to manage your events and registrations."}
          </p>

          <form onSubmit={submit}>
            {signup && (
              <>
                <Input
                  label="Organization name"
                  required
                  value={body.name}
                  onChange={(v) => set("name", v)}
                />

                <Input
                  label="Phone"
                  type="tel"
                  value={body.phone}
                  onChange={(v) => set("phone", v)}
                />

                <Input
                  label="Description"
                  type="textarea"
                  value={body.description}
                  onChange={(v) => set("description", v)}
                />

                <ImageInput
                  label="Organization logo"
                  value={body.logo}
                  onChange={(v) => set("logo", v)}
                />
              </>
            )}

            <Input
              label="Email address"
              type="email"
              required
              value={body.email}
              onChange={(v) => set("email", v)}
            />

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              required
              value={body.password}
              onChange={(v) => set("password", v)}
            />

            <label className="inline">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Show password
            </label>

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button className="auth-submit" disabled={busy} type="submit">
              {busy ? "Please wait..." : signup ? "Create account" : "Sign in"}
            </button>
          </form>

          <div className="auth-switch">
            {signup ? "Already have an account?" : "New to EventHub?"}

            <button
              className="text-button"
              disabled={busy}
              onClick={() => {
                setSignup(!signup);
                setError("");
                setShowPassword(false);
              }}
            >
              {signup ? "Sign in" : "Create an account"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
