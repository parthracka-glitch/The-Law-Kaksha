"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FileText,
  UploadCloud,
  RefreshCw,
  ExternalLink,
  Eye,
  Plus,
  Trash2,
  BookOpen,
  CheckCircle2,
  Sparkles,
  MinusCircle,
} from "lucide-react";
import {
  AdminPageHeader,
  AdminStatCard,
  AdminCard,
  AdminSearchBar,
  AdminBadge,
  AdminButton,
  AdminIconButton,
  AdminEmptyState,
  AdminModal,
  AdminInput,
  AdminSelect,
} from "@/components/admin/ui";

export interface AdminSamplePdfItem {
  id: string;
  sourceType: "content_item" | "resource";
  title: string;
  course: string;
  actName: string;
  unitTitle?: string;
  type: string;
  isSample: boolean;
  previewPagesLimit: number;
  pdfUrl: string;
  sampleUrl?: string;
  isStandalone?: boolean;
  createdAt?: string | null;
}

export interface AdminSamplePdfsTabProps {
  adminFetch: (endpoint: string, init?: RequestInit) => Promise<Response>;
  showToast: (msg: string) => void;
  onUploadFile: (
    file: File,
    onSuccess: (url: string, publicId?: string) => void
  ) => Promise<void>;
  isUploadingFile: boolean;
  onPreviewPdf?: (item: { title: string; pdfUrl: string; isSample?: boolean }) => void;
}

function formatCourseLabel(course: string): { label: string; isCs: boolean } {
  const lower = String(course || "").toLowerCase();
  if (lower.includes("cs") || lower.includes("cseet")) {
    return { label: "CSEET", isCs: true };
  }
  return { label: "CA Foundation", isCs: false };
}

export function AdminSamplePdfsTab({
  adminFetch,
  showToast,
  onUploadFile,
  isUploadingFile,
  onPreviewPdf,
}: AdminSamplePdfsTabProps) {
  const [items, setItems] = useState<AdminSamplePdfItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [courseFilter, setCourseFilter] = useState<"all" | "ca" | "cs">("all");

  // Upload Standalone Sample Modal
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);
  const [isSavingSample, setIsSavingSample] = useState<boolean>(false);
  const [formTitle, setFormTitle] = useState<string>("");
  const [formCourse, setFormCourse] = useState<string>("ca-foundation");
  const [formActName, setFormActName] = useState<string>("The Indian Contract Act, 1872");
  const [formType, setFormType] = useState<string>("notes");
  const [formPagesLimit, setFormPagesLimit] = useState<number>(5);
  const [formPdfUrl, setFormPdfUrl] = useState<string>("");
  const [formPublicId, setFormPublicId] = useState<string>("");
  const [formError, setFormError] = useState<string>("");

  const adminFetchRef = useRef(adminFetch);
  useEffect(() => {
    adminFetchRef.current = adminFetch;
  }, [adminFetch]);

  const loadSampleItems = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminFetchRef.current("/api/admin/sample-pdfs");
      const data = await res.json();
      if (data?.success && Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch {
      showToast("Unable to load sample PDFs right now.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSampleItems();
  }, [loadSampleItems]);

  const handleToggleSample = async (
    item: AdminSamplePdfItem,
    nextIsSample: boolean,
    nextLimit?: number
  ) => {
    setTogglingId(item.id);
    const limit = nextLimit ?? item.previewPagesLimit ?? 5;
    try {
      const res = await adminFetchRef.current(`/api/admin/sample-pdfs/${item.id}/toggle`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSample: nextIsSample, previewPagesLimit: limit }),
      });
      const data = await res.json();
      if (data?.success) {
        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id
              ? { ...x, isSample: nextIsSample, previewPagesLimit: limit }
              : x
          )
        );
        showToast(
          nextIsSample
            ? `"${item.title}" is now live on /sample-pdfs`
            : `"${item.title}" removed from Free Sample PDFs`
        );
      } else {
        showToast(data?.message || "Failed to update sample status.");
      }
    } catch {
      showToast("Network error updating sample status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteStandalone = async (item: AdminSamplePdfItem) => {
    setTogglingId(item.id);
    try {
      const res = await adminFetchRef.current(`/api/admin/sample-pdfs/${item.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data?.success) {
        if (item.isStandalone) {
          setItems((prev) => prev.filter((x) => x.id !== item.id));
          showToast(`Deleted sample PDF "${item.title}".`);
        } else {
          setItems((prev) =>
            prev.map((x) => (x.id === item.id ? { ...x, isSample: false } : x))
          );
          showToast(`Removed "${item.title}" from Free Sample PDFs.`);
        }
      }
    } catch {
      showToast("Error removing sample PDF.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateStandaloneSample = async () => {
    if (!formTitle.trim()) {
      setFormError("Please enter a title for the sample PDF.");
      return;
    }
    if (!formPdfUrl.trim()) {
      setFormError("Please upload a PDF file or provide a valid PDF URL.");
      return;
    }
    setFormError("");
    setIsSavingSample(true);
    try {
      const res = await adminFetchRef.current("/api/admin/sample-pdfs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formTitle.trim(),
          course: formCourse,
          actName: formActName.trim() || "Core Study Material",
          type: formType,
          previewPagesLimit: formPagesLimit,
          pdfUrl: formPdfUrl.trim(),
          cloudinaryPublicId: formPublicId,
        }),
      });
      const data = await res.json();
      if (data?.success && data.item) {
        await loadSampleItems();
        setUploadModalOpen(false);
        setFormTitle("");
        setFormPdfUrl("");
        setFormPublicId("");
        setFormPagesLimit(5);
        showToast("New sample PDF published to /sample-pdfs!");
      } else {
        setFormError(data?.message || "Failed to publish sample PDF.");
      }
    } catch {
      setFormError("Network error while saving sample PDF.");
    } finally {
      setIsSavingSample(false);
    }
  };

  const liveSamples = useMemo(() => items.filter((i) => i.isSample), [items]);
  const libraryItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((i) => {
      if (i.isSample) return false;
      const { isCs } = formatCourseLabel(i.course);
      if (courseFilter === "ca" && isCs) return false;
      if (courseFilter === "cs" && !isCs) return false;
      if (!q) return true;
      return (
        i.title.toLowerCase().includes(q) ||
        i.actName.toLowerCase().includes(q) ||
        (i.unitTitle || "").toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, courseFilter]);

  const stats = useMemo(() => {
    const caCount = liveSamples.filter((i) => !formatCourseLabel(i.course).isCs).length;
    const csCount = liveSamples.filter((i) => formatCourseLabel(i.course).isCs).length;
    return {
      liveCount: liveSamples.length,
      libraryCount: items.length,
      caCount,
      csCount,
    };
  }, [liveSamples, items]);

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
      <AdminPageHeader
        title="Website Free Sample PDFs"
        subtitle="Choose which course PDFs appear on the main website (/sample-pdfs) or upload standalone free previews."
        actions={
          <>
            <AdminButton
              variant="secondary"
              size="sm"
              loading={loading}
              onClick={loadSampleItems}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </AdminButton>
            <a
              href="/sample-pdfs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[var(--lk-admin-border)] hover:bg-[var(--lk-admin-bg)] text-xs font-semibold text-[var(--lk-admin-text)] transition-colors"
            >
              <span>View /sample-pdfs</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--lk-admin-primary)]" />
            </a>
            <AdminButton
              variant="primary"
              size="sm"
              onClick={() => {
                setFormError("");
                setUploadModalOpen(true);
              }}
              leftIcon={<UploadCloud className="w-3.5 h-3.5" />}
            >
              Upload Sample PDF
            </AdminButton>
          </>
        }
      />

      {/* 2. KPI SUMMARY */}
      <div className="lk-admin-kpi-grid">
        <AdminStatCard
          label="Live Website Samples"
          value={stats.liveCount}
          icon={<CheckCircle2 className="w-5 h-5" />}
          tone="green"
          trend="Visible on /sample-pdfs"
          trendDirection="neutral"
        />
        <AdminStatCard
          label="Total Library PDFs"
          value={stats.libraryCount}
          icon={<FileText className="w-5 h-5" />}
          tone="blue"
          trend="Available to feature"
          trendDirection="neutral"
        />
        <AdminStatCard
          label="CA Foundation Samples"
          value={stats.caCount}
          icon={<BookOpen className="w-5 h-5" />}
          tone="lavender"
          trend="Active free previews"
          trendDirection="neutral"
        />
        <AdminStatCard
          label="CSEET Samples"
          value={stats.csCount}
          icon={<Sparkles className="w-5 h-5" />}
          tone="yellow"
          trend="Active free previews"
          trendDirection="neutral"
        />
      </div>

      {/* 3. CURRENTLY LIVE ON /sample-pdfs */}
      <AdminCard className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--lk-admin-border)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--lk-admin-text)]">
              Currently Live on Main Website (/sample-pdfs)
            </h2>
            <p className="text-xs text-[var(--lk-admin-text-secondary)]">
              Visitors can preview these PDFs for free inside the Online PDF Reading Vault.
            </p>
          </div>
          <AdminBadge variant="success" dot>
            {liveSamples.length} Active on Website
          </AdminBadge>
        </div>

        {liveSamples.length === 0 ? (
          <AdminEmptyState
            icon={<FileText className="w-6 h-6" />}
            title="No custom sample PDFs selected"
            description="Toggle any PDF from your library below or upload a new standalone sample PDF to display it on /sample-pdfs."
            className="py-10"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {liveSamples.map((item) => {
              const courseInfo = formatCourseLabel(item.course);
              const isBusy = togglingId === item.id;

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[var(--lk-admin-bg)]/65 border border-[var(--lk-admin-border)] flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <AdminBadge variant={courseInfo.isCs ? "lavender" : "info"}>
                          {courseInfo.label}
                        </AdminBadge>
                        {item.isStandalone && (
                          <AdminBadge variant="warning">Standalone Sample</AdminBadge>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[var(--lk-admin-text)] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[var(--lk-admin-text-secondary)] mt-0.5 truncate">
                        {item.actName}
                        {item.unitTitle ? ` • ${item.unitTitle}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {onPreviewPdf && (item.sampleUrl || item.pdfUrl) && (
                        <AdminIconButton
                          size="sm"
                          variant="primary"
                          aria-label="Preview PDF"
                          title="Preview PDF"
                          onClick={() =>
                            onPreviewPdf({
                              title: item.title,
                              pdfUrl: item.sampleUrl || item.pdfUrl,
                              isSample: true,
                            })
                          }
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </AdminIconButton>
                      )}
                      <AdminIconButton
                        size="sm"
                        variant="danger"
                        disabled={isBusy}
                        aria-label={
                          item.isStandalone
                            ? "Delete Sample PDF"
                            : "Remove from Free Sample List"
                        }
                        title={
                          item.isStandalone
                            ? "Delete Sample PDF"
                            : "Remove from Free Sample List"
                        }
                        onClick={() => handleDeleteStandalone(item)}
                      >
                        {item.isStandalone ? (
                          <Trash2 className="w-3.5 h-3.5" />
                        ) : (
                          <MinusCircle className="w-3.5 h-3.5" />
                        )}
                      </AdminIconButton>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--lk-admin-border)]/70 text-xs">
                    <label className="flex items-center gap-2 text-[var(--lk-admin-text-secondary)] font-medium">
                      <span>Preview limit:</span>
                      <select
                        value={item.previewPagesLimit || 5}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleToggleSample(item, true, Number(e.target.value))
                        }
                        className="px-2 py-1 rounded-lg bg-white border border-[var(--lk-admin-border)] text-xs font-semibold text-[var(--lk-admin-text)] cursor-pointer"
                      >
                        {[2, 3, 5, 8, 10, 15, 20].map((n) => (
                          <option key={n} value={n}>
                            {n} pages
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleSample(item, false)}
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer disabled:opacity-50"
                    >
                      Remove from Samples
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminCard>

      {/* 4. ADD ANY EXISTING COURSE PDF TO WEBSITE SAMPLES */}
      <AdminCard className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[var(--lk-admin-border)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--lk-admin-text)]">
              Add Existing Study Material PDFs to Website Samples
            </h2>
            <p className="text-xs text-[var(--lk-admin-text-secondary)]">
              Enable any uploaded chapter notes, flowcharts, or question bank to show on /sample-pdfs without re-uploading.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full sm:w-64">
              <AdminSearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search PDFs or acts..."
                ariaLabel="Search study library PDFs"
              />
            </div>
            <select
              aria-label="Filter library PDFs by course"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value as "all" | "ca" | "cs")}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[var(--lk-admin-border)] text-xs font-semibold text-[var(--lk-admin-text)] cursor-pointer"
            >
              <option value="all">All Courses</option>
              <option value="ca">CA Foundation</option>
              <option value="cs">CSEET</option>
            </select>
          </div>
        </div>

        {libraryItems.length === 0 ? (
          <AdminEmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title="No additional PDFs found"
            description="All matching PDFs are either already featured above or none match your search."
            className="py-10"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px] text-xs">
              <thead className="bg-[var(--lk-admin-bg)]/70 border-b border-[var(--lk-admin-border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--lk-admin-text-secondary)]">
                <tr>
                  <th className="py-3 px-4">PDF Title</th>
                  <th className="py-3 px-4">Course &amp; Subject</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--lk-admin-border)]/70">
                {libraryItems.map((item) => {
                  const courseInfo = formatCourseLabel(item.course);
                  const isBusy = togglingId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[var(--lk-admin-bg)]/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-[var(--lk-admin-text)]">
                        {item.title}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <AdminBadge variant={courseInfo.isCs ? "lavender" : "info"}>
                            {courseInfo.label}
                          </AdminBadge>
                          <span className="text-[var(--lk-admin-text-secondary)] truncate max-w-[200px]">
                            {item.actName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 capitalize text-[var(--lk-admin-text-secondary)]">
                        {item.type.replace("_", " ")}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          loading={isBusy}
                          leftIcon={<Plus className="w-3.5 h-3.5 text-[var(--lk-admin-primary)]" />}
                          onClick={() => handleToggleSample(item, true, 5)}
                        >
                          Show on Sample List
                        </AdminButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {/* 5. UPLOAD STANDALONE SAMPLE PDF MODAL */}
      <AdminModal
        open={uploadModalOpen}
        onClose={() => !isSavingSample && setUploadModalOpen(false)}
        title="Upload New Free Sample PDF"
        subtitle="Publish a standalone free preview PDF directly to /sample-pdfs."
        size="sm"
        footer={
          <>
            <AdminButton
              variant="secondary"
              size="sm"
              disabled={isSavingSample}
              onClick={() => setUploadModalOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton
              variant="primary"
              size="sm"
              loading={isSavingSample || isUploadingFile}
              onClick={handleCreateStandaloneSample}
            >
              Publish Sample PDF
            </AdminButton>
          </>
        }
      >
        <div className="space-y-3.5">
          {formError && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}
          <AdminInput
            label="Sample PDF Title"
            required
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="e.g. Indian Contract Act Unit 1 Sample Notes"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminSelect
              label="Course"
              value={formCourse}
              onChange={(e) => setFormCourse(e.target.value)}
              options={[
                { value: "ca-foundation", label: "CA Foundation" },
                { value: "cseet", label: "CSEET" },
              ]}
            />
            <AdminSelect
              label="Material Type"
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
              options={[
                { value: "notes", label: "Chapter Notes" },
                { value: "flowchart", label: "Flowchart / LDR" },
                { value: "practice", label: "Practice / Question Bank" },
                { value: "pyq", label: "Past Year Questions" },
              ]}
            />
          </div>
          <AdminInput
            label="Act / Subject Name"
            value={formActName}
            onChange={(e) => setFormActName(e.target.value)}
            placeholder="e.g. The Indian Contract Act, 1872"
          />
          <AdminSelect
            label="Free Preview Page Limit"
            value={String(formPagesLimit)}
            onChange={(e) => setFormPagesLimit(Number(e.target.value))}
            options={[
              { value: "3", label: "First 3 Pages" },
              { value: "5", label: "First 5 Pages (Recommended)" },
              { value: "8", label: "First 8 Pages" },
              { value: "10", label: "First 10 Pages" },
              { value: "15", label: "First 15 Pages" },
            ]}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--lk-admin-text)]">
              Upload PDF File <span className="text-rose-500">*</span>
            </label>
            <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed border-[var(--lk-admin-border)] bg-[var(--lk-admin-bg)] hover:border-[var(--lk-admin-primary)] transition-colors cursor-pointer text-center">
              <UploadCloud className="w-5 h-5 text-[var(--lk-admin-primary)]" />
              <span className="text-xs font-semibold text-[var(--lk-admin-text)]">
                {isUploadingFile
                  ? "Uploading PDF..."
                  : formPdfUrl
                  ? "PDF Uploaded (click to replace)"
                  : "Click to choose a PDF file"}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                disabled={isUploadingFile}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  onUploadFile(file, (url, publicId) => {
                    setFormPdfUrl(url);
                    if (publicId) setFormPublicId(publicId);
                  });
                }}
              />
            </label>
            {formPdfUrl && (
              <p className="text-[11px] font-medium text-emerald-700 truncate">
                Ready: {formPdfUrl}
              </p>
            )}
          </div>
        </div>
      </AdminModal>
    </div>
  );
}
