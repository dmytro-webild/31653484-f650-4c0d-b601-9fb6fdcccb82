import HeroDrift from "@/components/sections/hero/HeroDrift";
import AboutSection from "@/components/sections/about/AboutSection";
import ServicesTiltCards from "@/components/sections/features/ServicesTiltCards";
import ProcessFillSteps from "@/components/sections/features/ProcessFillSteps";
import AboutParticleShape from "@/components/sections/about/AboutParticleShape";
import CreativeLabShowcase from "@/components/sections/showcase/CreativeLabShowcase";
import FaqPaperAccordion from "@/components/sections/faq/FaqPaperAccordion";
import ContactInlineField from "@/components/sections/contact/ContactInlineField";
import ParticleDriftStage from "@/components/kit/ParticleDriftStage";
import LoaderParticleCount from "@/components/loaders/LoaderParticleCount";

export default function HomePage() {
  return (
    <>
      <ParticleDriftStage
        variant="drift"
      />

      <LoaderParticleCount
        brand="Trumble Media"
        label="Initializing digital experience"
        introDelay={1.4}
      />

      <div id="home" data-webild-section="HeroDrift" data-webild-section-id="HeroDrift-1" data-section="home">
        <HeroDrift
          title="WE BUILD WHAT’S NEXT."
          description="From powerful websites and intelligent applications to memorable digital content, Trumble Media turns ambitious ideas into useful digital experiences. We combine design, technology, and strategy to help businesses connect with customers and grow."
          tags={[
            "Creative Technology",
            "App Development",
            "Media Production"
          ]}
          primaryButton={{
            text: "Start Your Project",
            href: "#contact"
          }}
          secondaryButton={{
            text: "Book a Free Consultation",
            href: "#contact"
          }}
          introDelay={1.4}
        />
      </div>

      <div id="about" data-webild-section="AboutSection" data-webild-section-id="AboutSection-1" data-section="about">
        <AboutSection
          tag="ABOUT TRUMBLE MEDIA"
          title="Creative Thinking. Technical Execution."
          description="Trumble Media brings website development, software, branding, media production, digital marketing, and AI automation together in one creative technology company. Whether you’re launching a business, refreshing an established brand, or exploring a new idea, we focus on thoughtful design, practical functionality, and solutions tailored to your goals."
          buttonText="Discuss Your Project"
          buttonHref="#contact"
        />
      </div>

      <div id="services" data-webild-section="ServicesTiltCards" data-webild-section-id="ServicesTiltCards-1" data-section="services">
        <ServicesTiltCards
          tag="SERVICES"
          title="Everything Digital. Exceptionally Done."
          linkText="Start Your Project"
        />
      </div>

      <div id="process" data-webild-section="ProcessFillSteps" data-webild-section-id="ProcessFillSteps-1" data-section="process">
        <ProcessFillSteps
          tag="OUR PROCESS"
          title="The Path to Extraordinary."
          items={[
            {
              title: "Discover",
              description: "Understand the vision and goals."
            },
            {
              title: "Design",
              description: "Develop creative concepts and strategy."
            },
            {
              title: "Build",
              description: "Create exceptional experiences."
            },
            {
              title: "Launch",
              description: "Deliver and refine with precision."
            }
          ]}
        />
      </div>

      <div id="model" data-webild-section="AboutParticleShape" data-webild-section-id="AboutParticleShape-1" data-section="model">
        <AboutParticleShape
          title="Work That Speaks for Itself."
          description="A showcase of our recent high-impact digital projects."
          note="High-impact digital showcases."
          hint="Hover to interact"
          touchHint="Drag to interact"
          primaryButton={{
            text: "Explore Our Work",
            href: "#contact"
          }}
        />
      </div>

      <div id="creative-lab" data-webild-section="CreativeLabShowcase" data-webild-section-id="CreativeLabShowcase-1" data-section="creative-lab">
        <CreativeLabShowcase
          tag="THE CREATIVE LAB"
          title="Exploring what’s possible through design, technology, and digital innovation."
          description="An experimental laboratory pushing the boundaries of interactive 3D, generative systems, and spatial web experiences."
        />
      </div>

      <div id="faq" data-webild-section="FaqPaperAccordion" data-webild-section-id="FaqPaperAccordion-1" data-section="faq">
        <FaqPaperAccordion
          title="Frequently Asked"
          items={[
            {
              title: "What is your process?",
              description: "We follow a discovery-driven approach."
            },
            {
              title: "What do you specialize in?",
              description: "We specialize in Web & Digital Experiences, Apps & Software, Brand & Identity, Content & Media, Marketing & Growth, and AI & Automation."
            },
            {
              title: "How long do projects take?",
              description: "Timelines vary by scope."
            },
            {
              title: "What is the typical budget?",
              description: "We provide customized quotes."
            },
            {
              title: "How do we get started?",
              description: "Reach out via our contact form to discuss your goals and schedule an initial discovery consultation."
            }
          ]}
        />
      </div>

      <div id="contact" data-webild-section="ContactInlineField" data-webild-section-id="ContactInlineField-1" data-section="contact">
        <ContactInlineField
          title="Let’s Build Something Extraordinary."
          description="Have an idea, a business, or a project in mind? Tell us what you’re looking for, and let’s explore what’s possible."
        />
      </div>
    </>
  );
}
