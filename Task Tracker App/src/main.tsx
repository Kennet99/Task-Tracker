import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App.tsx";
import { BrowserRouter, Route, Routes } from "react-router";
import { TaskManager } from "./TaskManager.tsx";
// import type { Session } from "@supabase/supabase-js";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      {/* <App /> */}
      <Routes>
        <Route element={<App />} path="/" />
        <Route path="/folders/:selectedFolderId" element={<TaskManager />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
