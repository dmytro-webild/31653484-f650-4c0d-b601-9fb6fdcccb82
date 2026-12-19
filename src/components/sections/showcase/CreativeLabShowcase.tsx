"use client";

import { motion, useReducedMotion } from "motion/react";
import BlurReveal from "@/components/kit/BlurReveal";
import Media from "@/components/kit/Media";
import { ArrowUpRight } from "lucide-react";

type ConceptProject = {
  id: string;
  tag: string;
  title: string;
  description: string;
  category: string;
  imageSrc: string;
  imageAlt: string;
  tech: string[];
  href?: string;
};

type CreativeLabShowcaseProps = {
  tag?: string;
  title?: string;
  description?: string;
  projects?: ConceptProject[];
  className?: string;
};

const DEFAULT_PROJECTS: ConceptProject[] = [
  {
    id: "01",
    tag: "[ CONCEPT 01 ]",
    title: "Aetheria Spatial UI",
    description: "Next-generation mixed reality interface exploring floating glassmorphism and depth-aware gesture control.",
    category: "Spatial Computing",
    imageSrc: "https://img.b2bpic.net/free-vector/hud-futuristic-background_1284-4076.jpg",
    imageAlt: "Hud Futuristic Background",
    tech: ["Three.js", "Spatial UI", "Glassmorphism"],
    href: "#contact",
  },
  {
    id: "02",
    tag: "[ CONCEPT 02 ]",
    title: "Neural Brand Motion",
    description: "Generative motion design system that dynamically translates live brand telemetry into fluid 3D visual art.",
    category: "Generative AI",
    imageSrc: "https://img.b2bpic.net/free-photo/abstract-panoramic-neon-background_1048-15914.jpg",
    imageAlt: "Abstract panoramic neon background",
    tech: ["WebGL", "AI Motion", "Shader Code"],
    href: "#contact",
  },
  {
    id: "03",
    tag: "[ CONCEPT 03 ]",
    title: "Pulse Soundscape 3D",
    description: "Interactive audio visualizer mapping sonic frequency spectrums to a responsive, real-time particle grid.",
    category: "Audio Reactive",
    imageSrc: "https://img.b2bpic.net/free-photo/planet-earth-listening-music_1048-2600.jpg",
    imageAlt: "Planet earth listening music",
    tech: ["Web Audio API", "Particle Engine", "WebGL"],
    href: "#contact",
  },
  {
    id: "04",
    tag: "[ CONCEPT 04 ]",
    title: "Quantum Data Portal",
    description: "High-density data portal featuring volumetric 3D analytics charts and ultra-responsive dark UI controls.",
    category: "Data Viz",
    imageSrc: "https://img.b2bpic.net/free-photo/3d-render-modern-technology-background-with-low-poly-design_1048-15445.jpg",
    imageAlt: "3D render of a modern technology background with low poly design",
    tech: ["Data Graphics", "Volumetric", "React 19"],
    href: "#contact",
  },
  {
    id: "05",
    tag: "[ CONCEPT 05 ]",
    title: "Kinetix Typography",
    description: "Experimental variable font kinetic engine that sways and morphs seamlessly to user cursor speed.",
    category: "Interactive Typography",
    imageSrc: "https://img.b2bpic.net/free-vector/illuminate-spark-text-effect-editable-glowing-neon-text-style_314614-7088.jpg",
    imageAlt: "Illuminate Spark text effect editable glowing and neon text style",
    tech: ["Variable Fonts", "Physics Engine", "CSS 3D"],
    href: "#contact",
  },
  {
    id: "06",
    tag: "[ CONCEPT 06 ]",
    title: "Vortice 3D Showroom",
    description: "Browser-based virtual showroom experience with real-time raytraced product lighting and orbit controls.",
    category: "Virtual Experience",
    imageSrc: "https://img.b2bpic.net/free-photo/newspaper-with-realistic-editorial-print-design_187299-56260.jpg",
    imageAlt: "Newspaper with Realistic Editorial Print Design",
    tech: ["Three.js", "PBR Shading", "Interactive 3D"],
    href: "#contact",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function CreativeLabShowcase({
  tag = "THE CREATIVE LAB",
  title = "Exploring what’s possible through design, technology, and digital innovation.",
  description = "An experimental laboratory pushing the boundaries of interactive 3D, generative systems, and spatial web experiences.",
  projects = DEFAULT_PROJECTS,
  className,
}: CreativeLabShowcaseProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="creative-lab"
      data-drift="model"
      aria-label="The Creative Lab"
      className={`relative py-[var(--section-space)] text-foreground ${className ?? ""}`}
    >
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,3rem)]">
        {/* Header Block */}
        <div className="flex flex-col gap-4 border border-border bg-[color-mix(in_srgb,var(--background)_85%,transparent)] p-[1.375rem] backdrop-blur-[14px] lg:p-8">
          {tag && (
            <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
              {tag}
            </BlurReveal>
          )}

          <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[24ch] text-balance text-[length:var(--text-h1)] font-light" />

          {description && (
            <BlurReveal as="p" delay={0.15} className="max-w-[32rem] text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">
              {description}
            </BlurReveal>
          )}
        </div>

        {/* Concept Projects Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-5%" }}
              transition={{ duration: 0.8, ease, delay: (index % 3) * 0.1 }}
              className="group relative flex flex-col h-full"
            >
              <article className="kit-card flex h-full flex-col overflow-hidden transition-all duration-300 hover:border-accent/40">
                {/* Header Meta */}
                <div className="flex items-center justify-between p-6 pb-2">
                  <p aria-hidden="true" className="whitespace-nowrap font-mono text-[length:var(--text-label)] text-muted-foreground">
                    {project.tag}
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-accent/80">
                    {project.category}
                  </span>
                </div>

                {/* Concept Preview Visual */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  <Media
                    src={project.imageSrc}
                    alt={project.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-85 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#17191D] via-transparent to-transparent opacity-80 pointer-events-none" />
                </div>

                {/* Body Content */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-6 pt-4">
                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-balance text-[length:var(--text-h3)] font-light text-foreground group-hover:text-accent transition-colors flex items-center justify-between">
                      <span>{project.title}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-0 -translate-x-1 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 text-accent shrink-0 ml-2" />
                    </h3>
                    <p className="text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">
                      {project.description}
                    </p>
                  </div>

                  {/* Tech Tags & Link */}
                  <div className="flex flex-col gap-4 pt-3 border-t border-border/40 mt-auto">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.map((t) => (
                        <span key={t} className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-foreground/5 text-muted-foreground border border-border/40">
                          {t}
                        </span>
                      ))}
                    </div>

                    {project.href && (
                      <a
                        href={project.href}
                        className="btn-link inline-flex items-center gap-1 text-[length:var(--text-small)] text-accent self-start"
                      >
                        Inquire About Concept
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
