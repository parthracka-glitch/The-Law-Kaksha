import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { ReadingVaultSection } from "@/features/courses/components/ReadingVaultSection";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";

export const metadata: Metadata = {
  title: "Free Sample PDFs | The Law Kaksha",
  description:
    "Preview official CA Foundation Business Laws and CSEET sample PDFs inside The Law Kaksha Online PDF Reading Vault before enrolling.",
};

export default function SamplePdfsPage() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F5FAFF] text-[#102347] flex flex-col justify-between">
      {/* Pastel Sky-Blue Hero with Embedded Floating Navbar */}
      <section
        className="relative pt-2 pb-10 sm:pb-12 overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #DDEEFF 0%, #EDF6FF 65%, #F5FAFF 100%)",
        }}
      >
        <Navbar />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 text-center space-y-3.5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#D4E7FF] text-xs font-bold text-[#1D6CE0] shadow-xs">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Free Sample PDFs</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#102347] tracking-tight leading-[1.1]">
            Preview Our Study Notes &amp; Question Banks
          </h1>
          <p className="text-sm sm:text-base text-[#4A607D] max-w-2xl mx-auto leading-relaxed font-medium">
            Explore authentic sample chapters from CA Foundation &amp; CSEET
            directly inside our secure in-browser Reading Vault.
          </p>
        </div>
      </section>

      <main className="flex-1 w-full">
        <ReadingVaultSection />
      </main>

      <Footer />
      <FloatingWhatsAppSupport />
    </div>
  );
}
