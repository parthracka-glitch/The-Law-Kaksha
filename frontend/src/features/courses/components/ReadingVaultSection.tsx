"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Lock, ShieldCheck, BookOpenCheck } from "lucide-react";
import { SecurePdfReader } from "@/components/SecurePdfReader";
import { apiRequest } from "@/lib/api";
import { VAULT_SAMPLES, type VaultSampleItem } from "../data/catalog";

const SAMPLE_PDF_MAP: Record<string, string> = {
  "sample-contract-u1": "/samples/Unit 1 - Nature of Contracts.pdf",
  "sample-soga-u1": "/samples/sale-of-goods-unit-1.pdf",
  "sample-cseet-l7": "/samples/Lesson 7 Introduction to Management (Comprehensive Notes).pdf",
  "sample-qbank-p1": "/samples/Question Bank Part 1- Sample Copy.pdf",
};

interface ApiSampleResource {
  id: string;
  course?: string;
  actName?: string;
  title: string;
  sampleUrl?: string;
  samplePdfUrl?: string;
  pdfUrl?: string;
  fileUrl?: string;
  previewPagesLimit?: number;
}

interface ActiveSampleState {
  title: string;
  actName: string;
  pdfUrl: string;
  previewPagesLimit: number;
}

function mapApiResourceToVaultItem(raw: ApiSampleResource): VaultSampleItem & {
  pdfUrl: string;
  previewPagesLimit: number;
} {
  const courseLower = String(raw.course || "").toLowerCase();
  const isCs = courseLower.includes("cs") || courseLower.includes("cseet");
  return {
    id: raw.id,
    exam: isCs ? "CSEET" : "CA Foundation",
    badgeClass: isCs
      ? "bg-[#E9E4FF] text-[#5B45B8]"
      : "bg-[#D8EDFF] text-[#1E56A0]",
    title: raw.title,
    actName: raw.actName || "Core Study Material",
    pdfUrl:
      raw.sampleUrl ||
      raw.samplePdfUrl ||
      raw.pdfUrl ||
      raw.fileUrl ||
      SAMPLE_PDF_MAP[raw.id] ||
      "/samples/Question Bank Part 1- Sample Copy.pdf",
    previewPagesLimit: Math.max(1, Number(raw.previewPagesLimit || 5)),
  };
}

export function ReadingVaultSection() {
  const [samples, setSamples] = useState<
    (VaultSampleItem & { pdfUrl?: string; previewPagesLimit?: number })[]
  >(VAULT_SAMPLES);
  const [activeSample, setActiveSample] = useState<ActiveSampleState | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadLiveSamples() {
      try {
        const res = await apiRequest<{ resources?: ApiSampleResource[] }>(
          "/api/resources?sampleOnly=true"
        );
        if (!isMounted || !res.success || !res.data) return;
        const list = Array.isArray(res.data.resources) ? res.data.resources : [];
        if (list.length > 0) {
          setSamples(list.map(mapApiResourceToVaultItem));
        } else {
          setSamples([]);
        }
      } catch {
        // Fallback smoothly to VAULT_SAMPLES if offline
      }
    }
    loadLiveSamples();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      id="reading-vault"
      aria-labelledby="reading-vault-heading"
      className="relative w-full bg-gradient-to-b from-[#F2F8FF] to-[#EAF5FF] py-12 sm:py-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="bg-white rounded-[28px] sm:rounded-[34px] border border-[#E3EFFB] shadow-[0_20px_50px_-14px_rgba(16,35,71,0.1)] p-6 sm:p-10 lg:p-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Vault Explanation */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D8EDFF] text-[#1E56A0] text-[12px] font-extrabold tracking-tight mb-4">
                <Lock className="w-3.5 h-3.5" />
                <span>In-Web DRM Codex</span>
              </span>

              <h2
                id="reading-vault-heading"
                className="font-heading font-extrabold text-[clamp(1.75rem,3vw,2.3rem)] leading-[1.15] tracking-[-0.02em] text-[#102347]"
              >
                Online PDF Reading Vault
              </h2>

              <p className="mt-3 text-[15px] text-[#536A83] leading-relaxed font-medium">
                Read structured notes, LDR flowcharts, and question banks
                directly inside your browser with instant digital vault access,
                watermarked protection, and zero heavy downloads.
              </p>

              <div className="mt-5 flex items-center gap-3 p-3.5 rounded-2xl bg-[#F3F9FF] border border-[#E1EFFC]">
                <div className="w-10 h-10 rounded-xl bg-[#D8EDFF] text-[#1E56A0] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <div className="font-heading font-bold text-[#102347]">
                    Instant Digital Vault • Online Browser Reading
                  </div>
                  <div className="text-[#536A83] mt-0.5">
                    Single-device secure reader built for CA &amp; CSEET revision
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Free Sample Notes List */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {samples.length === 0 ? (
                <div className="sm:col-span-2 p-8 rounded-[22px] bg-[#F8FBFF] border border-[#E4F0FC] text-center">
                  <BookOpenCheck className="w-7 h-7 text-[#1E56A0] mx-auto mb-2" />
                  <p className="font-heading text-sm font-bold text-[#102347]">
                    No Free Sample PDFs Published Right Now
                  </p>
                  <p className="text-xs text-[#536A83] mt-1">
                    Sample chapters will appear here as soon as they are enabled by our faculty.
                  </p>
                </div>
              ) : (
                samples.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() =>
                      setActiveSample({
                        title: sample.title,
                        actName: sample.actName,
                        pdfUrl:
                          sample.pdfUrl ||
                          SAMPLE_PDF_MAP[sample.id] ||
                          "/samples/Question Bank Part 1- Sample Copy.pdf",
                        previewPagesLimit: sample.previewPagesLimit || 5,
                      })
                    }
                    className="group text-left flex flex-col justify-between p-4.5 rounded-[22px] bg-[#F8FBFF] border border-[#E4F0FC] hover:bg-white hover:shadow-[0_12px_28px_-8px_rgba(16,35,71,0.12)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${sample.badgeClass}`}
                        >
                          {sample.exam}
                        </span>
                        <BookOpenCheck className="w-4 h-4 text-[#536A83]" />
                      </div>
                      <h3 className="font-heading text-[14.5px] font-extrabold text-[#102347] leading-snug">
                        {sample.title}
                      </h3>
                      <p className="text-[12px] font-medium text-[#536A83] mt-1">
                        {sample.actName}
                      </p>
                    </div>

                    <div className="mt-3.5 inline-flex items-center gap-1 text-[12px] font-bold text-[#1E56A0]">
                      <span>Preview in Vault</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {activeSample && (
        <SecurePdfReader
          isOpen={true}
          onClose={() => setActiveSample(null)}
          pdfUrl={activeSample.pdfUrl}
          title={`${activeSample.title} (${activeSample.actName})`}
          previewPagesLimit={activeSample.previewPagesLimit}
          isPurchased={false}
        />
      )}
    </section>
  );
}
