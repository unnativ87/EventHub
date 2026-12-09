import React, { useState } from "react";
import Input from "../components/Input.jsx";
import ImageInput from "../components/ImageInput.jsx";
import Landing from "../components/Landing.jsx";
import RegistrationForm from "../components/RegistrationForm.jsx";
import { api } from "../services/api.js";
import { uid, initial } from "../utils/eventConfig.js";

export default function Editor({ event, onSave, onBack }) {
  const [c, C] = useState(event?.config || initial),
    [tab, T] = useState(0),
    [busy, B] = useState(false),
    [error, E] = useState("");
  const set = (k, v) => C((x) => ({ ...x, [k]: v }));
  const edit = (k, i, p) =>
    set(
      k,
      c[k].map((x, j) => (j === i ? { ...x, ...p } : x)),
    );
  const remove = (k, i) =>
    set(
      k,
      c[k].filter((_, j) => j !== i),
    );
  const move = (i, d) => {
    let a = [...c.sections];
    if (i + d < 0 || i + d >= a.length) return;
    [a[i], a[i + d]] = [a[i + d], a[i]];
    set("sections", a);
  };
  return (
    <>
      <div className="bar">
        <button className="secondary" onClick={onBack}>
          ← Dashboard
        </button>
        <h2>{event ? "Edit event" : "Create event"}</h2>
      </div>
      <nav>
        {[
          "Details",
          "Landing builder",
          "Form builder",
          "Tickets",
          "Preview",
        ].map((x, i) => (
          <button
            key={x}
            className={tab === i ? "" : "secondary"}
            onClick={() => T(i)}
          >
            {x}
          </button>
        ))}
      </nav>
      <div className="panel">
        {tab === 0 && (
          <div className="grid">
            {[
              ["name", "Event name"],
              ["description", "Description", "textarea"],
              ["category", "Category"],
              ["date", "Event date", "date"],
              ["startTime", "Start time", "time"],
              ["endTime", "End time", "time"],
              ["venue", "Venue / online link"],
              ["organizer", "Organizer"],
              ["contact", "Contact"],
            ].map(([k, l, t]) => (
              <Input
                key={k}
                label={l}
                type={t}
                value={c[k]}
                onChange={(v) => set(k, v)}
              />
            ))}
            <label>
              Mode
              <select
                value={c.mode}
                onChange={(e) => set("mode", e.target.value)}
              >
                <option>Offline</option>
                <option>Online</option>
              </select>
            </label>
            <ImageInput
              label="Banner"
              value={c.banner}
              onChange={(v) => set("banner", v)}
            />
            <ImageInput
              label="Logo"
              value={c.logo}
              onChange={(v) => set("logo", v)}
            />
          </div>
        )}
        {tab === 1 && (
          <>
            <div className="grid">
              <Input
                label="Heading"
                value={c.heading}
                onChange={(v) => set("heading", v)}
              />
              <Input
                label="Highlights"
                value={c.highlights}
                onChange={(v) => set("highlights", v)}
              />
              <Input
                label="Theme color"
                type="color"
                value={c.color}
                onChange={(v) => set("color", v)}
              />
              <label>
                Font
                <select
                  value={c.font}
                  onChange={(e) => set("font", e.target.value)}
                >
                  {["Arial", "Georgia", "Verdana", "Tahoma"].map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
            </div>
            {c.sections.map((s, i) => (
              <div className="item" key={s.id}>
                <Input
                  label="Section title"
                  value={s.title}
                  onChange={(v) => edit("sections", i, { title: v })}
                />
                <Input
                  label="Content"
                  type="textarea"
                  value={s.body}
                  onChange={(v) => edit("sections", i, { body: v })}
                />
                <ImageInput
                  label="Section image"
                  value={s.image}
                  onChange={(v) => edit("sections", i, { image: v })}
                />
                <button onClick={() => move(i, -1)}>↑</button>{" "}
                <button onClick={() => move(i, 1)}>↓</button>{" "}
                <button
                  className="danger"
                  onClick={() => remove("sections", i)}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              onClick={() =>
                set("sections", [
                  ...c.sections,
                  { id: uid(), title: "New section", body: "" },
                ])
              }
            >
              + Section
            </button>
          </>
        )}
        {tab === 2 && (
          <>
            {c.fields.map((f, i) => (
              <div className="item" key={f.id}>
                <Input
                  label="Field label"
                  value={f.label}
                  onChange={(v) => edit("fields", i, { label: v })}
                />
                <label>
                  Type
                  <select
                    disabled={i < 3}
                    value={f.type}
                    onChange={(e) =>
                      edit("fields", i, { type: e.target.value })
                    }
                  >
                    {[
                      "text",
                      "textarea",
                      "email",
                      "tel",
                      "number",
                      "select",
                      "radio",
                      "checkbox",
                      "date",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="inline">
                  <input
                    type="checkbox"
                    checked={f.required}
                    disabled={i < 3}
                    onChange={(e) =>
                      edit("fields", i, { required: e.target.checked })
                    }
                  />{" "}
                  Required
                </label>
                {["select", "radio", "checkbox"].includes(f.type) && (
                  <Input
                    label="Options (comma separated)"
                    value={(f.options || []).join(",")}
                    onChange={(v) =>
                      edit("fields", i, { options: v.split(",") })
                    }
                  />
                )}
                {i >= 3 && (
                  <button
                    className="danger"
                    onClick={() => remove("fields", i)}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() =>
                set("fields", [
                  ...c.fields,
                  {
                    id: uid(),
                    label: "New field",
                    type: "text",
                    required: false,
                  },
                ])
              }
            >
              + Field
            </button>
          </>
        )}
        {tab === 3 && (
          <>
            <div className="grid">
              <Input
                label="Maximum registrations"
                type="number"
                value={c.capacity}
                onChange={(v) => set("capacity", v)}
              />
              <Input
                label="Registration start"
                type="date"
                value={c.registrationStart}
                onChange={(v) => set("registrationStart", v)}
              />
              <Input
                label="Registration end"
                type="date"
                value={c.registrationEnd}
                onChange={(v) => set("registrationEnd", v)}
              />
            </div>
            {c.tickets.map((t, i) => (
              <div className="item" key={t.id}>
                <Input
                  label="Ticket category"
                  value={t.name}
                  onChange={(v) => edit("tickets", i, { name: v })}
                />
                <Input
                  label="Quantity"
                  type="number"
                  value={t.capacity}
                  onChange={(v) => edit("tickets", i, { capacity: v })}
                />
                <button className="danger" onClick={() => remove("tickets", i)}>
                  Remove
                </button>
              </div>
            ))}
            <button
              onClick={() =>
                set("tickets", [
                  ...c.tickets,
                  { id: uid(), name: "New ticket", capacity: 20 },
                ])
              }
            >
              + Ticket
            </button>
          </>
        )}
        {tab === 4 && (
          <Landing c={c}>
            <RegistrationForm c={c} preview />
          </Landing>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="bar">
        <button
          disabled={busy}
          onClick={async () => {
            B(true);
            E("");
            try {
              await api(
                "/events" + (event ? "/" + event.id : ""),
                event ? "PUT" : "POST",
                c,
              );
              onSave();
            } catch (x) {
              E(x.message);
            } finally {
              B(false);
            }
          }}
        >
          {busy ? "Saving…" : "Save event"}
        </button>
        {tab < 4 && (
          <button className="secondary" onClick={() => T(tab + 1)}>
            Next →
          </button>
        )}
      </div>
    </>
  );
}
