"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import * as THREE from "three";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { frameBudget } from "@/components/kit/frameBudget";
import { BEAD_FRAGMENT, BEAD_VERTEX, BeadCloud, StirField } from "@/components/kit/beadCloud";
import BlurReveal from "@/components/kit/BlurReveal";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const pad = (n: number) => String(n).padStart(2, "0");

type ParticleShape = "screen" | "code" | "pen" | "bag" | "chart" | "globe" | "sparkle";

export type Service = {
  title: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
  href?: string;
  linkText?: string;
  shape?: ParticleShape;
};

type ServicesTiltCardsProps = {
  tag?: string;
  title?: string;
  description?: string;
  items?: Service[];
  linkText?: string;
  ariaLabel?: string;
  className?: string;
  still?: boolean;
};

const DEFAULT_SERVICES: Service[] = [
  {
    title: "Web & Digital Experiences",
    description:
      "Custom business websites, online stores, landing pages, and interactive experiences designed to reflect your brand and make it easy for customers to take action. We prioritize responsive design, clarity, accessibility, and performance.",
    href: "#contact",
    linkText: "Build Your Website",
    shape: "screen",
  },
  {
    title: "Apps & Software",
    description:
      "Mobile apps, web applications, client portals, dashboards, and custom tools built around real business needs. We focus on intuitive interfaces and dependable workflows, from early planning through development.",
    href: "#contact",
    linkText: "Develop Your App",
    shape: "code",
  },
  {
    title: "Brand & Identity",
    description:
      "Logos, visual identities, brand guidelines, and marketing assets that help businesses look consistent and recognizable across websites, social channels, and customer touchpoints.",
    href: "#contact",
    linkText: "Craft Your Brand",
    shape: "pen",
  },
  {
    title: "Content & Media",
    description:
      "Short-form videos, social content, promotional creative, motion graphics, and digital storytelling that communicate your message and give your audience a reason to pay attention.",
    href: "#contact",
    linkText: "Produce Content",
    shape: "globe",
  },
  {
    title: "Marketing & Growth",
    description:
      "Digital advertising creative, campaign strategy, search visibility, social media support, and lead-generation experiences designed to help you reach relevant audiences and measure results.",
    href: "#contact",
    linkText: "Scale Growth",
    shape: "chart",
  },
  {
    title: "AI & Automation",
    description:
      "Website assistants, lead follow-up workflows, scheduling automations, and custom integrations that can reduce repetitive tasks and make customer interactions more efficient.",
    href: "#contact",
    linkText: "Automate Workflows",
    shape: "sparkle",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;
const TINTED_FRAGMENT = `uniform vec3 uTint;\n${BEAD_FRAGMENT.replace("vec3(0.88, 0.88, 0.89)", "uTint")}`;

const DRAW: Record<ParticleShape, (ctx: CanvasRenderingContext2D) => void> = {
  screen: (ctx) => {
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.roundRect(56, 96, 400, 320, 40);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(56, 168);
    ctx.lineTo(456, 168);
    ctx.stroke();
    [108, 148, 188].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, 132, 12, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.roundRect(104, 212, 150, 160, 18);
    ctx.roundRect(282, 212, 126, 66, 16);
    ctx.roundRect(282, 300, 126, 72, 16);
    ctx.fill();
  },
  code: (ctx) => {
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(186, 140);
    ctx.lineTo(82, 256);
    ctx.lineTo(186, 372);
    ctx.moveTo(326, 140);
    ctx.lineTo(430, 256);
    ctx.lineTo(326, 372);
    ctx.moveTo(292, 104);
    ctx.lineTo(220, 408);
    ctx.stroke();
  },
  pen: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(256, 58);
    ctx.lineTo(392, 258);
    ctx.quadraticCurveTo(330, 370, 256, 456);
    ctx.quadraticCurveTo(182, 370, 120, 258);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(256, 250, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(256, 280);
    ctx.lineTo(256, 460);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  },
  bag: (ctx) => {
    ctx.beginPath();
    ctx.roundRect(104, 188, 304, 268, 34);
    ctx.fill();
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.arc(256, 196, 84, Math.PI, 0);
    ctx.stroke();
  },
  chart: (ctx) => {
    ctx.beginPath();
    ctx.roundRect(84, 334, 76, 112, 12);
    ctx.roundRect(190, 276, 76, 170, 12);
    ctx.roundRect(296, 206, 76, 240, 12);
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(84, 250);
    ctx.lineTo(210, 160);
    ctx.lineTo(290, 206);
    ctx.lineTo(414, 92);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(448, 62);
    ctx.lineTo(446, 152);
    ctx.lineTo(360, 66);
    ctx.closePath();
    ctx.fill();
  },
  globe: (ctx) => {
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(256, 256, 180, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(256, 256, 78, 180, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(76, 256);
    ctx.lineTo(436, 256);
    ctx.moveTo(110, 166);
    ctx.lineTo(402, 166);
    ctx.moveTo(110, 346);
    ctx.lineTo(402, 346);
    ctx.stroke();
  },
  sparkle: (ctx) => {
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(256, 96);
    ctx.quadraticCurveTo(256, 256, 416, 256);
    ctx.quadraticCurveTo(256, 256, 256, 416);
    ctx.quadraticCurveTo(256, 256, 96, 256);
    ctx.quadraticCurveTo(256, 256, 256, 96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
};

function getShapeForItem(item: Service, index: number): ParticleShape {
  if (item.shape) return item.shape;
  const title = item.title.toLowerCase();
  if (title.includes("ai") || title.includes("automation") || title.includes("smart")) return "sparkle";
  if (title.includes("web") || title.includes("site") || title.includes("digital")) return "screen";
  if (title.includes("app") || title.includes("code") || title.includes("dev") || title.includes("software")) return "code";
  if (title.includes("brand") || title.includes("identity") || title.includes("content") || title.includes("design")) return "pen";
  if (title.includes("media") || title.includes("video") || title.includes("global")) return "globe";
  if (title.includes("ad") || title.includes("chart") || title.includes("growth") || title.includes("marketing")) return "chart";
  const shapes: ParticleShape[] = ["screen", "code", "pen", "globe", "chart", "sparkle"];
  return shapes[index % shapes.length];
}

function makeShapeGeometry(shape: ParticleShape, count: number, width: number) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const paint = () => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    DRAW[shape](ctx);
  };
  paint();
  const mask = ctx.getImageData(0, 0, size, size).data;
  ctx.filter = "blur(14px)";
  paint();
  ctx.filter = "none";
  const height = ctx.getImageData(0, 0, size, size).data;

  const filled: number[] = [];
  for (let i = 0; i < size * size; i++) if (mask[i * 4] > 128) filled.push(i);

  const positions = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const scale = width / size;
  for (let i = 0; i < count; i++) {
    const px = filled[Math.floor(Math.random() * filled.length)] ?? 0;
    const x = (px % size) + Math.random() - 0.5;
    const y = Math.floor(px / size) + Math.random() - 0.5;
    const h = (height[px * 4] ?? 255) / 255;
    positions[i * 3] = (x - size / 2) * scale;
    positions[i * 3 + 1] = (size / 2 - y) * scale;
    positions[i * 3 + 2] = (Math.random() * 2 - 1) * Math.sqrt(h) * width * 0.08;
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * width * 0.9;
    scatter[i * 3] = Math.cos(a) * r;
    scatter[i * 3 + 1] = Math.sin(a) * r * 0.7;
    scatter[i * 3 + 2] = (Math.random() - 0.5) * width;
    randoms[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  geometry.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

const ServicesTiltCards = ({
  tag = "SERVICES",
  title = "Everything Digital. Exceptionally Done.",
  description,
  items = DEFAULT_SERVICES,
  linkText = "Learn more",
  ariaLabel,
  className,
  still = false,
}: ServicesTiltCardsProps) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const host = hostRef.current;
    const grid = gridRef.current;
    if (!host || !grid) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    const budget = frameBudget();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    renderer.setScissorTest(true);

    const tint = new THREE.Color("#FF5A1F");

    const isMobile = window.innerWidth < 768;
    const SHAPE_W = 3.1;
    const makeShape = (item: Service, index: number) => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.z = 6.5;
      const shapeType = getShapeForItem(item, index);
      const geometry = makeShapeGeometry(shapeType, isMobile ? 3200 : items.length > 3 ? 3800 : 5200, SHAPE_W);
      const home = (geometry.attributes.position.array as Float32Array).slice();
      const cloud = new BeadCloud(
        home,
        geometry.attributes.aScatter.array as Float32Array,
        geometry.attributes.aRandom.array as Float32Array,
        3
      );
      const depth = new Float32Array(cloud.count);
      for (let k = 0; k < cloud.count; k++) depth[k] = home[k * 3 + 2];
      geometry.setAttribute("aDepth", new THREE.BufferAttribute(depth, 1));
      const positions = new THREE.BufferAttribute(cloud.pos, 3);
      positions.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute("position", positions);
      const material = new THREE.ShaderMaterial({
        vertexShader: BEAD_VERTEX,
        fragmentShader: TINTED_FRAGMENT,
        uniforms: {
          uSize: { value: 0.038 },
          uScale: { value: 1 },
          uForm: { value: 0 },
          uDepthTone: { value: 1.2 },
          uTime: { value: 0 },
          uDrift: { value: reduce ? 0 : 0.01 },
          uAlpha: { value: 1 },
          uTint: { value: tint },
        },
        transparent: true,
      });
      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      const group = new THREE.Group();
      group.add(points);
      scene.add(group);
      return {
        scene,
        camera,
        geometry,
        material,
        points,
        group,
        cloud,
        positions,
        field: new StirField(),
        ndc: new THREE.Vector2(9, 9),
        inside: false,
        seenAt: -1,
      };
    };

    const shapes: ReturnType<typeof makeShape>[] = [];
    let buildTimer = 0;
    const build = (i: number) => {
      if (items[i]) {
        shapes[i] = makeShape(items[i], i);
      }
      if (i + 1 < items.length) buildTimer = window.setTimeout(() => build(i + 1), 0);
    };
    if (items.length) buildTimer = window.setTimeout(() => build(0), 0);

    const rects: { x: number; y: number; w: number; h: number }[] = [];
    const near: boolean[] = [];
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio, 1.75) * budget.scale();
      renderer.setPixelRatio(dpr);
      renderer.setSize(grid.clientWidth, grid.clientHeight, false);
      const g = grid.getBoundingClientRect();
      slotRefs.current.forEach((slot, i) => {
        if (!slot) return;
        const r = slot.getBoundingClientRect();
        rects[i] = { x: r.left - g.left, y: g.bottom - r.bottom, w: r.width, h: r.height };
      });
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(grid);

    const listeners: Array<() => void> = [];
    slotRefs.current.forEach((slot, i) => {
      const card = slot?.closest("article");
      if (!slot || !card) return;
      const move = (e: PointerEvent) => {
        const shape = shapes[i];
        if (!shape) return;
        const r = slot.getBoundingClientRect();
        shape.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        shape.inside = true;
      };
      const leave = () => {
        const shape = shapes[i];
        if (!shape) return;
        shape.inside = false;
        shape.ndc.set(9, 9);
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      listeners.push(() => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      });
    });

    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "0px 0px 60% 0px" });
    io.observe(grid);
    const slotIo = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const idx = slotRefs.current.indexOf(e.target as HTMLDivElement);
          if (idx !== -1) near[idx] = e.isIntersecting;
        }),
      { rootMargin: "0px 0px 60% 0px" }
    );
    slotRefs.current.forEach((slot) => slot && slotIo.observe(slot));

    let lost = false;
    let lastDrawn = -1;
    const canvasEl = renderer.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      lost = false;
      lastDrawn = -1;
    };
    canvasEl.addEventListener("webglcontextlost", onLost);
    canvasEl.addEventListener("webglcontextrestored", onRestored);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || lost || document.hidden) {
        lastDrawn = -1;
        return;
      }
      if (lastDrawn > 0 && budget.measure(now - lastDrawn)) resize();
      lastDrawn = now;

      shapes.forEach((shape, i) => {
        if (!shape) return;
        const r = rects[i];
        if (!r || !near[i] || r.w === 0) return;

        if (shape.seenAt < 0) shape.seenAt = now;
        const u = shape.material.uniforms;
        const form = reduce ? 1 : Math.min(1, (now - shape.seenAt) / 700);
        u.uForm.value = form;

        shape.camera.aspect = r.w / r.h;
        shape.camera.position.z = Math.max(6.5, 6.5 / Math.min(1, shape.camera.aspect * 1.1));
        shape.camera.updateProjectionMatrix();
        shape.camera.updateMatrixWorld();
        u.uScale.value = (r.h * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(shape.camera.fov / 2)));

        if (!reduce && !still) shape.group.rotation.set(Math.sin(now / 2300 + i) * 0.08, Math.sin(now / 2900 + i * 1.7) * 0.22, 0);
        shape.group.updateMatrixWorld(true);

        shape.field.update(dt, shape.inside && form > 0.6 ? { u: (shape.ndc.x + 1) / 2, v: (shape.ndc.y + 1) / 2 } : null, shape.camera.aspect);
        const viewH = 2 * shape.camera.position.z * Math.tan(THREE.MathUtils.degToRad(shape.camera.fov / 2));
        u.uTime.value = still ? 0 : now / 1000;
        if (shape.cloud.step(dt, now, shape.field, shape.points, shape.camera, { x: viewH * shape.camera.aspect, y: viewH }, form)) {
          shape.positions.needsUpdate = true;
        }

        renderer.setViewport(r.x, r.y, r.w, r.h);
        renderer.setScissor(r.x, r.y, r.w, r.h);
        renderer.render(shape.scene, shape.camera);
      });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(buildTimer);
      listeners.forEach((off) => off());
      canvasEl.removeEventListener("webglcontextlost", onLost);
      canvasEl.removeEventListener("webglcontextrestored", onRestored);
      ro.disconnect();
      io.disconnect();
      slotIo.disconnect();
      shapes.forEach((s) => {
        if (s) {
          s.geometry.dispose();
          s.material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [items, still]);

  const spans = ["md:col-span-3 lg:col-span-2", "md:col-span-3 lg:col-span-2", "md:col-span-3 lg:col-span-2", "md:col-span-3 lg:col-span-2", "md:col-span-3 lg:col-span-2", "md:col-span-3 lg:col-span-2"];

  return (
    <section aria-label={ariaLabel ?? title} className={cn("relative py-[var(--section-space)] text-foreground", className)}>
      <div className="mx-auto flex w-[var(--container)] flex-col gap-[clamp(1.5rem,3vw,3rem)]">
        <div className="flex flex-col gap-4 border border-border bg-[color-mix(in_srgb,var(--background)_85%,transparent)] p-[1.375rem] backdrop-blur-[14px] lg:p-8">
          {tag && (
            <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
              {tag}
            </BlurReveal>
          )}
          <BlurReveal as="h2" words={title} delay={0.05} className="max-w-[24ch] text-balance text-[length:var(--text-h1)] font-light" />
          {description && (
            <BlurReveal as="p" delay={0.15} className="max-w-[28rem] text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">
              {description}
            </BlurReveal>
          )}
        </div>

        <div ref={gridRef} className="relative">
          <div ref={hostRef} className="pointer-events-none absolute inset-0 z-10" />

          <ul className="grid grid-cols-1 gap-4 md:grid-cols-6">
            {items.map((item, index) => (
              <motion.li
                key={index}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-5%" }}
                transition={{ duration: 0.8, ease, delay: (index % 3) * 0.1 }}
                className={cn("group relative flex flex-col", spans[index % spans.length])}
              >
                <article className="kit-card flex h-full flex-col overflow-hidden transition-all duration-300 hover:border-accent/40">
                  <div className="flex items-center justify-between p-6 pb-2">
                    <p aria-hidden="true" className="whitespace-nowrap font-mono text-[length:var(--text-label)] text-muted-foreground">
                      {`[ ${pad(index + 1)} ]`}
                    </p>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-accent/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      Interactive Particle
                    </span>
                  </div>

                  <div
                    ref={(el) => {
                      slotRefs.current[index] = el;
                    }}
                    className="relative aspect-[16/10] w-full"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_12%,transparent)_1px,transparent_1.5px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-6 pt-2">
                    <h3 className="text-balance text-[length:var(--text-h3)] font-light text-foreground">{item.title}</h3>
                    {item.description && (
                      <p className="text-balance text-[length:var(--text-body)] leading-[1.45] text-muted-foreground">{item.description}</p>
                    )}
                    {item.href && (
                      <a href={item.href} className="btn-link mt-auto inline-flex self-start pt-3 text-[length:var(--text-small)] text-accent">
                        {item.linkText ?? linkText}
                      </a>
                    )}
                  </div>
                </article>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ServicesTiltCards;
