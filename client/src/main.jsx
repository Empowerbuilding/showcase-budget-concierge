import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { captureTracking } from "./tracking.js";

// Remember the click that brought the visitor here (fbclid, utm_*) before anything else runs
captureTracking();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
