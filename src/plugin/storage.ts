import type { PersistStorage } from "zustand/middleware";

// The model lives in the IDE's document: there is nothing to autosave.
export const storage: PersistStorage<any> = {
  getItem: () => null,
  setItem() {},
  removeItem() {},
};
