import { ButtonLink } from "@/components/ui/Button";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="container-sr space-y-6 py-28">
        <p className="eyebrow text-gray">404 / Page not found</p>
        <h1 className="display">This address doesn’t exist.</h1>
        <p className="lead">The page may have moved. Try our projects instead.</p>
        <ButtonLink href="/projects">Explore our projects</ButtonLink>
      </main>
      <SiteFooter />
    </>
  );
}
