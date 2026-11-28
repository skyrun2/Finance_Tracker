import { create } from "zustand"

interface UiStoreState {
  isValuesVisible: boolean
  toggleValuesVisibility: () => void
}

export const useUiStore = create<UiStoreState>((set) => ({
  isValuesVisible: true,
  toggleValuesVisibility: () =>
    set((state) => ({ isValuesVisible: !state.isValuesVisible })),
}))