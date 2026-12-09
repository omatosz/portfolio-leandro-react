import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { useMotionPref } from "../hooks/MotionPref";

// Texto que "falha" e se reorganiza letra por letra quando muda, ou seja, na troca
// de idioma. Só falha o que está visível; o resto troca direto.
//
// Parado, o componente renderiza o texto puro, num nó só: copiar e colar funciona
// e o leitor de tela lê normal. Durante a falha (menos de um segundo) o texto final
// fica em sr-only e a versão embaralhada é só visual (aria-hidden).

const POOLS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&$",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digit: "0123456789",
  other: "/\\<>[]{}=+*?!",
};

function poolFor(ch) {
  if (/[A-ZÀ-Ý]/.test(ch)) return POOLS.upper;
  if (/[a-zß-ÿ]/.test(ch)) return POOLS.lower;
  if (/[0-9]/.test(ch)) return POOLS.digit;
  return POOLS.other;
}

function randomChar(ch) {
  const pool = poolFor(ch);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function Glitch({ text, as: Tag = "span", className, speed = 1, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref);
  const { reduced } = useMotionPref();

  const [display, setDisplay] = useState(text);
  const [glitching, setGlitching] = useState(false);

  const target = useRef(text);
  const frame = useRef(0);
  const fallback = useRef(0);
  const inViewRef = useRef(false);
  const reducedRef = useRef(reduced);
  inViewRef.current = inView;
  reducedRef.current = reduced;

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    clearTimeout(fallback.current);
  }, []);

  const settle = useCallback(
    (to) => {
      stop();
      setDisplay(to);
      setGlitching(false);
    },
    [stop],
  );

  const run = useCallback(
    (from, to) => {
      stop();
      const a = Array.from(from);
      const b = Array.from(to);
      const len = Math.max(a.length, b.length, 1);
      const duration = Math.min(1100, 420 + len * 6) / speed;
      // cada letra tem a sua hora de começar a falhar e a sua hora de assentar;
      // as do começo assentam antes, o que dá a leitura da esquerda para a direita
      const plan = Array.from({ length: len }, (_, i) => {
        const end = (i / len) * duration * 0.55 + Math.random() * duration * 0.45;
        return { end, start: Math.random() * end * 0.5 };
      });
      const t0 = performance.now();
      let last = -Infinity;
      setGlitching(true);

      // rede de segurança: se o navegador pausar os quadros (aba em segundo plano),
      // o texto final assenta mesmo assim
      fallback.current = setTimeout(() => settle(to), duration + 250);

      const tick = (now) => {
        const t = now - t0;
        if (t - last >= 45 || t >= duration) {
          last = t;
          let out = "";
          for (let i = 0; i < len; i++) {
            const fromCh = a[i] ?? "";
            const toCh = b[i] ?? "";
            const { end, start } = plan[i];
            if (t >= end) out += toCh;
            else if (t >= start) out += toCh === " " ? " " : randomChar(toCh || fromCh || "a");
            else out += fromCh;
          }
          setDisplay(out);
        }
        if (t < duration) frame.current = requestAnimationFrame(tick);
        else settle(to);
      };
      frame.current = requestAnimationFrame(tick);
    },
    [settle, speed, stop],
  );

  // texto mudou (troca de idioma): falha do antigo para o novo, se estiver na tela
  useEffect(() => {
    if (target.current === text) return;
    const from = target.current;
    target.current = text;
    if (inViewRef.current && !reducedRef.current) run(from, text);
    else settle(text);
  }, [text, run, settle]);

  // pausar animações no meio de uma falha assenta o texto na hora
  useEffect(() => {
    if (reduced) settle(target.current);
  }, [reduced, settle]);

  useEffect(() => stop, [stop]);

  return (
    <Tag ref={ref} className={className} data-glitching={glitching ? "" : undefined} {...rest}>
      {glitching ? (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">{display}</span>
        </>
      ) : (
        text
      )}
    </Tag>
  );
}
