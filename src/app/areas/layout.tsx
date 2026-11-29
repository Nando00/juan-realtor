import { ContactBanner } from "@/components/contact";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "../blog/blog.css";
import "./areas.css";

export default function AreasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader areas />
      <main id="main">
        {children}
        <ContactBanner />
      </main>
      <SiteFooter />
    </>
  );
}
