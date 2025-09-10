import React from "react";
import ReactDOM from "react-dom/client";
import "leaflet/dist/leaflet.css";
import "./index.css"; // our custom CSS
import RealEstateDashboard from "./RealEstateDashboard";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RealEstateDashboard />
  </React.StrictMode>
);
