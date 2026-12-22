import { useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import { useCachedProducts } from "../hooks/useCachedProducts";
import { useSchemes } from "../hooks/useSchemes";
import { useSelectedProducts } from "../hooks/useSelectedProducts";
import { useAuth } from "../context/AuthContext";
import { useStock } from "../context/StockContext";

import {
  FaGift,
  FaCheckCircle,
  FaTimesCircle,
  FaShoppingCart,
  FaBan,
} from "react-icons/fa";
import { FaIndianRupeeSign } from "react-icons/fa6";

import makpower_image from "../assets/images/makpower_image.webp";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";

import MobilePageHeader from "../components/MobilePageHeader";

const ECO_IMAGES = [
  "https://res.cloudinary.com/djyr368zj/image/upload/v1791996476/g6ejornafsenhfatpbrq.webp",
  "https://res.cloudinary.com/djyr368zj/image/upload/v1791996482/b0zcbjmwyjdgf9excm6m.webp",
];

const TEMPERED_IMAGE =
  "https://millioncases.in/cdn/shop/files/202409210456232788_1_b62ebb07-fdcd-4ffc-a9b5-b1e58788a94c.webp?v=1726894738&width=1946";

const POLYMER_IMAGES = [
  "https://res.cloudinary.com/djyr368zj/image/upload/v1777007022/veimpnfjfsblvsa2i9z9.webp",
];

function getCloudinaryImage(image) {
  if (!image) return null;

  // Full URLs ko dobara Cloudinary URL ke andar wrap na karein.
  if (/^https?:\/\//i.test(image)) return image;

  return `https://res.cloudinary.com/djyr368zj/${String(image).replace(/^\/+/, "")}?f_auto,q_auto,w_800,dpr_auto`;
}

function getProductImages(product) {
  const category = String(product?.sub_category || "").toLowerCase();

  // Special image rules apply only to matching categories.
  if (category.includes("eco battery")) {
    return ECO_IMAGES;
  }

  if (category.includes("tempered")) {
    return [TEMPERED_IMAGE];
  }

  if (category.includes("polymer")) {
    return POLYMER_IMAGES;
  }

  // All other products retain their own original images.
  const image1 = getCloudinaryImage(product?.image) || makpower_image;
  const image2 = getCloudinaryImage(product?.image2);

  return image2 ? [image1, image2] : [image1];
}

export default function ProductDetailPage() {
  const { user } = useAuth();
  const { productId } = useParams();
  const { getStockValue } = useStock();

  const { data: allProductsRaw = [], isLoading: isProductLoading } =
    useCachedProducts();

  const { data: schemes = [], isLoading: isSchemeLoading } = useSchemes();
const canViewActualStock =
  String(user?.user_id || "").trim().toUpperCase() === "RW0001";
  const {
    selectedProducts,
    addProduct,
    updateQuantity,
    updateCartoon,
    cartoonSelection,
  } = useSelectedProducts();

  const [showAllSales, setShowAllSales] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const product = useMemo(() => {
    const id = Number(productId);

    return allProductsRaw.find(
      (item) => Number(item.id ?? item.product_id) === id
    ) || null;
  }, [allProductsRaw, productId]);

  useEffect(() => {
    setCurrentIndex(0);
    setShowAllSales(false);
  }, [productId]);

  const relatedSchemes = useMemo(() => {
    if (!product) return [];

    return schemes.filter(
      (scheme) =>
        scheme.conditions?.some(
          (condition) =>
            Number(condition.product) === Number(product.id ?? product.product_id) ||
            condition.product_name === product.product_name
        ) ||
        scheme.rewards?.some(
          (reward) =>
            Number(
              typeof reward.product === "object"
                ? reward.product?.id
                : reward.product
            ) === Number(product.id ?? product.product_id) ||
            reward.product_name === product.product_name
        )
    );
  }, [schemes, product]);

  const productIdValue = product
    ? Number(product.id ?? product.product_id)
    : null;

  const selectedItem = selectedProducts.find(
    (item) => Number(item.id ?? item.product_id) === productIdValue
  );

  const isInCart = Boolean(selectedItem);

  const images = useMemo(
    () => (product ? getProductImages(product) : [makpower_image]),
    [product]
  );

  useEffect(() => {
    if (currentIndex >= images.length) {
      setCurrentIndex(0);
    }
  }, [currentIndex, images.length]);

  if (isProductLoading || isSchemeLoading) {
    return (
      <div className="min-h-[60vh] bg-slate-50 px-4 pt-24 text-center text-sm text-slate-500">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] bg-slate-50 px-4 pt-24 text-center">
        <p className="font-semibold text-slate-800">Product not found</p>
        <p className="mt-1 text-sm text-slate-500">
          This product may no longer be available.
        </p>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (isInCart) return;

    const moq = Number(product.moq) || 1;
    const cartonSize = Number(product.cartoon_size) || 1;

    const initialQty =
      product.quantity_type === "CARTOON" && user?.role !== "DS"
        ? cartonSize
        : cartonSize > 1
          ? cartonSize
          : moq;

    addProduct({
      ...product,
      id: productIdValue,
      quantity: initialQty,
    });
  };

  const currentStock = Number(getStockValue(product)) || 0;
  const outOfStock = currentStock <= (Number(product.moq) || 0);

  const handleNext = () => {
    setCurrentIndex((previous) => (previous + 1) % images.length);
  };

  const handlePrev = () => {
    setCurrentIndex(
      (previous) => (previous - 1 + images.length) % images.length
    );
  };

  const formatGuaranteeForRole = (guarantee, role) => {
    if (!guarantee || String(guarantee).toLowerCase() === "nan") return "";

    if (role !== "DS") return guarantee;

    const match = String(guarantee).match(/\d+/);
    if (!match) return guarantee;

    const originalValue = parseInt(match[0], 10);
    const updatedValue = Math.max(originalValue - 3, 0);

    return String(guarantee).replace(match[0], updatedValue.toString());
  };

  const details = [
    { label: "Carton Size", value: product.cartoon_size },
    {
      label: "Guarantee",
      value: formatGuaranteeForRole(product.guarantee, user?.role),
    },
    {
      label: "MAH",
      value: product.mah ? `${product.mah} mah` : null,
    },
  ].filter(
    (item) =>
      item.value !== null &&
      item.value !== undefined &&
      String(item.value).trim() !== ""
  );

  const canOrder = ["SS", "DS", "ASM"].includes(user?.role);
  const isDS = user?.role === "DS";

  return (
    <div className="min-h-screen pb-8 text-slate-900">
      <MobilePageHeader title={product.product_name} />

      <main className="px-3 pb-6 pt-[68px] sm:pt-5">
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-6">
          {/* Product gallery */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
            <div className="relative flex h-[310px] items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white sm:h-[400px] md:h-[370px]">
              <PhotoProvider>
                <PhotoView src={images[currentIndex]}>
                  <img
                    key={images[currentIndex]}
                    src={images[currentIndex]}
                    alt={product.product_name}
                    loading="eager"
                    onError={(event) => {
                      if (event.currentTarget.src !== makpower_image) {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = makpower_image;
                      }
                    }}
                    className="h-full w-full cursor-zoom-in object-contain p-2 transition-opacity duration-200 sm:p-4"
                  />
                </PhotoView>
              </PhotoProvider>

              <div className="absolute left-3 top-3 rounded-full border border-slate-100 bg-white/95 px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-sm">
                {currentIndex + 1} / {images.length}
              </div>

              <PhotoProvider>
                <PhotoView src={images[currentIndex]}>
                  <button
                    type="button"
                    className="absolute bottom-3 right-3 rounded-full border border-slate-200 bg-white/95 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
                  >
                    View image
                  </button>
                </PhotoView>
              </PhotoProvider>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/60 text-xl text-white shadow-md transition hover:bg-slate-900/80 active:scale-95"
                  >
                    ‹
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/60 text-xl text-white shadow-md transition hover:bg-slate-900/80 active:scale-95"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex justify-center gap-2 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setCurrentIndex(index)}
                    aria-label={`Show image ${index + 1}`}
                    className={`h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 transition ${
                      currentIndex === index
                        ? "border-orange-500 shadow-sm"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.product_name} ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-contain"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = makpower_image;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {relatedSchemes.length > 0 && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-pink-100 bg-pink-50 px-3 py-2 text-sm font-medium text-pink-700">
                <FaGift />
                Special scheme available for this product
              </div>
            )}
          </section>

          {/* Product information */}
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-700">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
              Product Details
            </div>

            <h1 className="break-words text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-2xl">
              {product.product_name}
              {product.product_type && (
                <span className="font-semibold text-slate-600">
                  {" "}
                  / {product.product_type}
                </span>
              )}
            </h1>

            <p className="mt-2 text-xs text-slate-500">
             
              <span className="font-semibold text-slate-700">
                {product.sub_category || "N/A"}
              </span>
            </p>

            <div className="mt-4">
              {outOfStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-red-100">
                  <FaTimesCircle />
                  Out of Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                  <FaCheckCircle />
                  In Stock
                </span>
              )}
              {canViewActualStock && (
    <span className="inline-flex items-center ms-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 ">      
      <span className="tabular-nums">
        Stock : {currentStock.toLocaleString("en-IN")}
      </span>
    </span>
  )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-b border-slate-100 pb-5">
              {!isNaN(Number(product.price)) &&
              product.price !== null &&
              product.price !== "" ? (
                <>
                  <span className="flex items-center text-3xl font-extrabold tracking-tight text-slate-900">
                    <FaIndianRupeeSign className="mr-0.5 text-xl" />
                    {product.price}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                    Best Price
                  </span>
                </>
              ) : (
                <span className="flex items-center gap-2 text-sm font-medium text-red-500">
                  <FaBan />
                  Price not available
                </span>
              )}
            </div>

            {details.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {details.map((item) => (
                  <div
                    key={item.label}
                    className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 p-3 transition-colors hover:bg-slate-50"
                  >
                    <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
                      {item.label}
                    </p>
                    <p className="mt-1 break-words text-sm font-bold text-slate-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {relatedSchemes.length > 0 && (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <h2 className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                  <FaGift className="text-pink-500" />
                  Available Schemes
                </h2>

                <ul className="mt-3 space-y-2">
                  {relatedSchemes.map((scheme, index) => (
                    <li
                      key={scheme.id ?? index}
                      className="text-xs leading-relaxed text-slate-700"
                    >
                      {scheme.conditions
                        ?.map(
                          (condition) =>
                            `Buy ${condition.min_quantity} ${
                              condition.product_name || condition.product
                            }`
                        )
                        .join(", ")}{" "}
                      <span className="font-bold text-emerald-700">→</span>{" "}
                      {scheme.rewards
                        ?.map(
                          (reward) =>
                            `Get ${reward.quantity} ${
                              reward.product_name || reward.product
                            }`
                        )
                        .join(", ")}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.sale_names?.length > 0 && (
              <div className="mt-5">
                <h2 className="text-xs font-semibold text-slate-500">
                  Available for
                </h2>

                <ul className="mt-2 flex flex-wrap gap-2">
                  {(showAllSales
                    ? product.sale_names
                    : product.sale_names.slice(0, 10)
                  ).map((name, index) => (
                    <li
                      key={`${name}-${index}`}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-600"
                    >
                      {name}
                    </li>
                  ))}
                </ul>

                {product.sale_names.length > 10 && (
                  <button
                    type="button"
                    onClick={() => setShowAllSales((previous) => !previous)}
                    className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    {showAllSales
                      ? "Show less"
                      : `+${product.sale_names.length - 10} more`}
                  </button>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Cart controls remain in normal page flow, not fixed on mobile. */}
        {canOrder && (
          <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            {!isInCart ? (
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-md transition duration-150 hover:brightness-105 active:scale-[0.99]"
              >
                <FaShoppingCart />
                Add to Cart
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <FaCheckCircle />
                  Added to Cart
                </div>

                {selectedItem.quantity_type === "CARTOON" && !isDS ? (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-500">
                      Select cartons
                    </label>

                    <select
                      value={cartoonSelection[selectedItem.id] || 1}
                      onChange={(event) =>
                        updateCartoon(
                          selectedItem.id,
                          parseInt(event.target.value, 10)
                        )
                      }
                      className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    >
                      {Array.from({ length: 100 }, (_, index) => index + 1).map(
                        (number) => (
                          <option key={number} value={number}>
                            {number} Carton ={" "}
                            {number * (Number(product.cartoon_size) || 1)} Pcs
                          </option>
                        )
                      )}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-500">
                      Quantity
                    </label>

                    <input
                      type="number"
                      min={1}
                      value={selectedItem.quantity ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;

                        if (value === "") {
                          updateQuantity(selectedItem.id, "");
                          return;
                        }

                        const parsed = parseInt(value, 10);
                        if (!Number.isNaN(parsed)) {
                          updateQuantity(selectedItem.id, parsed);
                        }
                      }}
                      onBlur={(event) => {
                        // Keep the existing DS quantity behavior.
                        if (isDS) return;

                        const parsed = parseInt(event.target.value, 10);
                        const moq = Number(selectedItem.moq) || 1;

                        if (Number.isNaN(parsed) || parsed < moq) {
                          updateQuantity(selectedItem.id, moq);
                        }
                      }}
                      className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
