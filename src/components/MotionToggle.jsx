import { Pause, Play } from "lucide-react";
import { useLang } from "../i18n/LanguageContext";
import { useMotionPref } from "../hooks/MotionPref";

// Botão de pausar e retomar as animações do site (fita, granulado, troca
// automática da pipeline). Quem já pediu menos movimento no sistema não vê o
// botão: para essa pessoa tudo já está parado.
// O display vem só do className (padrão inline-flex). Se a base também tivesse
// inline-flex, ele brigaria com um "hidden lg:inline-flex" de quem chama e o
// botão apareceria no celular.
export function MotionToggle({ withLabel = false, className = "inline-flex" }) {
  const { t } = useLang();
  const { osReduced, paused, togglePaused } = useMotionPref();
  if (osReduced) return null;

  const label = paused ? t.nav.motionOn : t.nav.motionOff;
  const Icon = paused ? Play : Pause;

  return (
    <button
      type="button"
      onClick={togglePaused}
      aria-label={withLabel ? undefined : label}
      title={withLabel ? undefined : label}
      className={`label items-center justify-center gap-2.5 border border-cream-50/25 text-cream-50 transition-colors duration-300 hover:border-red-500 ${
        withLabel ? "min-h-11 px-4" : "h-9 w-9"
      } ${className}`}
    >
      <Icon size={14} aria-hidden="true" />
      {withLabel && <span>{label}</span>}
    </button>
  );
}
