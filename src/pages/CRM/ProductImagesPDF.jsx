
import { useMemo, useState } from "react";
import jsPDF from "jspdf";
import { useCachedProducts } from "../../hooks/useCachedProducts";
import MobilePageHeader from "../../components/MobilePageHeader";

import {
  FaImages,
  FaCheckCircle,
  FaBoxOpen,
  FaSpinner,
  FaCheckSquare,
  FaTimes,
  FaLayerGroup,
  FaChevronRight,
  FaSearch,
  FaCheck,
  FaDownload,
} from "react-icons/fa";

/* =========================================================
   HIDDEN SUB CATEGORIES
========================================================= */

const HIDDEN_SUB_CATEGORIES = [
  "POUCH BATTERY",
  "ECO BATTERY",
  "POLYMER",
  "TEMPERED",
  "UV TEMPERED",
  "NEW SOLDIER",
  "PROMOTIONAL",
  "MEMORY CARD",
  "PENDRIVE",
  "FAN",
  "GLASS",
  "SMART",
  "LAMINATION",
];

/* =========================================================
   CATEGORY GROUPS
========================================================= */

const CATEGORY_GROUPS = {
  "DATA CABLE": [
    "DATA CABLE",
    "DATA CABLE I PHONE",
    "DATA CABLE TYPE-C",
    "DATA CABLE TYPE C",
    "DATA CABLE C TO C",
    "DATA CABLE V8",
    "DATA CABLE PD",
    "DATA CABLE PB",
    "DATA CABLE 3 IN 1",
    "DATA CABLE C TO I",
  ],

  BATTERY: [
    "BATTERY",
    "MOBILE BATTERY",
    "PHONE BATTERY",
  ],

  SPEAKER: [
    "SPEAKER",
    "BLUETOOTH SPEAKER",
    "PORTABLE SPEAKER",
  ],
};

/* =========================================================
   CATEGORY HELPERS
========================================================= */

const normalizeCategory = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();

const NORMALIZED_CATEGORY_GROUPS = Object.entries(
  CATEGORY_GROUPS
).map(([groupName, members]) => [
  groupName,
  new Set(members.map(normalizeCategory)),
]);

const NORMALIZED_HIDDEN_CATEGORIES =
  HIDDEN_SUB_CATEGORIES.map(normalizeCategory);

const getDisplayCategory = (category) => {
  const normalized = normalizeCategory(category);

  if (!normalized) return "";

  for (const [groupName, members] of NORMALIZED_CATEGORY_GROUPS) {
    if (members.has(normalized)) return groupName;
  }

  return normalized;
};

const isCategoryHidden = (category) => {
  const normalized = normalizeCategory(category);

  if (!normalized) return false;

  return NORMALIZED_HIDDEN_CATEGORIES.some(
    (hidden) =>
      normalized === hidden ||
      normalized.startsWith(`${hidden} `)
  );
};

/* =========================================================
   COMPONENT
========================================================= */

export default function ProductImagesPDF() {
  const {
    data: allProducts = [],
    isLoading,
  } = useCachedProducts();

  const [selectedCategories, setSelectedCategories] =
    useState([]);

  const [categorySearch, setCategorySearch] = useState("");

  const [isDownloading, setIsDownloading] = useState(false);
  const [isPosterDownloading, setIsPosterDownloading] = useState(false);

  const CLOUDINARY_BASE =
    "https://res.cloudinary.com/djyr368zj/";

  /* =======================================================
     ACTIVE PRODUCTS
  ======================================================= */

  const products = useMemo(
    () =>
      allProducts.filter(
        (product) => product.is_active === true
      ),
    [allProducts]
  );

  /* =======================================================
     VISIBLE PRODUCTS
  ======================================================= */

  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          !isCategoryHidden(product.sub_category)
      ),
    [products]
  );

  /* =======================================================
     CATEGORY LOOKUP
  ======================================================= */

  const productsByCategory = useMemo(() => {
    const grouped = new Map();

    visibleProducts.forEach((product) => {
      const category = getDisplayCategory(
        product.sub_category
      );

      if (!category) return;

      if (!grouped.has(category)) {
        grouped.set(category, []);
      }

      grouped.get(category).push(product);
    });

    return grouped;
  }, [visibleProducts]);

  /* =======================================================
     CATEGORIES AND COUNTS
  ======================================================= */

  const categories = useMemo(
    () =>
      Array.from(productsByCategory.keys()).sort(
        (a, b) => a.localeCompare(b)
      ),
    [productsByCategory]
  );

  const filteredCategories = useMemo(() => {
    const term = categorySearch.trim().toLowerCase();

    if (!term) return categories;

    return categories.filter((category) =>
      category.toLowerCase().includes(term)
    );
  }, [categories, categorySearch]);

  const categoryCounts = useMemo(() => {
    const counts = {};

    productsByCategory.forEach((items, category) => {
      counts[category] = items.length;
    });

    return counts;
  }, [productsByCategory]);

  /* =======================================================
     SELECTED PRODUCTS
  ======================================================= */

  const selectedProducts = useMemo(() => {
    if (!selectedCategories.length) return [];

    return selectedCategories.flatMap(
      (category) =>
        productsByCategory.get(category) || []
    );
  }, [selectedCategories, productsByCategory]);

  const totalSelectedProducts = selectedProducts.length;

  const isBusy = isDownloading || isPosterDownloading;

  const allVisibleSelected =
    filteredCategories.length > 0 &&
    filteredCategories.every((category) =>
      selectedCategories.includes(category)
    );

  /* =======================================================
     SELECTION HELPERS
  ======================================================= */

  const isCategorySelected = (category) =>
    selectedCategories.includes(category);

  const toggleCategory = (category) => {
    if (isBusy) return;

    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );
  };

  const selectAllCategories = () => {
    if (isBusy) return;

    setSelectedCategories((previous) => [
      ...new Set([...previous, ...filteredCategories]),
    ]);
  };

  const clearAllCategories = () => {
    if (isBusy) return;
    setSelectedCategories([]);
  };

  const clearSearch = () => setCategorySearch("");

  /* =======================================================
     CLOUDINARY URL
  ======================================================= */

  const getCloudinaryUrl = (image) => {
    if (!image || typeof image !== "string") return null;

    const cleanImage = image.trim();

    if (!cleanImage) return null;

    if (
      cleanImage.startsWith("http://") ||
      cleanImage.startsWith("https://")
    ) {
      return cleanImage;
    }

    if (cleanImage.startsWith("image/upload/")) {
      return `${CLOUDINARY_BASE}${cleanImage}`;
    }

    if (cleanImage.startsWith("upload/")) {
      return `${CLOUDINARY_BASE}image/${cleanImage}`;
    }

    return `${CLOUDINARY_BASE}image/upload/${cleanImage}`;
  };

  /* =======================================================
     PRODUCT AND POSTER IMAGES
  ======================================================= */

  const getProductImage = (product) =>
    getCloudinaryUrl(
      product.image ||
      product.image_url ||
      product.product_image ||
      product.imageUrl ||
      null
    );

  const getPosterImage = (product) => {
    if (
      normalizeCategory(product?.sub_category) === "GIFT ITEM"
    ) {
      return getProductImage(product);
    }

    return getCloudinaryUrl(product?.image2);
  };

  /* =======================================================
     IMAGE TO JPEG
  ======================================================= */

  const imageToJPEG = async (url, maxSize = 1200) => {
    if (!url) return null;

    return new Promise((resolve) => {
      const img = new Image();

      img.crossOrigin = "anonymous";

      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");

          let width = img.naturalWidth;
          let height = img.naturalHeight;

          if (!width || !height) {
            resolve(null);
            return;
          }

          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(
              maxSize / width,
              maxSize / height
            );

            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");

          if (!ctx) {
            resolve(null);
            return;
          }

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          resolve(canvas.toDataURL("image/jpeg", 0.92));
        } catch (error) {
          console.error("Canvas conversion failed:", url, error);
          resolve(null);
        }
      };

      img.onerror = (error) => {
        console.error("Image loading failed:", url, error);
        resolve(null);
      };

      img.src = url;
    });
  };

  /* =======================================================
     SAFE FILE NAME
  ======================================================= */

  const getSafeFileName = (name) =>
    String(name || "Products")
      .replace(/[^a-zA-Z0-9-_ ]/g, "")
      .replace(/\s+/g, "_")
      .trim() || "Products";

  const getSelectedCategoryFileName = () => {
    if (!selectedCategories.length) return "Products";

    if (selectedCategories.length === 1) {
      return getSafeFileName(selectedCategories[0]);
    }

    return `${selectedCategories.length}_Categories`;
  };

  /* =======================================================
     PRODUCT CATALOGUE PDF
  ======================================================= */

  const downloadPDF = async () => {
    if (
      !selectedCategories.length ||
      !selectedProducts.length
    ) {
      return;
    }

    setIsDownloading(true);

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 12;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(30, 41, 59);
      doc.text("MAKPOWER", margin, 18);

      doc.setFontSize(11);
      doc.setTextColor(71, 85, 105);

      const categoryTitle = selectedCategories.join(" + ");

      const titleLines = doc.splitTextToSize(
        `${categoryTitle} - Product Catalogue`,
        pageWidth - margin * 2
      );

      doc.text(titleLines, margin, 27);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);

      doc.text(
        `Categories: ${selectedCategories.length}`,
        pageWidth - margin,
        18,
        { align: "right" }
      );

      doc.text(
        `Total Products: ${selectedProducts.length}`,
        pageWidth - margin,
        24,
        { align: "right" }
      );

      doc.setDrawColor(200, 200, 200);
      doc.line(margin, 36, pageWidth - margin, 36);

      let y = 46;

      for (let i = 0; i < selectedProducts.length; i++) {
        const product = selectedProducts[i];
        const image = getProductImage(product);

        if (y > pageHeight - 65) {
          doc.addPage();
          y = 20;

          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setTextColor(71, 85, 105);
          doc.text("MAKPOWER - Product Catalogue", margin, y);

          y += 14;
        }

        const cardX = margin;
        const cardWidth = pageWidth - margin * 2;
        const cardHeight = 55;

        doc.setDrawColor(220, 220, 220);
        doc.setFillColor(250, 250, 250);

        doc.roundedRect(
          cardX,
          y,
          cardWidth,
          cardHeight,
          3,
          3,
          "FD"
        );

        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`${i + 1}`, cardX + 5, y + 8);

        if (image) {
          try {
            const base64 = await imageToJPEG(image, 1200);

            if (base64) {
              doc.addImage(
                base64,
                "JPEG",
                cardX + 18,
                y + 5,
                45,
                45,
                undefined,
                "FAST"
              );
            }
          } catch (error) {
            console.error("PDF image error:", product.product_name, error);
          }
        }

        const textX = cardX + 70;
        const textWidth = cardWidth - 85;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);

        const productLines = doc.splitTextToSize(
          product.product_name || "Unnamed Product",
          textWidth
        );

        doc.text(productLines, textX, y + 15);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);

        doc.text(
          `Price: ${product.price ?? "-"}`,
          textX,
          y + 22
        );

        doc.text(
          `Guarantee: ${product.guarantee ?? "-"}`,
          textX,
          y + 32
        );

        if (product.sub_category) {
          const categoryLines = doc.splitTextToSize(
            `Category: ${product.sub_category}`,
            textWidth
          );

          doc.text(categoryLines, textX, y + 42);
        }

        y += cardHeight + 7;
      }

      const pageCount = doc.internal.getNumberOfPages();

      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);

        doc.text(
          "MAKPOWER | Product Catalogue",
          margin,
          pageHeight - 8
        );

        doc.text(
          `Page ${i} of ${pageCount}`,
          pageWidth - margin,
          pageHeight - 8,
          { align: "right" }
        );
      }

      doc.save(
        `${getSelectedCategoryFileName()}_Products.pdf`
      );
    } catch (error) {
      console.error("PDF generation error:", error);
      alert("PDF generate nahi ho saka.");
    } finally {
      setIsDownloading(false);
    }
  };

  /* =======================================================
     POSTER PDF
  ======================================================= */

  const downloadAllPosters = async () => {
    if (
      !selectedCategories.length ||
      !selectedProducts.length
    ) {
      return;
    }

    setIsPosterDownloading(true);

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      let addedPages = 0;

      for (let i = 0; i < selectedProducts.length; i++) {
        const product = selectedProducts[i];

        const isGiftItem =
          normalizeCategory(product?.sub_category) === "GIFT ITEM";

        const image = isGiftItem
          ? getProductImage(product)
          : getPosterImage(product);

        if (!image) {
          console.warn(
            "Poster image not available:",
            product?.product_name
          );
          continue;
        }

        const base64 = await imageToJPEG(image, 2200);

        if (!base64) {
          console.warn(
            "Poster could not be converted:",
            product?.product_name
          );
          continue;
        }

        const imgProps = doc.getImageProperties(base64);
        const imgWidth = imgProps.width;
        const imgHeight = imgProps.height;

        if (!imgWidth || !imgHeight) continue;

        if (addedPages > 0) {
          doc.addPage();
        }

        const imgRatio = imgWidth / imgHeight;
        const margin = isGiftItem ? 8 : 0;
        const headerHeight = isGiftItem ? 28 : 0;
        const footerHeight = isGiftItem ? 14 : 0;

        const availableWidth = pageWidth - margin * 2;
        const availableHeight =
          pageHeight - margin * 2 - headerHeight - footerHeight;

        const boxRatio = availableWidth / availableHeight;

        let renderWidth;
        let renderHeight;

        if (imgRatio > boxRatio) {
          renderWidth = availableWidth;
          renderHeight = renderWidth / imgRatio;
        } else {
          renderHeight = availableHeight;
          renderWidth = renderHeight * imgRatio;
        }

        const x = (pageWidth - renderWidth) / 2;
        const y =
          margin +
          headerHeight +
          (availableHeight - renderHeight) / 2;

        doc.addImage(
          base64,
          "JPEG",
          x,
          y,
          renderWidth,
          renderHeight,
          undefined,
          "FAST"
        );

        if (isGiftItem) {
          const horizontalPadding = 8;
          const footerY = pageHeight - 11;

          const productName = String(
            product?.product_name || "Unnamed Product"
          ).trim();

          const priceText = `Price: ${product?.price ?? "-"}`;

          doc.setFont("helvetica", "bold");
          doc.setFontSize(20);
          doc.setTextColor(38, 38, 38);

          const titleLines = doc.splitTextToSize(
            productName.toUpperCase(),
            pageWidth - horizontalPadding * 2
          );

          const visibleTitleLines = titleLines.slice(0, 2);

          doc.text(visibleTitleLines, pageWidth / 2, 17, {
            align: "center",
            maxWidth: pageWidth - horizontalPadding * 2,
          });

          doc.setDrawColor(239, 68, 68);
          doc.setLineWidth(0.8);

          const accentY =
            21 + (visibleTitleLines.length - 1) * 7;

          doc.line(
            pageWidth / 2 - 16,
            accentY,
            pageWidth / 2 + 16,
            accentY
          );

          doc.setFont("helvetica", "bold");
          doc.setFontSize(8);
          doc.setTextColor(37, 99, 235);

          doc.text(
            priceText,
            pageWidth - horizontalPadding,
            footerY,
            { align: "right" }
          );
        }

        addedPages++;
      }

      if (addedPages === 0) {
        alert(
          "Selected categories mein kisi bhi product ka valid Poster image nahi mila."
        );
        return;
      }

      doc.save(
        `${getSelectedCategoryFileName()}_Posters.pdf`
      );
    } catch (error) {
      console.error("All Poster PDF error:", error);
      alert("Poster PDF generate nahi ho saka.");
    } finally {
      setIsPosterDownloading(false);
    }
  };

  /* =======================================================
     LOADING UI
  ======================================================= */

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f4f6f9]">
        <MobilePageHeader title="Product Catalogue" />

        <div className="flex min-h-[70vh] items-center justify-center px-4">
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <FaSpinner className="animate-spin text-blue-600" />
            <span className="text-xs font-semibold text-slate-600">
              Loading products...
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* =======================================================
     MAIN UI
  ======================================================= */

  return (
    <div className="min-h-screen bg-[#f4f6f9] pb-36 sm:pb-28">
      <MobilePageHeader title="Product Catalogue" />

      <main className="mx-auto w-full max-w-[1500px] px-3 pb-5 pt-16 sm:px-5 sm:pt-5 lg:px-6">

        {/* PAGE HEADING */}

        <div className="hidden sm:flex mb-3 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-sm font-bold tracking-tight text-slate-800 sm:text-base">
              Product Catalogue
            </h1>
            <p className="mt-0.5 text-[10px] text-slate-500 sm:text-xs">
              Manage categories and generate product PDFs
            </p>
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600 shadow-sm">
            <FaImages size={15} />
          </div>
        </div>

        {/* SUMMARY CARD */}

        <section className="overflow-hidden rounded-lg border border-slate-300 bg-white  mt-3">

          <div className="grid grid-cols-2 divide-x divide-slate-200">

            <div className="flex items-center gap-2.5 px-3 py-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                <FaLayerGroup size={12} />
              </div>

              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                  Categories
                </p>
                <p className="mt-0.5 text-base font-bold leading-none text-slate-800">
                  {categories.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-blue-50/50 px-3 py-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-100 text-blue-700">
                <FaBoxOpen size={12} />
              </div>

              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-blue-600">
                  Selected Products
                </p>
                <p className="mt-0.5 text-base font-bold leading-none text-blue-800">
                  {totalSelectedProducts}
                </p>
              </div>
            </div>

          </div>

          {/* SELECTION TOOLBAR */}

          <div className="border-t border-slate-200 px-3 py-2.5">

            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wide text-slate-600">
                  Selection
                </span>

                <span className="rounded bg-blue-600 px-2 py-0.5 text-[9px] font-bold text-white">
                  {selectedCategories.length}
                </span>
              </div>

              {selectedCategories.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllCategories}
                  disabled={isBusy}
                  className="flex items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                >
                  <FaTimes size={9} />
                  Clear selection
                </button>
              )}
            </div>

            <div className="flex gap-2">

              <button
                type="button"
                onClick={selectAllCategories}
                disabled={
                  !filteredCategories.length ||
                  isBusy ||
                  allVisibleSelected
                }
                className="flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FaCheckSquare size={10} />
                Select All
              </button>

              <div className="flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600">
                <FaCheckCircle className="text-blue-600" size={10} />
                {selectedCategories.length} / {categories.length}
              </div>

            </div>
          </div>
        </section>

        {/* CATEGORY SECTION */}

        <section className="mt-3 overflow-hidden rounded-lg border border-slate-300 bg-white ">

          {/* SECTION HEADER */}

          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-3">

            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-600">
                <FaBoxOpen size={12} />
              </div>

              <div className="min-w-0">
                <h2 className="text-xs font-bold text-slate-800">
                  Categories
                </h2>
                <p className="mt-0.5 text-[9px] text-slate-500">
                  Select categories to include products
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">
              {filteredCategories.length} found
            </span>

          </div>

          {/* SEARCH */}

          <div className="border-b border-slate-200 bg-slate-50/70 px-3 py-2.5">
            <div className="relative">
              <FaSearch
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400"
              />

              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Search category..."
                className="h-9 w-full rounded-md border border-slate-300 bg-white pl-8 pr-9 text-[11px] font-medium text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {categorySearch && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <FaTimes size={10} />
                </button>
              )}
            </div>
          </div>

          {/* CATEGORY GRID */}

          {filteredCategories.length > 0 ? (

            <div className="grid grid-cols-2 gap-px bg-slate-200 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">

              {filteredCategories.map((category) => {
                const selected = isCategorySelected(category);
                const count = categoryCounts[category] || 0;

                return (
                  <button
                    key={category}
                    type="button"
                    disabled={isBusy}
                    onClick={() => toggleCategory(category)}
                    aria-pressed={selected}
                    className={`
                      group relative flex min-h-[76px] min-w-0 items-center gap-2
                      px-2.5 py-3 text-left transition-colors duration-150
                      disabled:cursor-not-allowed disabled:opacity-60
                      sm:min-h-[78px] sm:gap-2.5 sm:px-3
                      ${
                        selected
                          ? "bg-blue-50 hover:bg-blue-100/70"
                          : "bg-white hover:bg-slate-50"
                      }
                    `}
                  >

                    {/* LEFT INDICATOR */}

                    <span
                      className={`
                        absolute bottom-0 left-0 top-0 w-[3px]
                        ${
                          selected
                            ? "bg-blue-600"
                            : "bg-transparent"
                        }
                      `}
                    />

                    {/* ICON */}

                    <span
                      className={`
                        flex h-8 w-8 shrink-0 items-center justify-center
                        rounded-md border transition-colors
                        ${
                          selected
                            ? "border-blue-200 bg-blue-600 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-500 group-hover:border-blue-200 group-hover:text-blue-600"
                        }
                      `}
                    >
                      {selected ? (
                        <FaCheck size={11} />
                      ) : (
                        <FaLayerGroup size={11} />
                      )}
                    </span>

                    {/* CATEGORY DETAILS */}

                    <span className="min-w-0 flex-1">
                      <span
                        className={`
                          block break-words text-[10px] font-bold leading-snug
                          sm:text-[11px]
                          ${
                            selected
                              ? "text-blue-800"
                              : "text-slate-800"
                          }
                        `}
                      >
                        {category}
                      </span>

                      <span
                        className={`
                          mt-1 block text-[9px] font-medium
                          ${
                            selected
                              ? "text-blue-700"
                              : "text-slate-500"
                          }
                        `}
                      >
                        {count} products
                      </span>
                    </span>

                    {/* RIGHT INDICATOR */}

                    {selected ? (
                      <FaCheckCircle
                        className="shrink-0 text-[11px] text-blue-600"
                      />
                    ) : (
                      <FaChevronRight
                        className="shrink-0 text-[8px] text-slate-400"
                      />
                    )}

                  </button>
                );
              })}

            </div>

          ) : (

            <div className="flex min-h-[190px] flex-col items-center justify-center px-4 text-center">

              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                <FaSearch size={15} />
              </div>

              <p className="text-xs font-bold text-slate-700">
                No categories found
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                Try another category name.
              </p>

              {categorySearch && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="mt-3 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[10px] font-bold text-blue-700 hover:bg-blue-50"
                >
                  Clear Search
                </button>
              )}

            </div>

          )}

          {/* SELECTED SUMMARY */}

          <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-3 py-2.5">

            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-blue-100 bg-white text-blue-600">
                <FaImages size={11} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-700">
                  Ready for export
                </p>
                <p className="truncate text-[9px] text-slate-500">
                  {selectedCategories.length} categories · {totalSelectedProducts} products
                </p>
              </div>
            </div>

            <span
              className={`
                shrink-0 rounded-md border px-2 py-1 text-[9px] font-bold
                ${
                  selectedCategories.length
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-500"
                }
              `}
            >
              {selectedCategories.length
                ? "Selected"
                : "Not selected"}
            </span>

          </div>

        </section>

      </main>

      {/* =====================================================
          STICKY EXPORT BAR
      ===================================================== */}

      <div
        className="
          fixed inset-x-0 bottom-18 z-[10]
          border-t border-slate-300
          bg-white/95 shadow-[0_-5px_18px_rgba(15,23,42,0.10)]
          backdrop-blur-md
          [padding-bottom:env(safe-area-inset-bottom)]
          md:bottom-0
        "
      >

        <div className="mx-auto flex w-full max-w-[1500px] items-center gap-2 px-3 py-2 sm:px-5 sm:py-2.5 lg:px-6">

         
          <div className="hidden min-w-0 flex-1 items-center gap-2.5 sm:flex">

          </div>

          {/* EXPORT BUTTON */}

          <button
            type="button"
            onClick={downloadAllPosters}
            disabled={
              isBusy ||
              selectedProducts.length === 0
            }
            className="
              flex min-h-10 min-w-0 flex-1 items-center justify-center
              gap-2 rounded-md border border-blue-500
              bg-blue-500 px-3 py-2
              text-[10px] font-bold text-white
              shadow-sm transition-all duration-150
              hover:bg-indigo-700 active:scale-[0.99]
              disabled:cursor-not-allowed disabled:opacity-40
              sm:min-h-10 sm:flex-none sm:min-w-[190px]
              sm:px-5 sm:text-[11px]
            "
          >

            {isPosterDownloading ? (
              <>
                <FaSpinner className="shrink-0 animate-spin" size={11} />
                <span className="truncate">
                  Creating PDF...
                </span>
              </>
            ) : (
              <>
                <FaDownload className="shrink-0" size={11} />
                <span className="truncate">
                  Download PDF
                </span>
              </>
            )}

          </button>

        </div>
      </div>

    </div>
  );
}
