import React, { useState, useEffect } from "react";
import Editor from "./Editor.jsx";
import Participants from "./Participants.jsx";
import { api } from "../services/api.js";
import { today } from "../utils/eventConfig.js";

export default function Dashboard({ logout }) {
  const [events, S] = useState([]),
    [mode, M] = useState("list"),
    [selected, V] = useState(null),
    [error, E] = useState(""),
    [loading, L] = useState(true),
    [recent, R] = useState([]);
  async function load() {
    L(true);
    E("");
    try {
      const all = await api("/events");
      S(all);
      const lists = await Promise.all(
        all.map((e) => api("/events/" + e.id + "/participants")),
      );
      R(
        lists
          .flat()
          .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
          .slice(0, 5),
      );
    } catch (x) {
      E(x.message);
    } finally {
      L(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  const back = () => {
    M("list");
    load();
  };
  async function action(e, a) {
    if (a === "delete" && !confirm("Delete event and all registrations?"))
      return;
    try {
      await api("/events/" + e.id + "/" + a, "POST");
      await load();
    } catch (x) {
      E(x.message);
    }
  }
  return (
    <>
      <div className="top">
        <strong>EventHub</strong>
        <span>{sessionStorage.getItem("name")}</span>
        <button className="secondary" onClick={logout}>
          Logout
        </button>
      </div>
      <main>
        {mode === "edit" ? (
          <Editor event={selected} onSave={back} onBack={back} />
        ) : mode === "participants" ? (
          <Participants event={selected} onBack={back} />
        ) : (
          <>
            <div className="bar">
              <div>
                <h1>Organization dashboard</h1>
                <p>Manage your events and registrations.</p>
              </div>
              <button
                onClick={() => {
                  V(null);
                  M("edit");
                }}
              >
                + Create event
              </button>
            </div>
            <div className="grid stats">
              {[
                ["Total events", events.length],
                [
                  "Active events",
                  events.filter(
                    (e) => e.published && !e.closed && e.config.date >= today(),
                  ).length,
                ],
                ["Registrations", events.reduce((s, e) => s + e.registered, 0)],
              ].map(([l, v]) => (
                <div className="panel" key={l}>
                  {l}
                  <h1>{v}</h1>
                </div>
              ))}
            </div>
            {error && <p className="error">{error}</p>}
            {loading ? (
              "Loading…"
            ) : (
              <>
                {["Upcoming", "Past"].map((group) => (
                  <section key={group}>
                    <h2>{group} events</h2>
                    {events
                      .filter(
                        (e) =>
                          e.config.date >= today() === (group === "Upcoming"),
                      )
                      .map((e) => (
                        <div className="panel event" key={e.id}>
                          <h3>{e.config.name}</h3>
                          <p>
                            {e.config.date} ·{" "}
                            {e.published ? "Published" : "Draft"} ·{" "}
                            {e.closed ? "Closed" : "Open"} · {e.registered}{" "}
                            registrations
                          </p>
                          <div className="bar">
                            <button
                              onClick={() => {
                                V(e);
                                M("edit");
                              }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                V(e);
                                M("participants");
                              }}
                            >
                              Participants
                            </button>
                            <button
                              onClick={() =>
                                action(e, e.published ? "unpublish" : "publish")
                              }
                            >
                              {e.published ? "Unpublish" : "Publish"}
                            </button>
                            <button
                              onClick={() =>
                                action(e, e.closed ? "reopen" : "close")
                              }
                            >
                              {e.closed ? "Reopen" : "Close registrations"}
                            </button>
                            {e.published && (
                              <a
                                target="_blank"
                                rel="noreferrer"
                                href={"/event/" + e.slug}
                              >
                                Public page ↗
                              </a>
                            )}
                            <button
                              className="danger"
                              onClick={() => action(e, "delete")}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    {!events.some(
                      (e) =>
                        e.config.date >= today() === (group === "Upcoming"),
                    ) && <p>No events yet.</p>}
                  </section>
                ))}
                <h2>Recent registrations</h2>
                {recent.length ? (
                  recent.map((r) => (
                    <p key={r.id}>
                      {r.name} · {r.email} · {r.registeredAt.slice(0, 10)}
                    </p>
                  ))
                ) : (
                  <p>No registrations yet.</p>
                )}
              </>
            )}
          </>
        )}
      </main>
    </>
  );
}
