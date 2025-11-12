// src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { CartProvider } from "@/lib/CartContext"; // ← IMPORTE ICI
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <CartProvider> {/* ← ENVELOPPE TOUT */}
      <App />
    </CartProvider>
  </React.StrictMode>
);