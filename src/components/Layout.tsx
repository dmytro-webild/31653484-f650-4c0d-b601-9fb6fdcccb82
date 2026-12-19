import { Outlet } from "react-router-dom";
import NavbarDrift from "@/components/navbars/NavbarDrift";
import FooterDrift from "@/components/sections/footer/FooterDrift";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="default" data-card="filled" data-pattern="none">
      <header data-webild-section="Header">
        <NavbarDrift
          brand="Trumble Media"
          navItems={[
            {
              name: "About",
              href: "#about",
            },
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
              name: "Creative Lab",
              href: "#creative-lab",
            },
            {
              name: "FAQ",
              href: "#faq",
            },
          ]}
          primaryButton={{
            text: "Start Your Project",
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
                  text: "Web & Digital",
                  href: "#services",
                },
                {
                  text: "Apps & Software",
                  href: "#services",
                },
                {
                  text: "Brand & Identity",
                  href: "#services",
                },
                {
                  text: "Content & Media",
                  href: "#services",
                },
                {
                  text: "Marketing & Growth",
                  href: "#services",
                },
                {
                  text: "AI & Automation",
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
                  text: "About Us",
                  href: "#about",
                },
                {
                  text: "Our Process",
                  href: "#process",
                },
                {
                  text: "Portfolio",
                  href: "#model",
                },
                {
                  text: "Creative Lab",
                  href: "#creative-lab",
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
              ],
            },
          ]}
          copyright="© 2026 Trumble Media. All rights reserved."
        />
      </footer>
    </div>
  );
}
