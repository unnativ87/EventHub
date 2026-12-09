import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import Auth from "./pages/Auth.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PublicPage from "./pages/PublicPage.jsx";
import "./style.css";

function App() {
  const [auth, setAuth] = useState(!!sessionStorage.getItem("token"));

  if (location.pathname.startsWith("/event/")) {
    return <PublicPage />;
  }

  function handleLogin(response) {
    sessionStorage.setItem("token", response.token);
    sessionStorage.setItem("name", response.name);
    setAuth(true);
  }

  function handleLogout() {
    sessionStorage.clear();
    setAuth(false);
  }

  return auth ? (
    <Dashboard logout={handleLogout} />
  ) : (
    <Auth onLogin={handleLogin} />
  );
}

createRoot(document.getElementById("root")).render(<App />);
