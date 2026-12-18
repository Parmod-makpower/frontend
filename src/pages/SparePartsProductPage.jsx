import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { useCachedProducts } from "../hooks/useCachedProducts";
import { useSchemes } from "../hooks/useSchemes";
import { useSelectedProducts } from "../hooks/useSelectedProducts";
import { useAuth } from "../context/AuthContext";

import ProductCard from "../components/ProductCard";
import MobilePageHeader from "../components/MobilePageHeader";

import { Search, PackageOpen } from "lucide-react";

export default function SparePartsProductPage() {
  const { partGroup } = useParams();

  const { user } = useAuth();

  const {
    data: allProducts = [],
    isLoading,
  } = useCachedProducts();

  const {
    data: schemes = [],
  } = useSchemes();

  const {
    selectedProducts,
    addProduct,
    updateQuantity,
    updateCartoon,
    cartoonSelection,
  } = useSelectedProducts();

  const [search, setSearch] = useState("");

  // =========================================================
  // DECODE MODEL
  // =========================================================

  const decodedGroup = decodeURIComponent(
    partGroup || ""
  );

  // =========================================================
  // NORMALIZE
  // =========================================================

  const normalizeText = (value) => {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  // =========================================================
  // ACTIVE PRODUCT
  // =========================================================

  const isActiveProduct = (product) => {
    const value = product?.is_active;

    return (
      value === true ||
      value === 1 ||
      value === "1" ||
      String(value).toLowerCase() === "true"
    );
  };

  // =========================================================
  // GET PRODUCT SEARCH TEXT
  // =========================================================

  const getProductSearchText = (product) => {
    return normalizeText(
      [
        product?.product_name,
        product?.name,
        product?.sale_name,
        product?.category,
        product?.sub_category,
        product?.product_type,
        product?.description,
      ]
        .filter(Boolean)
        .join(" ")
    );
  };

  // =========================================================
  // GET MODEL VARIANTS
  //
  // Shark Speaker
  // ↓
  // sharkspeaker
  // shark
  //
  // SP Sound Breaker
  // ↓
  // spsoundbreaker
  // soundbreaker
  //
  // SP15
  // ↓
  // sp15
  //
  // Numeric models remain protected.
  // =========================================================

  const getModelVariants = (model) => {
    const normalized = normalizeText(model);

    if (!normalized) {
      return [];
    }

    const variants = new Set();

    variants.add(normalized);

    // -------------------------------------------------------
    // Remove leading SP for text models
    //
    // SP SOUND BREAKER → SOUND BREAKER
    //
    // But SP15 → DON'T create "15"
    // -------------------------------------------------------

    if (
      normalized.startsWith("sp") &&
      normalized.length > 2 &&
      !/\d/.test(normalized.slice(2))
    ) {
      variants.add(
        normalized.slice(2)
      );
    }

    // -------------------------------------------------------
    // IMPORTANT FIX:
    //
    // SHARK SPEAKER
    // ↓
    // SHARK
    //
    // PARTY BOY SPEAKER
    // ↓
    // PARTY BOY
    //
    // RAFTAAR SPEAKER
    // ↓
    // RAFTAAR
    // -------------------------------------------------------

    const withoutSpeaker =
      normalized.replace(
        /speaker$/,
        ""
      );

    if (
      withoutSpeaker &&
      withoutSpeaker !== normalized
    ) {
      variants.add(
        withoutSpeaker
      );
    }

    // -------------------------------------------------------
    // If SP + SPEAKER model:
    //
    // SP SHARK SPEAKER
    // ↓
    // SHARK
    // -------------------------------------------------------

    if (
      withoutSpeaker.startsWith("sp") &&
      withoutSpeaker.length > 2 &&
      !/\d/.test(
        withoutSpeaker.slice(2)
      )
    ) {
      variants.add(
        withoutSpeaker.slice(2)
      );
    }

    return [
      ...variants,
    ].filter(Boolean);
  };

  // =========================================================
  // MODEL MATCH
  //
  // Examples:
  //
  // Shark Speaker
  // → SHARK PCB       ✅
  // → SHARK Packing   ✅
  // → SHARK Housing   ✅
  // → SHARK BT PCB    ✅
  //
  // HT05
  // → HT05 PCB        ✅
  // → HT05 PCB        ✅
  // → HT05 Housing    ✅
  //
  // SP15
  // → SP15 PCB        ✅
  // → SP151 PCB       ❌
  // =========================================================

  const matchesSelectedModel = (
    product,
    selectedModel
  ) => {
    const productText =
      getProductSearchText(product);

    if (!productText) {
      return false;
    }

    const variants =
      getModelVariants(
        selectedModel
      );

    if (!variants.length) {
      return false;
    }

    return variants.some(
      (model) => {

        const index =
          productText.indexOf(model);

        if (index === -1) {
          return false;
        }

        // ---------------------------------------------------
        // NUMERIC MODEL PROTECTION
        //
        // SP15 ≠ SP151
        // ---------------------------------------------------

        const afterModel =
          productText[
            index + model.length
          ] || "";

        if (
          /\d$/.test(model) &&
          /\d/.test(afterModel)
        ) {
          return false;
        }

        // ---------------------------------------------------
        // TEXT AFTER MODEL
        // ---------------------------------------------------

        const remaining =
          productText.slice(
            index + model.length
          );

        if (!remaining) {
          return false;
        }

        // ---------------------------------------------------
        // SPARE PART INDICATORS
        //
        // We don't restrict to only 3 types.
        //
        // Future:
        // Display PCB
        // Charging PCB
        // Mic PCB
        // BT PCB
        // etc.
        // ---------------------------------------------------

        const spareMarkers = [
          "pcb",
          "packing",
          "housing",
          "spare",
          "btpcb",
          "bluetoothpcb",
        ];

        return spareMarkers.some(
          (marker) =>
            remaining.includes(marker)
        );
      }
    );
  };

  // =========================================================
  // FIND ALL SPARE PARTS
  // =========================================================

  const spareParts = useMemo(() => {
    const group =
      decodedGroup.trim();

    if (!group) {
      return [];
    }

    return allProducts.filter(
      (product) => {

        // ---------------------------------------------------
        // ACTIVE
        // ---------------------------------------------------

        if (
          !isActiveProduct(product)
        ) {
          return false;
        }

        // ---------------------------------------------------
        // MAIN SPEAKER PRODUCT KO REMOVE
        //
        // sub_category = SPEAKER
        // is page ka model hai, spare part nahi.
        // ---------------------------------------------------

        if (
          normalizeText(
            product?.sub_category
          ) === "speaker"
        ) {
          return false;
        }

        // ---------------------------------------------------
        // MODEL MATCH
        // ---------------------------------------------------

        return matchesSelectedModel(
          product,
          group
        );
      }
    );
  }, [
    allProducts,
    decodedGroup,
  ]);

  // =========================================================
  // SEARCH
  // =========================================================

  const searchText =
    search.trim().toLowerCase();

  const filteredProducts =
    useMemo(() => {

      if (!searchText) {
        return spareParts;
      }

      return spareParts.filter(
        (product) => {

          const searchableText =
            String(
              [
                product?.product_name,
                product?.name,
                product?.sale_name,
                product?.product_type,
                product?.category,
                product?.sub_category,
                product?.description,
              ]
                .filter(Boolean)
                .join(" ")
            ).toLowerCase();

          return searchableText.includes(
            searchText
          );
        }
      );
    }, [
      spareParts,
      searchText,
    ]);

  // =========================================================
  // SORT BY PRICE
  //
  // IMPORTANT:
  // No duplicate removal.
  // =========================================================

  const sortedProducts =
    useMemo(() => {

      return [
        ...filteredProducts,
      ].sort((a, b) => {

        const priceA =
          Number(a?.price) || 0;

        const priceB =
          Number(b?.price) || 0;

        return priceA - priceB;
      });

    }, [
      filteredProducts,
    ]);

  // =========================================================
  // RESET SEARCH
  // =========================================================

  useEffect(() => {
    setSearch("");
  }, [partGroup]);

  // =========================================================
  // SCHEME
  // =========================================================

  const hasScheme = (productId) => {

    return schemes.some(
      (scheme) => {

        if (
          !Array.isArray(
            scheme?.conditions
          )
        ) {
          return false;
        }

        return scheme.conditions.some(
          (condition) =>
            Number(
              condition?.product
            ) === Number(productId)
        );
      }
    );
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">

        <MobilePageHeader
          title={decodedGroup}
        />

        <div
          className="
            pt-[70px]
            sm:pt-5
            flex
            justify-center
            items-center
            h-60
          "
        >
          <p className="text-xs text-gray-500">
            Loading spare parts...
          </p>
        </div>

      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div
      className="
        min-h-screen
        bg-gray-50
        px-2
        sm:px-4
        pb-20
      "
    >

      {/* =====================================================
          MOBILE HEADER
      ===================================================== */}

      <MobilePageHeader
        title={decodedGroup}
      />

      <main
        className="
          mx-auto
          pt-[60px]
          sm:pt-4
        "
      >

        {/* ===================================================
            SEARCH
        =================================================== */}

        {spareParts.length > 0 && (
          <div
            className="
              mb-3
              bg-white
              border
              border-gray-200
              rounded-lg
              px-3
              py-2
              flex
              items-center
              gap-2
            "
          >

            <Search
              size={15}
              className="
                text-gray-400
                flex-shrink-0
              "
            />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Search spare parts..."
              className="
                w-full
                bg-transparent
                outline-none
                text-xs
                text-gray-700
                placeholder:text-gray-400
              "
            />

            {search && (
              <button
                type="button"
                onClick={() =>
                  setSearch("")
                }
                className="
                  text-[10px]
                  text-gray-400
                  hover:text-gray-600
                  flex-shrink-0
                "
              >
                Clear
              </button>
            )}

          </div>
        )}

        {/* ===================================================
            RESULT INFO
        =================================================== */}

        {spareParts.length > 0 && (
          <div
            className="
              flex
              items-center
              justify-between
              px-1
              mb-2
            "
          >

            <span
              className="
                text-[10px]
                text-gray-400
              "
            >
              {search
                ? `${sortedProducts.length} parts found`
                : `${spareParts.length} spare parts`}
            </span>

            <span
              className="
                text-[10px]
                text-gray-400
              "
            >
              {decodedGroup}
            </span>

          </div>
        )}

        {/* ===================================================
            PRODUCTS
        =================================================== */}

        {sortedProducts.length === 0 ? (

          <div
            className="
              bg-white
              border
              border-gray-200
              rounded-lg
              py-12
              px-4
              text-center
            "
          >

            <PackageOpen
              size={32}
              className="
                mx-auto
                text-gray-300
                mb-2
              "
            />

            <p
              className="
                text-xs
                font-medium
                text-gray-600
              "
            >
              {search
                ? "No matching spare parts"
                : "No spare parts found"}
            </p>

            <p
              className="
                text-[10px]
                text-gray-400
                mt-1
              "
            >
              {search
                ? `No results for "${search}"`
                : `No parts available for ${decodedGroup}`}
            </p>

            {search && (
              <button
                type="button"
                onClick={() =>
                  setSearch("")
                }
                className="
                  mt-3
                  text-[10px]
                  font-medium
                  text-blue-600
                  hover:text-blue-700
                "
              >
                Clear search
              </button>
            )}

          </div>

        ) : (

          <div
            className="
              grid
              grid-cols-2
              sm:grid-cols-3
              md:grid-cols-4
              lg:grid-cols-5
              gap-2
              sm:gap-3
            "
          >

            {sortedProducts.map(
              (prod, index) => {

                const prodId =
                  prod?.id ??
                  prod?.product_id ??
                  prod?.product_code ??
                  "spare";

                return (
                  <ProductCard
                    key={`${prodId}-${index}`}
                    prod={prod}
                    hasScheme={hasScheme}
                    user={user}
                    selectedProducts={
                      selectedProducts
                    }
                    addProduct={
                      addProduct
                    }
                    updateQuantity={
                      updateQuantity
                    }
                    updateCartoon={
                      updateCartoon
                    }
                    cartoonSelection={
                      cartoonSelection
                    }
                    cardWidth="w-full"
                  />
                );
              }
            )}

          </div>
        )}

      </main>
    </div>
  );
}