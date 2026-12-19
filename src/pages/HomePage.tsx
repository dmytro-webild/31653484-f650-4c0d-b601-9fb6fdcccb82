import HeroDrift from "@/components/sections/hero/HeroDrift";
import ServicesTiltCards from "@/components/sections/features/ServicesTiltCards";
import ProcessFillSteps from "@/components/sections/features/ProcessFillSteps";
import AboutParticleShape from "@/components/sections/about/AboutParticleShape";
import TestimonialPaperCarousel from "@/components/sections/testimonial/TestimonialPaperCarousel";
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
          description="Bold websites. Powerful apps. Scroll-stopping content. Digital experiences engineered to stand out."
          tags={[
            "Creative Technology",
            "App Development",
            "Media Production"
          ]}
          primaryButton={{
            text: "Start Your Project",
            href: "#contact"
          }}
          introDelay={1.4}
        />
      </div>

      <div id="services" data-webild-section="ServicesTiltCards" data-webild-section-id="ServicesTiltCards-1" data-section="services">
        <ServicesTiltCards
          tag="SERVICES"
          title="Everything Digital. Exceptionally Done."
          items={[
            {
              title: "Web Design",
              description: "Beautiful, responsive websites built to convert.",
              imageSrc: "https://img.b2bpic.net/free-photo/still-life-graphic-design-office_23-2151345425.jpg",
              imageAlt: "Still life of graphic design office",
              href: "#contact",
              linkText: "Explore design"
            },
            {
              title: "App Development",
              description: "Modern mobile and web applications with exceptional user experiences.",
              imageSrc: "https://img.b2bpic.net/free-photo/man-switching-bulbs-using-voice-command-tablet_482257-8730.jpg",
              imageAlt: "Man switching on bulbs using voice command on tablet",
              href: "#contact",
              linkText: "Build your app"
            },
            {
              title: "Content Creation",
              description: "Engaging digital content that captures attention.",
              imageSrc: "https://img.b2bpic.net/free-photo/top-view-online-psychologist-concept_23-2149407913.jpg",
              imageAlt: "Top view on online psychologist concept",
              href: "#contact",
              linkText: "Create content"
            },
            {
              title: "Media Production",
              description: "Professional video, storytelling, and digital media.",
              imageSrc: "https://img.b2bpic.net/free-photo/professional-camera-tripod_1268-20718.jpg",
              imageAlt: "A professional camera on a tripod",
              href: "#contact",
              linkText: "Start production"
            },
            {
              title: "Ad Creative",
              description: "High-impact advertising designed to drive engagement.",
              imageSrc: "https://img.b2bpic.net/free-photo/internet-social-technology-digital-connection-device_53876-120732.jpg",
              imageAlt: "Internet Social Technology Digital Connection Device",
              href: "#contact",
              linkText: "Launch campaign"
            }
          ]}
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

      <div id="testimonial" data-webild-section="TestimonialPaperCarousel" data-webild-section-id="TestimonialPaperCarousel-1" data-section="testimonial">
        <TestimonialPaperCarousel
          tag="CLIENTS"
          title="Trusted by Visionaries"
          items={[
            {
              quote: "Trumble Media delivered a high-converting web design with glowing visuals and flawless performance that doubled our digital leads in weeks.",
              name: "Sarah J.",
              role: "CMO, TechInnovate",
              imageSrc: "https://img.b2bpic.net/free-photo/charming-carefree-european-female-with-fair-hair-glasses-sitting-near-window-laptop-leaning-hands_197531-21326.jpg",
              imageAlt: "Charming and carefree european female with fair hair in glasses, sitting near window and laptop, leaning on hands."
            },
            {
              quote: "Their app development team built a sleek, ultra-responsive digital platform that completely transformed how our users interact with our service.",
              name: "Michael C.",
              role: "CEO, GrowthSystems",
              imageSrc: "https://img.b2bpic.net/free-photo/portrait-male-dressed-stylish-blue-suit-grey-background_613910-13647.jpg",
              imageAlt: "Portrait of a male dressed in a stylish blue suit over grey background."
            },
            {
              quote: "From high-impact video production to social content creation, Trumble Media crafted a visual story that made our brand launch unforgettable.",
              name: "Elena R.",
              role: "Creative Lead, StudioLux",
              imageSrc: "https://img.b2bpic.net/free-photo/beautiful-model-with-serious-expression-has-stylish-curly-hair-stands-confident-pose-looks-away-dressed-fashionable-outfit_273609-43132.jpg",
              imageAlt: "Beautiful model with serious expression, has stylish curly hair, stands in confident pose, looks away, dressed in fashionable outfit"
            },
            {
              quote: "The futuristic glassmorphism interface and high-converting ad creative drove huge engagement for our platform right from launch day.",
              name: "David S.",
              role: "Founder, StartUpX",
              imageSrc: "https://img.b2bpic.net/free-photo/portrait-elegant-male-browsing-tablet_23-2148673501.jpg",
              imageAlt: "Portrait of elegant male browsing tablet"
            },
            {
              quote: "Trumble Media combines Apple-level technical execution with strategic design. They delivered our complex web app seamlessly on schedule.",
              name: "Jordan L.",
              role: "Head of Product, AppFlow",
              imageSrc: "https://img.b2bpic.net/free-photo/happy-beautiful-blonde-woman-wearing-white-shirt-standing-co-working-space-holding-notepad-with-papers-posing_74855-9950.jpg",
              imageAlt: "Happy beautiful blonde woman wearing white shirt, standing in co-working space, holding notepad with papers, posing, "
            }
          ]}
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
              description: "Creative strategy and development."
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
          title="Let's create."
          namePlaceholder="Your name"
          emailPlaceholder="Your email"
          buttonText="Let’s Build It"
          successText="Thank you. We will be in touch shortly."
          errorText="Please enter a valid email address."
          sendingText="Sending..."
          sendErrorText="Something went wrong. Please try again."
        />
      </div>
    </>
  );
}
