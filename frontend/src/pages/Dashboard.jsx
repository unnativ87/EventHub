import React, { useState, useEffect } from "react";
import Editor from "./Editor.jsx";
import Participants from "./Participants.jsx";
import { api } from "../services/api.js";
import { today } from "../utils/eventConfig.js";

export default function Dashboard({ logout }) {
  const [events, setEvents] = useState([]);
  const [recent, setRecent] = useState([]);
  const [mode, setMode] = useState("list");
  const [page, setPage] = useState("overview");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);

  const organization = sessionStorage.getItem("name") || "Organization";

  async function load() {
    setLoading(true);
    setError("");

    try {
      const all = await api("/events");
      setEvents(all);

      const lists = await Promise.allSettled(
        all.map(async (event) => {
          const rows = await api(`/events/${event.id}/participants`);

          return rows.map((row) => ({
            ...row,
            eventName: event.config.name,
          }));
        }),
      );

      setRecent(
        lists
          .filter((item) => item.status === "fulfilled")
          .flatMap((item) => item.value)
          .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt)),
      );

      if (lists.some((item) => item.status === "rejected")) {
        setError("Some participant data could not be loaded.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function navigate(nextPage) {
    setPage(nextPage);
    setMode("list");
    setMenuOpen(false);
    setNotice("");
  }

  function createEvent() {
    setSelected(null);
    setMode("edit");
    setMenuOpen(false);
    setNotice("");
  }

  function back() {
    setMode("list");
    load();
  }

  async function action(event, operation) {
    if (busy) return;

    if (
      operation === "delete" &&
      !confirm("Delete this event and all its registrations?")
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await api(`/events/${event.id}/${operation}`, "POST");

      await load();
      setNotice("Event updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function copyLink(event) {
    const url = window.location.origin + "/event/" + event.slug;

    try {
      await navigator.clipboard.writeText(url);
      setNotice("Public event link copied.");
    } catch {
      window.prompt("Copy this event link:", url);
    }
  }

  const activeEvents = events.filter(
    (event) => event.published && !event.closed && event.config.date >= today(),
  ).length;

  const totalRegistrations = events.reduce(
    (total, event) => total + event.registered,
    0,
  );

  const filtered = events.filter((event) => {
    const matchesSearch = [
      event.config.name,
      event.config.category,
      event.config.venue,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "published" && event.published) ||
      (filter === "draft" && !event.published) ||
      (filter === "closed" && event.closed) ||
      (filter === "upcoming" && event.config.date >= today()) ||
      (filter === "past" && event.config.date < today());

    return matchesSearch && matchesFilter;
  });

  function renderEvent(event) {
    const config = event.config;
    const capacity = Number(config.capacity) || 0;
    const percent = capacity
      ? Math.min(100, (event.registered / capacity) * 100)
      : 0;

    return (
      <article className="modern-event" key={event.id}>
        {config.banner && (
          <img
            className="event-cover"
            src={config.banner}
            alt={`${config.name} banner`}
          />
        )}

        <div className="event-content">
          <div className="event-heading">
            <div>
              <small className="event-category">
                {config.category || "General event"}
              </small>
              <h3>{config.name}</h3>
            </div>

            <div className="status-group">
              <span
                className={`status ${event.published ? "published" : "draft"}`}
              >
                {event.published ? "Published" : "Draft"}
              </span>

              <span className={`status ${event.closed ? "closed" : "open"}`}>
                {event.closed ? "Closed" : "Open"}
              </span>
            </div>
          </div>

          <p className="event-description">
            {config.description || "No description added."}
          </p>

          <div className="event-meta">
            <span>{config.date}</span>
            <span>{config.mode}</span>
            <span>{config.venue || "Venue not specified"}</span>
          </div>

          <div className="capacity-label">
            <span>Registrations</span>
            <strong>
              {event.registered} / {capacity}
            </strong>
          </div>

          <progress
            className="capacity-progress"
            value={percent}
            max="100"
            aria-label="Registration capacity"
          />

          <div className="event-actions">
            <button
              onClick={() => {
                setSelected(event);
                setMode("edit");
              }}
            >
              Edit event
            </button>

            <button
              className="secondary"
              onClick={() => {
                setSelected(event);
                setMode("participants");
              }}
            >
              Participants
            </button>

            <button
              className="secondary"
              disabled={busy}
              onClick={() =>
                action(event, event.published ? "unpublish" : "publish")
              }
            >
              {event.published ? "Unpublish" : "Publish"}
            </button>

            <button
              className="secondary"
              disabled={busy}
              onClick={() => action(event, event.closed ? "reopen" : "close")}
            >
              {event.closed ? "Reopen" : "Close registrations"}
            </button>

            {event.published && (
              <>
                <button className="secondary" onClick={() => copyLink(event)}>
                  Copy link
                </button>

                <a
                  href={`/event/${event.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Public page ↗
                </a>
              </>
            )}

            <button
              className="danger"
              disabled={busy}
              onClick={() => action(event, "delete")}
            >
              Delete
            </button>
          </div>
        </div>
      </article>
    );
  }

  function renderRegistrations(limit) {
    const rows = limit ? recent.slice(0, limit) : recent;

    return (
      <section className="registration-panel">
        <div className="section-heading">
          <h2>{limit ? "Recent registrations" : "All registrations"}</h2>

          {limit && (
            <button
              className="secondary"
              onClick={() => navigate("registrations")}
            >
              View all
            </button>
          )}
        </div>

        {!rows.length ? (
          <div className="empty-state">No registrations yet.</div>
        ) : (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Email</th>
                  <th>Event</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="participant-name">
                        <span className="avatar">
                          {(row.name || "?").charAt(0).toUpperCase()}
                        </span>
                        <strong>{row.name}</strong>
                      </div>
                    </td>
                    <td>{row.email}</td>
                    <td>{row.eventName}</td>
                    <td>{row.registeredAt.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="workspace">
      <aside className={`sidebar ${menuOpen ? "expanded" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-icon">E</span>
          <strong>EventHub</strong>

          <button
            className="mobile-menu"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
        </div>

        <div className="sidebar-content">
          <small className="sidebar-label">WORKSPACE</small>

          {[
            ["overview", "▦", "Overview"],
            ["events", "▣", "My events"],
            ["registrations", "☷", "Registrations"],
          ].map(([key, icon, label]) => (
            <button
              key={key}
              className={`side-link ${
                page === key && mode === "list" ? "active" : ""
              }`}
              onClick={() => navigate(key)}
            >
              <span aria-hidden="true">{icon}</span>
              {label}
            </button>
          ))}

          <button
            className={`side-link ${
              mode === "edit" && !selected ? "active" : ""
            }`}
            onClick={createEvent}
          >
            <span aria-hidden="true">＋</span>
            Create event
          </button>

          <div className="sidebar-account">
            <span className="avatar">
              {organization.charAt(0).toUpperCase()}
            </span>

            <div>
              <strong>{organization}</strong>
              <small>Organizer account</small>
            </div>
          </div>

          <button className="side-link" onClick={logout}>
            <span aria-hidden="true">↪</span>
            Logout
          </button>
        </div>
      </aside>

      <div className="workspace-body">
        <header className="workspace-header">
          <span>Workspace / {mode === "list" ? page : mode}</span>
          <strong>{organization}</strong>
        </header>

        <main className="workspace-main">
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {notice && (
            <p className="success-message" role="status">
              {notice}
              <button className="secondary" onClick={() => setNotice("")}>
                Dismiss
              </button>
            </p>
          )}

          {mode === "edit" ? (
            <Editor
              key={selected?.id || "new"}
              event={selected}
              onSave={back}
              onBack={back}
            />
          ) : mode === "participants" ? (
            <Participants event={selected} onBack={back} />
          ) : (
            <>
              <div className="section-heading page-heading">
                <div>
                  <h1>
                    {page === "overview"
                      ? "Welcome back!"
                      : page === "events"
                        ? "My events"
                        : "Registrations"}
                  </h1>
                  <p>Manage your events and bring people together.</p>
                </div>

                <button onClick={createEvent}>+ Create event</button>
              </div>

              {page === "overview" && (
                <div className="grid stats">
                  {[
                    ["Total events", events.length],
                    ["Active events", activeEvents],
                    ["Registrations", totalRegistrations],
                  ].map(([label, value]) => (
                    <div className="panel" key={label}>
                      {label}
                      <h1>{loading ? "—" : value}</h1>
                    </div>
                  ))}
                </div>
              )}

              {loading ? (
                <div className="empty-state" role="status">
                  Loading your workspace...
                </div>
              ) : (
                <>
                  {page !== "registrations" && (
                    <section>
                      <div className="section-heading">
                        <h2>Your events</h2>
                        <span>{filtered.length} events</span>
                      </div>

                      <div className="event-filters">
                        <input
                          aria-label="Search events"
                          placeholder="Search events..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                          aria-label="Filter events"
                          value={filter}
                          onChange={(e) => setFilter(e.target.value)}
                        >
                          <option value="all">All events</option>
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                          <option value="closed">Closed</option>
                          <option value="upcoming">Upcoming</option>
                          <option value="past">Past events</option>
                        </select>
                      </div>

                      {filtered.length ? (
                        <div className="event-list">
                          {filtered.map(renderEvent)}
                        </div>
                      ) : (
                        <div className="empty-state">
                          <h3>No events found</h3>
                          <p>Create an event or change your filters.</p>
                          <button onClick={createEvent}>Create event</button>
                        </div>
                      )}
                    </section>
                  )}

                  {page !== "events" &&
                    renderRegistrations(page === "overview" ? 5 : undefined)}
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
