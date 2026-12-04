import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { CoursesHero } from "@/features/courses/components/CoursesHero";
import { CourseCatalogGrid } from "@/features/courses/components/CourseCatalogGrid";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";

export default function CoursesPage() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F6FAFF]">
      <div className="bg-[#98CEFC]">
        <Navbar />
      </div>
      <main>
        <CoursesHero />
        <CourseCatalogGrid />
      </main>
      <Footer />
      <FloatingWhatsAppSupport />
    </div>
  );
}
