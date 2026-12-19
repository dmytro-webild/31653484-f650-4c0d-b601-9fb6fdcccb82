import { Outlet, useLocation } from "react-router-dom";
import NavbarDrift from "@/components/navbars/NavbarDrift";
import FooterDrift from "@/components/sections/footer/FooterDrift";

export default function Layout() {
  const location = useLocation();

  if (location.pathname.startsWith("/admin")) {
    return <Outlet />;
  }

  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="default" data-card="filled" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarDrift
          brand="Trumble Media"
          navItems={[
            {
              name: "Services",
              href: "#services",
            },
            {
              name: "Process",
              href: "#process",
            },
            {
              name: "Work",
              href: "#model",
            },
            {
              name: "FAQ",
              href: "#faq",
            },
          ]}
          primaryButton={{
            text: "Start Project",
            href: "#contact",
          }}
        />
      </header>
      <main className="flex-grow" data-button="default" data-card="filled" data-pattern="none">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" data-section="footer">
        <FooterDrift
          brand="TRUMBLE MEDIA"
          note="We Build What’s Next. Engineering high-impact websites, apps, and digital experiences."
          columns={[
            {
              title: "Services",
              links: [
                {
                  text: "Web Design",
                  href: "#services",
                },
                {
                  text: "App Development",
                  href: "#services",
                },
                {
                  text: "Content Creation",
                  href: "#services",
                },
                {
                  text: "Media Production",
                  href: "#services",
                },
              ],
            },
            {
              title: "Agency",
              links: [
                {
                  text: "Overview",
                  href: "#home",
                },
                {
                  text: "Portfolio",
                  href: "#model",
                },
                {
                  text: "Our Process",
                  href: "#process",
                },
                {
                  text: "Client Voices",
                  href: "#testimonial",
                },
              ],
            },
            {
              title: "Connect",
              links: [
                {
                  text: "Start a Project",
                  href: "#contact",
                },
                {
                  text: "Frequently Asked",
                  href: "#faq",
                },
                {
                  text: "Email us",
                  href: "#contact",
                },
                {
                  text: "Owner Portal",
                  href: "/admin",
                },
              ],
            },
          ]}
          copyright="© 2026 Trumble Media. All rights reserved."
        />
      </footer>
    </div>
  );
}
