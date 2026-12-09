import React, { useState } from "react";
import Input from "./Input.jsx";
import { api } from "../services/api.js";
import { today } from "../utils/eventConfig.js";

export default function RegistrationForm({ c, event, preview = false }) {
  const [a, A] = useState({}),
    [ticket, T] = useState(""),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [result, R] = useState(null);
  const set = (k, v) => A((x) => ({ ...x, [k]: v }));
  if (result)
    return (
      <section>
        <h2>Registration confirmed!</h2>
        <p>Registration ID: {result.registrationId}</p>
        <p>
          {result.emailSent
            ? "Confirmation email sent."
            : "Save this ID for your records."}
        </p>
      </section>
    );
  const closed =
    !preview &&
    (event.closed ||
      event.registered >= c.capacity ||
      today() < c.registrationStart ||
      today() > c.registrationEnd);
  return (
    <section>
      <h2>Register for free</h2>
      {closed ? (
        <p>Registration is currently closed.</p>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (preview) return;
            B(true);
            E("");
            try {
              R(
                await api("/public/" + event.slug + "/register", "POST", {
                  ticketId: ticket,
                  answers: a,
                }),
              );
            } catch (x) {
              E(x.message);
            } finally {
              B(false);
            }
          }}
        >
          <label>
            Ticket category
            <select required value={ticket} onChange={(e) => T(e.target.value)}>
              <option value="">Choose ticket</option>
              {c.tickets.map((t) => (
                <option
                  key={t.id}
                  value={t.id}
                  disabled={!preview && !event.seats[t.id]}
                >
                  {t.name} (
                  {preview
                    ? t.capacity
                    : Math.min(
                        event.seats[t.id],
                        c.capacity - event.registered,
                      )}{" "}
                  seats)
                </option>
              ))}
            </select>
          </label>
          {c.fields.map((f) => {
            const opts = f.options || [];
            return (
              <div key={f.id}>
                {f.type === "select" ? (
                  <label>
                    {f.label}
                    <select
                      required={f.required}
                      value={a[f.id] || ""}
                      onChange={(e) => set(f.id, e.target.value)}
                    >
                      <option value="">Choose</option>
                      {opts.map((o, i) => (
                        <option key={i}>{o}</option>
                      ))}
                    </select>
                  </label>
                ) : ["radio", "checkbox"].includes(f.type) ? (
                  <fieldset>
                    <legend>
                      {f.label}
                      {f.required ? " *" : ""}
                    </legend>
                    {opts.map((o, i) => (
                      <label className="inline" key={i}>
                        <input
                          type={f.type}
                          name={f.id}
                          required={f.type === "radio" && f.required}
                          checked={
                            f.type === "radio"
                              ? a[f.id] === o
                              : (a[f.id] || []).includes(o)
                          }
                          onChange={(e) =>
                            set(
                              f.id,
                              f.type === "radio"
                                ? o
                                : e.target.checked
                                  ? [...(a[f.id] || []), o]
                                  : (a[f.id] || []).filter((x) => x !== o),
                            )
                          }
                        />
                        {o}
                      </label>
                    ))}
                  </fieldset>
                ) : (
                  <Input
                    label={f.label + (f.required ? " *" : "")}
                    type={f.type}
                    required={f.required}
                    value={a[f.id]}
                    onChange={(v) => set(f.id, String(v))}
                  />
                )}
              </div>
            );
          })}
          {error && <p className="error">{error}</p>}
          <button disabled={busy || preview}>
            {preview
              ? "Preview only"
              : busy
                ? "Registering…"
                : "Confirm registration"}
          </button>
        </form>
      )}
    </section>
  );
}
