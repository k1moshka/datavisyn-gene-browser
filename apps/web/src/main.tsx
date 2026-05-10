import "@mantine/core/styles.css"; //import Mantine V7 styles needed by MRT
import '@mantine/notifications/styles.css';
import "@mantine/dates/styles.css"; //if using mantine date picker features
import "mantine-react-table/styles.css"; //import MRT styles

import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { MantineProvider, createTheme } from "@mantine/core";
import { Notifications } from "@mantine/notifications";

import App from "@/App.tsx";
import { ErrorBoundary } from "@/components/ErrorBoundary.tsx";

const theme = createTheme({
  /** Put your mantine theme override here */
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <MantineProvider theme={theme}>
        <Notifications autoClose={15000} />
        <App />
      </MantineProvider>
    </ErrorBoundary>
  </StrictMode>,
);
