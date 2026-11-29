"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

// Chunk separado, carregado só no cliente (bundle-dynamic-imports).
const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

// Sem animação para quem prefere movimento reduzido.
const getSnapshot = () => !window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export default function Confetti() {
  const show = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Sem width/height, a lib usa o tamanho da janela, então não é
  // preciso estado nem listener de resize.
  return show ? <ReactConfetti numberOfPieces={400} recycle={false} /> : null;
}
