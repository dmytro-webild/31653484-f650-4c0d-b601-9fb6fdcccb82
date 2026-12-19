import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const pad = (n: number) => String(n).padStart(2, "0");

type Step = { title: string; description?: string };

type ProcessFillStepsProps = {
  tag?: string;
  title?: string;
  description?: string;
  items?: Step[];
  ariaLabel?: string;
  className?: string;
};

const StepItem = ({ item, index }: { item: Step; index: number }) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.5"] });
  const fill = useTransform(scrollYProgress, (v) => (reduce ? 1 : Math.min(1, Math.max(0, v))));
  const lit = useTransform(fill, [0, 1], [0.4, 1]);

  return (
    <li ref={ref} className="relative flex flex-col gap-4 pt-6">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-border" />
      <motion.div aria-hidden="true" style={{ scaleX: fill }} className="absolute inset-x-0 top-0 h-px origin-left bg-foreground will-change-transform" />
      <motion.p aria-hidden="true" style={{ opacity: lit }} className="whitespace-nowrap font-mono text-[length:var(--text-label)] text-foreground">
        {`[ ${pad(index + 1)} ]`}
      </motion.p>
      <BlurReveal delay={(index % 4) * 0.1} className="flex flex-col gap-3">
        <h3 className="text-balance text-[length:var(--text-h3)] font-light [overflow-wrap:anywhere]">{item.title}</h3>
        {item.description && <p className="max-w-[22.5rem] text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">{item.description}</p>}
      </BlurReveal>
    </li>
  );
};

const ProcessFillSteps = ({
  tag = "Process",
  title = "From raw data to answers",
  description,
  items = [
    { title: "Connect", description: "We plug into the systems you already use and map what lives where." },
    { title: "Clean", description: "Every feed is checked, joined and tested before a model ever sees it." },
    { title: "Train", description: "Models learn from your history and are scored against what really happened." },
    { title: "Ship", description: "Answers reach your team in the tools they open every morning." },
  ],
  ariaLabel,
  className,
}: ProcessFillStepsProps) => (
  <section data-drift="galaxy" aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
    <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,3rem)] border border-border bg-[color-mix(in_srgb,var(--background)_85%,transparent)] p-[1.375rem] backdrop-blur-[14px] lg:p-8">
      <div className="flex flex-col gap-4">
        {tag && (
          <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
            {tag}
          </BlurReveal>
        )}
        <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[20ch] text-balance text-[length:var(--text-h1)] font-light" />
        {description && (
          <BlurReveal as="p" delay={0.15} className="max-w-[22.5rem] text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">
            {description}
          </BlurReveal>
        )}
      </div>
      <ol className="grid grid-cols-1 gap-x-[var(--gap)] gap-y-12 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item, index) => (
          <StepItem key={index} item={item} index={index} />
        ))}
      </ol>
    </div>
  </section>
);

export default ProcessFillSteps;
