
import ReactDOM from "react-dom/client";
import { StrictMode } from "react";
import App from "./app/App";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Missing root element for the Shosha web application.");
}

ReactDOM.createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
