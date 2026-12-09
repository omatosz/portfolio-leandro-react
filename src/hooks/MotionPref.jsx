import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";

// Preferência de movimento do site. Junta duas fontes:
// - o "reduzir movimento" do sistema, que sempre vence;
// - o botão de pausar animações do próprio site, lembrado entre visitas.
// Com qualquer uma das duas ligada, a fita, o granulado, a troca automática da
// pipeline e o embaralhamento de texto param. O atributo data-movimento no <html>
// deixa o CSS pausar o que é animação pura (ver index.css).

const STORAGE_KEY = "lm-movimento";
const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

function initialPaused() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "pausado";
  } catch {
    return false;
  }
}

const MotionPrefContext = createContext(null);

export function MotionPrefProvider({ children }) {
  const osReduced = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [paused, setPaused] = useState(initialPaused);
  const reduced = osReduced || paused;

  useEffect(() => {
    document.documentElement.dataset.movimento = reduced ? "pausado" : "ligado";
  }, [reduced]);

  const togglePaused = useCallback(() => {
    setPaused((atual) => {
      const proximo = !atual;
      try {
        window.localStorage.setItem(STORAGE_KEY, proximo ? "pausado" : "ligado");
      } catch {
        // sem armazenamento, a escolha vale só para esta visita
      }
      return proximo;
    });
  }, []);

  const value = useMemo(() => ({ osReduced, paused, reduced, togglePaused }), [osReduced, paused, reduced, togglePaused]);

  return <MotionPrefContext.Provider value={value}>{children}</MotionPrefContext.Provider>;
}

export function useMotionPref() {
  const ctx = useContext(MotionPrefContext);
  if (!ctx) throw new Error("useMotionPref precisa estar dentro do MotionPrefProvider");
  return ctx;
}
