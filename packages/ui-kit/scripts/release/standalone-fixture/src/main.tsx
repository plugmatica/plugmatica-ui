import * as React from "react";
import { createRoot } from "react-dom/client";
import "@plugmatica/ui-kit/styles.css";
import "@xyflow/react/dist/style.css";
import "@plugmatica/graph/styles.css";
import "./style.css";
import App from "./App";

const root = document.getElementById("root");
if (!root) throw new Error("Missing standalone consumer root");
createRoot(root).render(<App />);
