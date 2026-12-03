"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { CourseDetailView } from "@/features/courses/components/CourseDetailView";
import { CATALOG_COURSES, type CatalogCourse } from "@/features/courses/data/catalog";
import { EnhancedSampleChapterModal } from "@/components/EnhancedSampleChapterModal";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";
import { useCart } from "@/context/CartContext";
import { apiRequest, isUserAuthenticated } from "@/lib/api";

interface LiveSyllabusItem {
  chapter?: string;
  title?: string;
}

interface LiveProductItem {
  id: string;
  slug?: string;
  courseId?: string;
  title?: string;
  description?: string;
  price?: number;
  original_price?: number;
  category?: string;
  examBody?: string;
  pages_or_duration?: string;
  highlights?: string[];
  syllabus?: LiveSyllabusItem[];
  comingSoon?: boolean;
  availability?: string;
}

function resolveTemplateCourse(productId: string): CatalogCourse {
  const key = String(productId || "").toLowerCase();
  return (
    CATALOG_COURSES.find((c) => c.id.toLowerCase() === key || c.slug.toLowerCase() === key) ||
    (key.includes("qbank") || key.includes("question")
      ? CATALOG_COURSES.find((c) => c.id === "course-ca-qbank")
      : key.includes("cseet") || key.includes("cs")
      ? CATALOG_COURSES.find((c) => c.id === "course-cseet")
      : CATALOG_COURSES[0]) ||
    CATALOG_COURSES[0]
  );
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = String(params?.id || "course-ca-foundation");

  const { addToCart, setIsCartOpen } = useCart();
  const [liveProduct, setLiveProduct] = useState<LiveProductItem | null>(null);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadProduct() {
      const res = await apiRequest<{ product?: LiveProductItem; item?: LiveProductItem }>(
        `/api/catalog/${encodeURIComponent(productId)}`
      );
      if (!cancelled && res.success && res.data) {
        setLiveProduct(res.data.product || res.data.item || null);
      }
    }
    if (productId) {
      loadProduct();
    }
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const templateCourse = useMemo(() => resolveTemplateCourse(productId), [productId]);

  const mergedCourse: CatalogCourse = useMemo(() => {
    if (!liveProduct) return templateCourse;
    const priceNum = typeof liveProduct.price === "number" && liveProduct.price > 0 ? liveProduct.price : null;
    const mrpNum =
      typeof liveProduct.original_price === "number" && liveProduct.original_price > 0
        ? liveProduct.original_price
        : null;
    const liveSyllabus =
      Array.isArray(liveProduct.syllabus) && liveProduct.syllabus.length > 0
        ? liveProduct.syllabus.map((s) => (s.chapter ? `${s.chapter}: ${s.title || ""}` : s.title || "")).filter(Boolean)
        : templateCourse.syllabus;

    return {
      ...templateCourse,
      id: liveProduct.id || templateCourse.id,
      slug: liveProduct.slug || templateCourse.slug,
      title: liveProduct.title || templateCourse.title,
      description: liveProduct.description || templateCourse.description,
      priceAmount: priceNum ? `₹${priceNum}` : templateCourse.priceAmount,
      priceLabel: priceNum ? `₹${priceNum} ${templateCourse.pricePeriod.replace("/", "/ ")}` : templateCourse.priceLabel,
      mrpLabel: mrpNum ? `₹${mrpNum}` : templateCourse.mrpLabel,
      unitsLabel: liveProduct.pages_or_duration || templateCourse.unitsLabel,
      highlights:
        Array.isArray(liveProduct.highlights) && liveProduct.highlights.length > 0
          ? liveProduct.highlights
          : templateCourse.highlights,
      syllabus: liveSyllabus,
    };
  }, [liveProduct, templateCourse]);

  const parsedPrice = useMemo(() => {
    if (typeof liveProduct?.price === "number" && liveProduct.price > 0) return liveProduct.price;
    const digits = parseInt(mergedCourse.priceAmount.replace(/\D/g, ""), 10);
    return Number.isNaN(digits) ? 99 : digits;
  }, [liveProduct, mergedCourse.priceAmount]);

  const parsedOriginalPrice = useMemo(() => {
    if (typeof liveProduct?.original_price === "number" && liveProduct.original_price > 0) {
      return liveProduct.original_price;
    }
    if (!mergedCourse.mrpLabel) return 0;
    const digits = parseInt(mergedCourse.mrpLabel.replace(/\D/g, ""), 10);
    return Number.isNaN(digits) ? 0 : digits;
  }, [liveProduct, mergedCourse.mrpLabel]);

  const isComingSoon = Boolean(liveProduct?.comingSoon || liveProduct?.availability === "coming_soon");

  const handleAddToCart = () => {
    if (isComingSoon) return;
    addToCart({
      id: mergedCourse.id,
      title: mergedCourse.title,
      price: parsedPrice,
      originalPrice: parsedOriginalPrice,
      category: liveProduct?.category || (mergedCourse.examBody === "ICSI" ? "CSEET" : "CA Foundation"),
      badge: mergedCourse.examLabel,
      format: "pdf",
    });
    setIsCartOpen(true);
  };

  const handleEnrollNow = () => {
    if (isComingSoon) return;
    addToCart({
      id: mergedCourse.id,
      title: mergedCourse.title,
      price: parsedPrice,
      originalPrice: parsedOriginalPrice,
      category: liveProduct?.category || (mergedCourse.examBody === "ICSI" ? "CSEET" : "CA Foundation"),
      badge: mergedCourse.examLabel,
      format: "pdf",
    });
    if (!isUserAuthenticated()) {
      router.push("/login?redirect=/checkout");
      return;
    }
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F2F8FF]">
      <div className="bg-[#98CEFC]">
        <Navbar />
      </div>
      <main>
        <CourseDetailView
          course={mergedCourse}
          isComingSoon={isComingSoon}
          onEnrollNow={handleEnrollNow}
          onAddToCart={handleAddToCart}
          onOpenSample={() => setSampleModalOpen(true)}
        />
      </main>
      <Footer />
      <FloatingWhatsAppSupport />

      <EnhancedSampleChapterModal
        isOpen={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
        bookId={mergedCourse.id}
        bookTitle={mergedCourse.title}
        bookPrice={parsedPrice}
      />
    </div>
  );
}
