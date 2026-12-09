import React, { useState, useEffect } from "react";
import Landing from "../components/Landing.jsx";
import RegistrationForm from "../components/RegistrationForm.jsx";
import { api } from "../services/api.js";

export default function PublicPage() {
  const [e, S] = useState(null),
    [error, E] = useState("");
  useEffect(() => {
    api("/public/" + encodeURIComponent(location.pathname.split("/")[2]))
      .then(S)
      .catch((x) => E(x.message));
  }, []);
  return (
    <main>
      {error ? (
        <p className="error">{error}</p>
      ) : e ? (
        <Landing c={e.config}>
          <RegistrationForm c={e.config} event={e} />
        </Landing>
      ) : (
        "Loading event…"
      )}
    </main>
  );
}
