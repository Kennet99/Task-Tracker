import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App.tsx";
import { BrowserRouter, Route, Routes } from "react-router";
import { TaskManager } from "./TaskManager.tsx";
import { SessionProvider } from "./hooks/useSessionContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import ErrorComponent from "./Error";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <BrowserRouter>
          <Suspense fallback={<div>Loading...</div>}>
            <ErrorBoundary
              fallback={<ErrorComponent resetErrorBoundary={() => {}} />}
            >
              <Routes>
                <Route path="/" element={<App />} />
                <Route path="/folders/:folderId" element={<TaskManager />} />
                <Route path="*" element={<div>Page not found</div>} />
              </Routes>
            </ErrorBoundary>
          </Suspense>
        </BrowserRouter>
      </SessionProvider>
    </QueryClientProvider>
  </StrictMode>,
);
