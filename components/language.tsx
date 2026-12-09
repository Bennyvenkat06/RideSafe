"use client";
import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { en, type Key } from "../lib/copy";
import { te } from "../lib/te";
const event = "ridesafe-language";
let memory = false;
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(event, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(event, cb);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(event) === "te";
  } catch {
    return memory;
  }
}
export const Language = createContext({
  t: (key: Key): string => en[key],
  telugu: false,
  toggle: () => {},
});
export const useLang = () => useContext(Language);
export function LanguageProvider({ children }: { children: ReactNode }) {
  const selected = useSyncExternalStore(subscribe, snapshot, () => false);
  const path = usePathname();
  const telugu = selected && path !== "/about";
  useEffect(() => {
    document.documentElement.lang = telugu ? "te" : "en";
  }, [telugu]);
  function toggle() {
    memory = !selected;
    try {
      localStorage.setItem(event, memory ? "te" : "en");
    } catch {}
    window.dispatchEvent(new Event(event));
  }
  return (
    <Language.Provider
      value={{ t: (key) => (telugu ? te : en)[key], telugu, toggle }}
    >
      {children}
    </Language.Provider>
  );
}
