import { create } from "zustand";

interface LoginModalStore {
  isOpen: boolean;
  /** True after "Continue as guest": signed out, but the canvas is usable. */
  isGuest: boolean;
  /**
   * True only when the user explicitly asked to sign in (TopBar /
   * Settings). A plain signed-out startup must stay quiet and never
   * auto-open the modal over the canvas.
   */
  loginRequested: boolean;
  recheckTrigger: number;
  openModal: () => void;
  closeModal: () => void;
  continueAsGuest: () => void;
  triggerRecheck: () => void;
}

export const useLoginModalStore = create<LoginModalStore>((set) => ({
  isOpen: false,
  isGuest: false,
  loginRequested: false,
  recheckTrigger: 0,
  openModal: () => set({ isOpen: true, isGuest: false, loginRequested: true }),
  closeModal: () => set({ isOpen: false, isGuest: false, loginRequested: false }),
  continueAsGuest: () =>
    set({ isOpen: false, isGuest: true, loginRequested: false }),
  triggerRecheck: () =>
    set((state) => ({
      recheckTrigger: state.recheckTrigger + 1,
      isGuest: false,
      loginRequested: true,
    })),
}));
