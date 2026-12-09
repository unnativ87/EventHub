import React, { useState, useEffect } from "react";
import Input from "../components/Input.jsx";
import { api } from "../services/api.js";

export default function Participants({ event, onBack }) {
  const [rows, R] = useState([]),
    [q, Q] = useState(""),
    [ticket, T] = useState(""),
    [date, D] = useState(""),
    [error, E] = useState(""),
    [loading, L] = useState(true);
  useEffect(() => {
    api("/events/" + event.id + "/participants")
      .then(R)
      .catch((x) => E(x.message))
      .finally(() => L(false));
  }, [event.id]);
  const filtered = rows.filter(
    (r) =>
      [r.name, r.email, r.phone]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!ticket || r.ticketId === ticket) &&
      (!date || r.registeredAt.startsWith(date)),
  );
  const name = (id) =>
    event.config.tickets.find((t) => t.id === id)?.name || id;
  function csv() {
    const esc = (v) =>
      '"' +
      String(v ?? "")
        .replace(/^[=+\-@\t\r\n]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const lines = [
      ["ID", "Name", "Email", "Phone", "Ticket", "Date", "Answers"],
      ...filtered.map((r) => [
        r.id,
        r.name,
        r.email,
        r.phone,
        name(r.ticketId),
        r.registeredAt,
        r.answers,
      ]),
    ]
      .map((r) => r.map(esc).join(","))
      .join("\r\n");
    const u = URL.createObjectURL(new Blob([lines], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = u;
    a.download = "participants.csv";
    a.click();
    URL.revokeObjectURL(u);
  }
  return (
    <>
      <button className="secondary" onClick={onBack}>
        ← Dashboard
      </button>
      <h2>{event.config.name} · Participants</h2>
      <div className="grid">
        {event.config.tickets.map((t) => (
          <div className="panel" key={t.id}>
            {t.name}: {t.capacity - event.seats[t.id]} registered /{" "}
            {event.seats[t.id]} remaining
          </div>
        ))}
      </div>
      <div className="bar">
        <Input label="Search" value={q} onChange={Q} />
        <label>
          Ticket
          <select value={ticket} onChange={(e) => T(e.target.value)}>
            <option value="">All</option>
            {event.config.tickets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <Input label="Date (UTC)" type="date" value={date} onChange={D} />
        <button onClick={csv}>Export CSV</button>
      </div>
      {error && <p className="error">{error}</p>}
      {loading ? (
        "Loading…"
      ) : !filtered.length ? (
        "No participants found."
      ) : (
        <div className="table">
          <table>
            <thead>
              <tr>
                {["Name", "Email", "Phone", "Ticket", "Details"].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.email}</td>
                  <td>{r.phone}</td>
                  <td>{name(r.ticketId)}</td>
                  <td>
                    <details>
                      <summary>View</summary>
                      <pre>
                        {JSON.stringify(JSON.parse(r.answers), null, 2)}
                      </pre>
                      <small>{r.registeredAt}</small>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
