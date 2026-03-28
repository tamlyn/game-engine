import { createContext, useContext } from "react";
import { WorldProvider } from "koota/react";
import type { App } from "../app";

const AppContext = createContext<App | null>(null);

export function useApp(): App {
  const app = useContext(AppContext);
  if (!app) throw new Error("useApp must be used within a GameProvider");
  return app;
}

export function GameProvider({
  app,
  children,
}: {
  app: App;
  children: React.ReactNode;
}) {
  return (
    <AppContext.Provider value={app}>
      <WorldProvider world={app.world}>{children}</WorldProvider>
    </AppContext.Provider>
  );
}
