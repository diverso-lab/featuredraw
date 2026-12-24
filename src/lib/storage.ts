import { createJSONStorage } from "zustand/middleware";

/** Where the store autosaves. The plugin for the flamapy IDE replaces this file: see
 *  src/plugin/storage.ts. */
export const storage = createJSONStorage(() => localStorage);
