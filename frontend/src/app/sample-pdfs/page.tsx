import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { SamplePdfsClient } from "@/features/courses/components/SamplePdfsClient";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";

export const metadata: Metadata = {
  title: "Free Sample PDFs | The Law Kaksha",
  description:
    "Explore free sample PDFs from CA Foundation Business Laws and CSEET inside The Law Kaksha Online PDF Reading Vault before enrolling.",
};

export default function SamplePdfsPage() {
  return (
    <div
      className="min-h-screen w-full overflow-x-hidden text-[#102347] flex flex-col justify-between"
      style={{
        background:
          "linear-gradient(180deg, #DDEEFF 0%, #EDF6FF 24%, #F5FAFF 45%, #F5FAFF 100%)",
      }}
    >
      <Navbar />

      <main className="flex-1 w-full">
        <SamplePdfsClient />
      </main>

      <Footer />
      <FloatingWhatsAppSupport />
    </div>
  );
}
