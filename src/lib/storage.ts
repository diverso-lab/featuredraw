import { createJSONStorage } from "zustand/middleware";

/** Where the store autosaves. The plugin for the flamapy IDE replaces this file. */
export const storage = createJSONStorage(() => localStorage);
