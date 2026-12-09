import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useMotionPref } from "../hooks/MotionPref";
import { Glitch } from "./Glitch";

// Tempo de cada etapa na troca automática. Cada etapa tem de 20 a 30 palavras,
// que pedem uns 8 segundos de leitura.
const INTERVAL = 8000;
const ease = [0.22, 1, 0.36, 1];
const snap = [0.7, 0, 0.2, 1];
const pad = (n) => String(n).padStart(2, "0");

const squareButton =
  "inline-flex h-11 w-11 items-center justify-center border border-cream-50/25 text-cream-50 transition-colors duration-300 hover:border-red-400 hover:text-red-400";

// As 10 etapas do Veryon numa barra segmentada. Enquanto ninguém mexe, avança
// sozinha e a etapa ativa enche como um cronômetro. Para com o mouse em cima ou
// com o foco dentro, tem botão de pausar e para de vez na primeira escolha manual.
// Com movimento reduzido (sistema ou botão do site) não avança sozinha.
export function Pipeline({ stages, title, hint, stageWord, controls }) {
  const total = stages.length;
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.35 });
  const { reduced } = useMotionPref();

  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [started, setStarted] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);

  // a contagem só começa quando a pipeline aparece pela primeira vez
  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);

  const running = autoplay && started && !reduced;
  const holding = hovering || focusWithin || !inView;

  const go = (i) => {
    setActive(((i % total) + total) % total);
    setAutoplay(false);
  };
  const advance = () => setActive((a) => (a + 1) % total);

  const stage = stages[active];

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Glitch as="h4" text={title} className="label text-red-400" />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Glitch as="p" text={hint} className="label text-cream-500" />
          {!reduced && (
            <button
              type="button"
              onClick={() => setAutoplay((a) => !a)}
              aria-label={autoplay ? controls.pauseLabel : controls.playLabel}
              className="label inline-flex min-h-11 items-center gap-2.5 border border-cream-50/25 px-3.5 text-cream-100 transition-colors duration-300 hover:border-red-400"
            >
              {autoplay ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{autoplay ? controls.pause : controls.play}</span>
            </button>
          )}
        </div>
      </div>

      <ol className="mt-6 grid grid-cols-10 gap-1 sm:gap-1.5">
        {stages.map((s, i) => {
          const isActive = i === active;
          return (
            <li key={i} className="min-w-0">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`${pad(i + 1)} ${s.name}`}
                aria-current={isActive ? "step" : undefined}
                className="group block w-full py-2 text-left"
              >
                <span className={`label mb-2 block transition-colors ${isActive ? "text-cream-50" : "text-cream-500 group-hover:text-cream-100"}`}>
                  {pad(i + 1)}
                </span>
                <span className="relative block h-2 overflow-hidden bg-ink-700 transition-colors group-hover:bg-ink-600">
                  {isActive && running && (
                    // a etapa ativa enche em 8 s; quando termina de encher, avança
                    <span
                      key={active}
                      onAnimationEnd={advance}
                      className="pipeline-progresso absolute inset-0 origin-left bg-red-500"
                      style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: holding ? "paused" : "running" }}
                    />
                  )}
                  {isActive && !running && (
                    <motion.span
                      layoutId="pipeline-ativo"
                      className="absolute inset-0 bg-red-500"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </span>
                <span
                  className={`label mt-2 hidden truncate transition-colors lg:block ${isActive ? "text-cream-50" : "text-cream-500 group-hover:text-cream-100"}`}
                >
                  {s.short}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid gap-6 border-t border-ink-700 pt-8 sm:grid-cols-[auto_1fr] sm:gap-12">
        <div className="flex items-end justify-between gap-6 sm:flex-col sm:items-start sm:justify-start">
          <p aria-hidden="true" className="display overflow-hidden text-[5.5rem] leading-none text-red-500 tabular-nums [font-stretch:70%]">
            <motion.span
              key={active}
              className="block"
              initial={{ y: "40%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45, ease }}
            >
              {pad(active + 1)}
            </motion.span>
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(active - 1)} aria-label={controls.prev} className={squareButton}>
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(active + 1)} aria-label={controls.next} className={squareButton}>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* a troca automática não é anunciada; a escolhida pela pessoa, sim */}
        <div className="max-w-2xl" aria-live={running ? "off" : "polite"}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              <p className="sr-only">{`${stageWord} ${active + 1} / ${total}`}</p>
              <motion.div
                initial={{ clipPath: "inset(-30% 100% -30% -5%)" }}
                animate={{ clipPath: "inset(-30% -5% -30% -5%)" }}
                transition={{ duration: 0.5, ease: snap }}
              >
                <Glitch as="h5" text={stage.name} className="display text-[2.4rem] [font-stretch:75%]" />
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease, delay: 0.12 }}>
                <Glitch as="p" text={stage.fact} className="label mt-2 text-cream-300" />
                <Glitch as="p" text={stage.text} className="mt-4 text-[15px] leading-relaxed text-cream-300" />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
