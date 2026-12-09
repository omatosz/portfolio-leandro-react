import { motion } from "motion/react";
import { ArrowUpRight, Lock } from "lucide-react";
import { useLang } from "../i18n/LanguageContext";
import { Glitch } from "./Glitch";
import { Pipeline } from "./Pipeline";
import marca320 from "../assets/veryon-marca-320.webp";
import marca640 from "../assets/veryon-marca-640.webp";

const ease = [0.22, 1, 0.36, 1];

// Botão de link externo dos projetos; o vermelho entra da esquerda no hover.
function ProjectLink({ href, label, solid }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative isolate inline-flex items-center gap-2.5 overflow-hidden px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.12em] ${
        solid ? "bg-cream-50 text-ink-950" : "border border-cream-50/30 text-cream-50"
      }`}
    >
      <span aria-hidden="true" className="absolute inset-0 -z-10 origin-left scale-x-0 bg-red-500 transition-transform duration-500 ease-snap group-hover:scale-x-100" />
      <Glitch text={label} className="transition-colors duration-300 group-hover:text-ink-950" />
      <ArrowUpRight size={15} aria-hidden="true" className="transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink-950" />
    </a>
  );
}

// Ficha técnica do projeto: o que um tech lead consegue conferir no repositório.
function Facts({ facts }) {
  return (
    <dl className="border-t border-ink-700">
      {facts.map((fact, i) => (
        <div key={i} className="grid grid-cols-[6.25rem_minmax(0,1fr)] items-baseline gap-x-4 border-b border-ink-700 py-4">
          <dt className="label text-cream-500">
            <Glitch text={fact.term} />
          </dt>
          <dd className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-2">
            <span className="display text-[2rem] leading-none text-cream-50 tabular-nums [font-stretch:70%]">{fact.value}</span>
            {fact.href ? (
              <a
                href={fact.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group text-[15px] leading-snug text-cream-100 underline decoration-cream-50/30 underline-offset-4 transition-colors hover:text-red-400 hover:decoration-red-400"
              >
                <Glitch text={fact.text} />
                <ArrowUpRight size={13} aria-hidden="true" className="ml-1 inline-block align-[-0.1em]" />
              </a>
            ) : (
              <Glitch text={fact.text} className="text-[15px] leading-snug text-cream-300" />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Featured({ f }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.9, ease }}
      className="relative border border-ink-700 bg-ink-900"
    >
      <div className="h-1.5 bg-red-500" />
      <div className="grid gap-12 p-6 sm:p-10 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-12 lg:p-14">
        <div className="min-w-0 lg:col-span-7 lg:row-span-2">
          <div className="flex flex-wrap items-center gap-3">
            <Glitch text={f.label} className="label bg-red-500 px-2.5 py-1 text-ink-950" />
            <Glitch text={f.period} className="label text-cream-500" />
          </div>
          <h3 className="display mt-8 text-[clamp(4.5rem,12vw,10rem)]">{f.name}</h3>
          <Glitch as="p" text={f.tagline} className="mt-6 text-2xl font-semibold leading-snug text-cream-50 [font-stretch:90%] sm:text-3xl" />
          <Glitch as="p" text={f.description} className="mt-6 max-w-2xl text-[16px] leading-relaxed text-cream-300" />
          <div className="mt-9 flex flex-wrap gap-3">
            {f.links.map((link, i) => (
              <ProjectLink key={i} href={link.href} label={link.label} solid={i === 0} />
            ))}
          </div>
        </div>

        {/* a marca do Veryon em cream: no celular abre o cartão, no desktop fica ao lado do nome */}
        <img
          src={marca640}
          srcSet={`${marca320} 292w, ${marca640} 438w`}
          sizes="(min-width: 1024px) 17rem, 9rem"
          alt={f.logoAlt}
          width="438"
          height="480"
          loading="lazy"
          decoding="async"
          className="order-first h-auto w-36 lg:order-none lg:col-span-5 lg:w-[17rem] lg:self-start lg:justify-self-center"
        />

        <div className="min-w-0 lg:col-span-5 lg:self-end">
          <Facts facts={f.facts} />
        </div>

        <div className="min-w-0 border-t border-ink-700 pt-10 lg:col-span-12">
          <Pipeline stages={f.stages} title={f.pipelineTitle} hint={f.pipelineHint} stageWord={f.stageWord} controls={f.pipelineControls} />
        </div>

        <p className="label text-cream-500 lg:col-span-12">{f.stack.join("  /  ")}</p>
      </div>
    </motion.article>
  );
}

// Projeto secundário: mesmo vocabulário do destaque, em escala menor e sem a faixa vermelha.
function OtherProject({ p, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease, delay: index * 0.08 }}
      className="grid gap-10 border border-ink-700 bg-ink-900 p-6 sm:p-10 lg:grid-cols-12 lg:p-14"
    >
      <div className="min-w-0 lg:col-span-7">
        <div className="flex flex-wrap items-center gap-3">
          <span className="label inline-flex items-center gap-2 border border-cream-50/25 px-2.5 py-1 text-cream-100">
            <span aria-hidden="true" className="h-1.5 w-1.5 bg-red-500" />
            <Glitch text={p.status} />
          </span>
          <Glitch text={p.period} className="label text-cream-500" />
        </div>
        <Glitch as="h3" text={p.name} className="display mt-7 block text-[clamp(2.8rem,6.4vw,5.6rem)]" />
        <Glitch as="p" text={p.tagline} className="mt-5 text-xl font-semibold leading-snug text-cream-50 [font-stretch:90%] sm:text-2xl" />
        <Glitch as="p" text={p.description} className="mt-5 max-w-2xl text-[16px] leading-relaxed text-cream-300" />
        <div className="mt-9">
          {p.link ? (
            <ProjectLink href={p.link.href} label={p.link.label} />
          ) : (
            <span className="label inline-flex items-center gap-2 text-cream-500">
              <Lock size={13} aria-hidden="true" />
              <Glitch text={p.note} />
            </span>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-end gap-8 border-t border-ink-700 pt-8 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        <ul className="space-y-3">
          {p.points.map((point, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-cream-100">
              <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 bg-red-500" />
              <Glitch text={point} />
            </li>
          ))}
        </ul>
        <p className="label leading-relaxed text-cream-500">{p.stack.join("  /  ")}</p>
      </div>
    </motion.article>
  );
}

export function Work() {
  const { t } = useLang();
  const w = t.work;

  return (
    <section id="projetos" className="relative bg-ink-950">
      <div className="mx-auto max-w-[88rem] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Glitch as="h2" text={w.title} className="display text-[clamp(3rem,7.4vw,7rem)] lg:col-span-8" />
          <Glitch as="p" text={w.intro} className="text-[16px] leading-relaxed text-cream-300 lg:col-span-4" />
        </div>

        <div className="mt-16">
          <Featured f={w.featured} />
        </div>

        {w.projects.length > 0 && (
          <div className="mt-8 space-y-8">
            {w.projects.map((p, i) => (
              <OtherProject key={i} p={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
