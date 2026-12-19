import { Navbar } from "@/components/layout/navbar";
import { TabBar } from "@/components/layout/tab-bar";
import { Footer } from "@/components/layout/footer";

/** Public website shell: navbar, footer and phone tab bar around every marketing/browse page. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <TabBar />
    </>
  );
}
