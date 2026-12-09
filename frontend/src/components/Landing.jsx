import React from "react";

export default function Landing({ c, children }) {
  return (
    <article
      className="landing"
      style={{ "--accent": c.color, fontFamily: c.font }}
    >
      {c.banner && <img className="banner" src={c.banner} />}
      <header>
        {c.logo && <img className="thumb" src={c.logo} />}
        <h1>{c.heading || c.name || "Your event"}</h1>
        <p>{c.description}</p>
        <p>
          {c.date} · {c.startTime}–{c.endTime} · {c.mode} · {c.venue}
        </p>
        <p>{c.highlights}</p>
        <p>
          {c.organizer} {c.contact}
        </p>
      </header>
      {c.sections.map((s) => (
        <section key={s.id}>
          <h2>{s.title}</h2>
          <p className="preserve">{s.body}</p>
          {s.image && <img className="banner" src={s.image} />}
        </section>
      ))}
      {children}
    </article>
  );
}
