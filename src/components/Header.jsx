import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { LINKS } from "../i18n/content";
import { useLang } from "../i18n/LanguageContext";
import { Glitch } from "./Glitch";
import { GithubIcon, LinkedinIcon } from "./icons";
import { LanguageToggle } from "./LanguageToggle";
import { MotionToggle } from "./MotionToggle";
import chapeu from "../assets/chapeu-de-palha.webp";

export const SECTIONS = ["sobre", "projetos", "trajetoria", "contato"];

const iconLink =
  "inline-flex h-9 w-9 items-center justify-center text-cream-300 transition-colors duration-300 hover:text-red-400";

export function Header({ active }) {
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const labels = { sobre: t.nav.about, projetos: t.nav.work, trajetoria: t.nav.journey, contato: t.nav.contact };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // menu do celular aberto: trava a rolagem, fecha com Esc e deixa o resto da
  // página inerte, para o Tab não sair do menu e cair no conteúdo escondido atrás
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    const behind = [document.getElementById("conteudo"), document.querySelector("footer")].filter(Boolean);
    behind.forEach((el) => {
      el.inert = true;
    });
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${
        solid ? "border-cream-50/10 bg-ink-950/85 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[88rem] items-center justify-between gap-4 px-5 sm:h-[4.5rem] sm:gap-6 sm:px-8">
        {/* shrink-0: sem ele o link encolhia no celular e o nome passava por cima do "pt / en" */}
        <a href="#inicio" className="group label flex shrink-0 items-center gap-3 text-cream-50" aria-label={`Leandro Matos, ${t.nav.home}`}>
          {/* chapéu de palha como marca; inclina um pouco ao passar o mouse */}
          <img
            src={chapeu}
            alt=""
            width="168"
            height="93"
            className="h-7 w-auto origin-bottom transition-transform duration-500 ease-soft group-hover:-rotate-[10deg] sm:h-8"
          />
          {/* no celular o nome fica em duas linhas ao lado do chapéu; do sm em diante, uma linha só.
              Abaixo de 350px não cabe junto com idioma e menu: fica só o chapéu, e o nome
              continua no aria-label do link e gigante no topo da página */}
          <span className="text-[12px] leading-tight tracking-[0.22em] max-[350px]:hidden">
            Leandro<br className="sm:hidden" /> Matos
          </span>
        </a>

        <nav aria-label={t.nav.main} className="hidden items-center gap-8 lg:flex">
          {SECTIONS.map((id) => {
            const current = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={current ? "true" : undefined}
                className={`label relative flex items-center gap-2 transition-colors duration-300 ${current ? "text-cream-50" : "text-cream-500 hover:text-cream-50"}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 bg-red-500 transition-transform duration-300 ${current ? "scale-100" : "scale-0"}`}
                />
                <Glitch text={labels[id]} />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden items-center gap-1 lg:flex">
            <a href={LINKS.github} target="_blank" rel="noopener noreferrer" aria-label={t.nav.github} title="GitHub" className={iconLink}>
              <GithubIcon />
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label={t.nav.linkedin} title="LinkedIn" className={iconLink}>
              <LinkedinIcon />
            </a>
          </div>
          <LanguageToggle id="cabecalho" />
          <MotionToggle className="hidden lg:inline-flex" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-celular"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            className="label inline-flex h-11 min-w-[4.25rem] items-center justify-center border border-cream-50/25 px-3 text-cream-50 transition-colors hover:border-red-500 lg:hidden"
          >
            {open ? <X size={18} aria-hidden="true" /> : "Menu"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-celular"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
            className="h-[calc(100svh-4rem)] overflow-y-auto border-t border-cream-50/10 bg-ink-950 px-5 pb-10 pt-6 sm:h-[calc(100svh-4.5rem)] lg:hidden"
          >
            <nav aria-label={t.nav.main}>
              <ul>
                {SECTIONS.map((id) => (
                  <li key={id} className="border-b border-cream-50/10">
                    <a
                      href={`#${id}`}
                      onClick={() => setOpen(false)}
                      className={`display flex items-center justify-between py-5 text-[3.25rem] ${active === id ? "text-red-500" : "text-cream-50"}`}
                    >
                      <Glitch text={labels[id]} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-8 flex flex-wrap gap-3">
              {[
                { href: LINKS.github, label: "GitHub", icon: GithubIcon },
                { href: LINKS.linkedin, label: "LinkedIn", icon: LinkedinIcon },
              ].map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label inline-flex min-h-11 items-center gap-2.5 border border-cream-50/25 px-4 text-cream-50 transition-colors hover:border-red-500"
                >
                  <Icon width="16" height="16" />
                  {label}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              ))}
              <MotionToggle withLabel />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
