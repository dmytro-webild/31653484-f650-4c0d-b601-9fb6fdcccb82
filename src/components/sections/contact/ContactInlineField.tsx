import { useState, type FormEvent } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import BlurReveal from "@/components/kit/BlurReveal";
import { useSiteForm } from "@/components/kit/submitForm";
import { Check, Sparkles } from "lucide-react";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const SERVICE_OPTIONS = [
  "Web & Digital Experiences",
  "Apps & Software",
  "Brand & Identity",
  "Content & Media",
  "Marketing & Growth",
  "AI & Automation",
  "Not Sure / Need Guidance",
];

const BUDGET_OPTIONS = [
  "Flexible / Undecided",
  "Starter Scope",
  "Growth Scope",
  "Enterprise Scope",
];

const TIMELINE_OPTIONS = [
  "Immediate",
  "Short-Term",
  "Medium-Term",
  "Flexible / Long-Term",
];

type ContactInlineFieldProps = {
  title?: string;
  description?: string;
  className?: string;
};

export default function ContactInlineField({
  title = "Let’s Build Something Extraordinary.",
  description = "Have an idea, a business, or a project in mind? Tell us what you’re looking for, and let’s explore what’s possible.",
  className,
}: ContactInlineFieldProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  const form = useSiteForm();

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
    setValidationError(null);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    const formData = new FormData(e.currentTarget);
    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const projectDescription = String(formData.get("projectDescription") || "").trim();

    if (!fullName) {
      e.preventDefault();
      setValidationError("Full Name is required.");
      return;
    }

    if (!email || !/.+@.+\..+/.test(email)) {
      e.preventDefault();
      setValidationError("A valid Email Address is required.");
      return;
    }

    if (selectedServices.length === 0) {
      e.preventDefault();
      setValidationError("Please select at least one service interested in.");
      return;
    }

    if (!projectDescription) {
      e.preventDefault();
      setValidationError("Project Description is required.");
      return;
    }

    setValidationError(null);
    form.onSubmit(e);
  };

  return (
    <section
      id="contact"
      data-drift="hero"
      aria-label="Consultation Form"
      className={cn("relative py-[var(--section-space)]", className)}
    >
      <div className="kit-card mx-auto flex w-[var(--container)] flex-col gap-10 p-6 lg:p-12">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-4 max-w-3xl mx-auto">
          <BlurReveal delay={0.1} className="inline-flex items-center gap-2 px-3.5 py-1 text-xs font-mono uppercase tracking-widest text-accent border border-accent/30 bg-accent/10 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Consultation & Lead Capture</span>
          </BlurReveal>

          <BlurReveal as="h2" delay={0.15} className="text-balance text-[length:var(--text-display)] font-heading font-bold text-foreground">
            {title}
          </BlurReveal>

          <BlurReveal as="p" delay={0.2} className="text-balance text-muted-foreground text-base sm:text-lg max-w-2xl">
            {description}
          </BlurReveal>
        </div>

        {/* Form Container */}
        <BlurReveal delay={0.25} className="w-full max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            {form.honeypot}

            {/* Email routing meta parameters */}
            <input type="hidden" name="_to" value="nicholas@trumblemedia.com" />
            <input type="hidden" name="_subject" value="New Trumble Media Project Inquiry" />
            <input type="hidden" name="services" value={selectedServices.join(", ")} />

            {/* Contact Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="flex flex-col gap-2">
                <label htmlFor="fullName" className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                  Full Name <span className="text-accent">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  placeholder="Nicholas Trumble"
                  className="h-12 px-4 rounded-none border border-[#2D313A] bg-[#121418] text-white placeholder:text-muted-foreground/70 text-sm sm:text-base focus:border-accent focus:bg-[#181B22] focus:outline-none transition-colors"
                  onChange={() => setValidationError(null)}
                />
              </div>

              {/* Business Name */}
              <div className="flex flex-col gap-2">
                <label htmlFor="businessName" className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                  Business Name
                </label>
                <input
                  id="businessName"
                  name="businessName"
                  type="text"
                  placeholder="Trumble Media"
                  className="h-12 px-4 rounded-none border border-[#2D313A] bg-[#121418] text-white placeholder:text-muted-foreground/70 text-sm sm:text-base focus:border-accent focus:bg-[#181B22] focus:outline-none transition-colors"
                />
              </div>

              {/* Email Address */}
              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                  Email Address <span className="text-accent">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="nicholas@trumblemedia.com"
                  className="h-12 px-4 rounded-none border border-[#2D313A] bg-[#121418] text-white placeholder:text-muted-foreground/70 text-sm sm:text-base focus:border-accent focus:bg-[#181B22] focus:outline-none transition-colors"
                  onChange={() => setValidationError(null)}
                />
              </div>

              {/* Phone Number */}
              <div className="flex flex-col gap-2">
                <label htmlFor="phone" className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder=""
                  className="h-12 px-4 rounded-none border border-[#2D313A] bg-[#121418] text-white placeholder:text-muted-foreground/70 text-sm sm:text-base focus:border-accent focus:bg-[#181B22] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Services Selection (Multi-select) */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                  Services Interested In <span className="text-accent">*</span>
                </label>
                <span className="text-[11px] font-mono text-muted-foreground">
                  (Select all that apply)
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {SERVICE_OPTIONS.map((service) => {
                  const active = selectedServices.includes(service);
                  return (
                    <button
                      key={service}
                      type="button"
                      onClick={() => toggleService(service)}
                      className={cn(
                        "inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono transition-all duration-200 border cursor-pointer select-none",
                        active
                          ? "bg-accent text-accent-foreground border-accent font-semibold shadow-lg shadow-accent/20"
                          : "bg-[#121418] text-gray-300 border-[#2D313A] hover:border-accent/50 hover:text-white"
                      )}
                    >
                      <span className={cn(
                        "w-4 h-4 rounded-full border flex items-center justify-center text-[10px]",
                        active ? "border-accent-foreground bg-accent-foreground text-accent" : "border-border bg-transparent"
                      )}>
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span>{service}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget & Timeline Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Estimated Budget */}
              <div className="flex flex-col gap-2">
                <label htmlFor="estimatedBudget" className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                  Estimated Budget
                </label>
                <select
                  id="estimatedBudget"
                  name="estimatedBudget"
                  defaultValue=""
                  className="h-12 px-4 rounded-none border border-[#2D313A] bg-[#121418] text-white text-sm sm:text-base focus:border-accent focus:bg-[#181B22] focus:outline-none transition-colors"
                >
                  <option value="" disabled className="bg-[#121418] text-muted-foreground">Select estimated budget...</option>
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#121418] text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Desired Timeline */}
              <div className="flex flex-col gap-2">
                <label htmlFor="desiredTimeline" className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                  Desired Timeline
                </label>
                <select
                  id="desiredTimeline"
                  name="desiredTimeline"
                  defaultValue=""
                  className="h-12 px-4 rounded-none border border-[#2D313A] bg-[#121418] text-white text-sm sm:text-base focus:border-accent focus:bg-[#181B22] focus:outline-none transition-colors"
                >
                  <option value="" disabled className="bg-[#121418] text-muted-foreground">Select desired timeline...</option>
                  {TIMELINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="bg-[#121418] text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Project Description */}
            <div className="flex flex-col gap-2">
              <label htmlFor="projectDescription" className="text-xs font-mono uppercase tracking-wider text-gray-200 font-medium">
                Project Description <span className="text-accent">*</span>
              </label>
              <textarea
                id="projectDescription"
                name="projectDescription"
                required
                rows={4}
                placeholder="Tell us about your project, goals, key requirements, and target timeline..."
                className="p-4 rounded-none border border-[#2D313A] bg-[#121418] text-white placeholder:text-muted-foreground/70 text-sm sm:text-base focus:border-accent focus:bg-[#181B22] focus:outline-none transition-colors resize-y min-h-[120px]"
                onChange={() => setValidationError(null)}
              />
            </div>

            {/* Validation & Status Messages */}
            {validationError && (
              <p className="text-xs font-mono text-accent bg-accent/10 border border-accent/30 p-3">
                {validationError}
              </p>
            )}

            {form.failed && (
              <p className="text-xs font-mono text-accent bg-accent/10 border border-accent/30 p-3">
                {form.error || "Submission failed. Please check your connection and try again."}
              </p>
            )}

            {form.sent && (
              <div className="p-4 bg-accent/10 border border-accent/40 text-foreground text-sm font-mono flex flex-col gap-1">
                <span className="font-bold text-accent">Inquiry Received!</span>
                <span>Thank you. Your consultation details have been sent directly to <strong className="underline text-foreground">nicholas@trumblemedia.com</strong>. We will review your project and get back to you shortly.</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={form.sending || form.sent}
                className="w-full sm:w-auto min-w-[240px] group flex gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <div className="btn-primary flex-1">
                  <p className="btn-label">
                    {form.sending ? "Sending Inquiry..." : form.sent ? "Inquiry Sent" : "Send My Project Inquiry"}
                  </p>
                </div>
                <div className="btn-primary btn-star shrink-0" aria-hidden="true">
                  <svg viewBox="0 0 22 22" className="w-5 h-5 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] group-hover:rotate-90 group-focus-visible:rotate-90">
                    <path d="M11 2v18M2 11h18M4.6 4.6l12.8 12.8M17.4 4.6 4.6 17.4" stroke="currentColor" strokeWidth="1.4" fill="none" />
                  </svg>
                </div>
              </button>

              <a
                href="#contact"
                className="btn-secondary w-full sm:w-auto text-center"
              >
                <span className="btn-label">Book a Free Consultation</span>
              </a>
            </div>
          </form>
        </BlurReveal>
      </div>
    </section>
  );
}