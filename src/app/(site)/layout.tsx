import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

/** Public website shell: navbar + footer around every marketing/browse page. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
