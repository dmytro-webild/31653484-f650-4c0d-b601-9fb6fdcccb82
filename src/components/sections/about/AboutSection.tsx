import BlurReveal from "@/components/kit/BlurReveal";
import StarButton from "@/components/kit/StarButton";

type AboutSectionProps = {
  tag?: string;
  title?: string;
  description?: string;
  buttonText?: string;
  buttonHref?: string;
  className?: string;
};

export default function AboutSection({
  tag = "ABOUT TRUMBLE MEDIA",
  title = "Creative Thinking. Technical Execution.",
  description = "Trumble Media brings website development, software, branding, media production, digital marketing, and AI automation together in one creative technology company. Whether you’re launching a business, refreshing an established brand, or exploring a new idea, we focus on thoughtful design, practical functionality, and solutions tailored to your goals.",
  buttonText = "Discuss Your Project",
  buttonHref = "#contact",
  className,
}: AboutSectionProps) {
  return (
    <section aria-label="About Trumble Media" className={`relative py-[var(--section-space)] text-foreground ${className ?? ""}`}>
      <div className="mx-auto flex w-[var(--container)] flex-col gap-8">
        <div className="relative flex flex-col gap-8 border border-border bg-[color-mix(in_srgb,var(--background)_85%,transparent)] p-[1.375rem] backdrop-blur-[14px] lg:p-12">
          <div className="flex flex-col gap-4">
            {tag && (
              <BlurReveal as="p" className="font-mono text-[length:var(--text-label)] uppercase tracking-[var(--label-tracking)] text-muted-foreground">
                {tag}
              </BlurReveal>
            )}
            <BlurReveal
              as="h2"
              words={title}
              delay={0.05}
              className="max-w-[28ch] text-balance text-[length:var(--text-h1)] font-light text-foreground"
            />
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <BlurReveal
                as="p"
                delay={0.15}
                className="text-balance text-base sm:text-lg lg:text-xl font-normal leading-relaxed text-[#A8ADB5]"
              >
                {description}
              </BlurReveal>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <BlurReveal delay={0.25} className="w-full sm:w-auto">
                <StarButton text={buttonText} href={buttonHref} className="w-full sm:w-auto" />
              </BlurReveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
