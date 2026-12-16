import { useCachedProducts } from "../hooks/useCachedProducts";
import { useSchemes } from "../hooks/useSchemes";
import { useSelectedProducts } from "../hooks/useSelectedProducts";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";

export default function SlidingProductsCards({ trendingIds = [], title }) {
  const { data: allProducts = [], isLoading } = useCachedProducts();
  const { data: schemes = [] } = useSchemes();

  // ✅ अब चार functions ले रहे हैं (BatteryPage जैसा)
  const {
    selectedProducts,
    addProduct,
    updateQuantity,
    updateCartoon,
    cartoonSelection,
  } = useSelectedProducts();

  const { user } = useAuth();

  if (isLoading) {
    return <p className="text-gray-500 text-sm">Loading trending products...</p>;
  }

  // ✅ Filter products by IDs
  const trendingProducts = allProducts.filter((prod) =>
    trendingIds.includes(prod.product_id)
  );

  if (!trendingProducts.length) {
    return <p className="text-gray-500 text-sm">No Scheme products found.</p>;
  }

  const hasScheme = (productId) =>
    schemes.some(
      (scheme) =>
        Array.isArray(scheme.conditions) &&
        scheme.conditions.some((cond) => cond.product === productId)
    );

  return (
    <div>
    

      {/* 🔥 Mobile: horizontal scroll (scrollbar hidden) | Desktop: Grid */}
      <div className="overflow-x-auto md:overflow-visible -mx-2 px-2 scrollbar-hide">
        <div className="fle grid grid-cols-2 lg:grid-cols-6 gap-2">
          {trendingProducts.map((prod) => {
            const prodId = prod.id ?? prod.product_id;

            return (
              <ProductCard
                key={prodId}
                prod={prod}
                hasScheme={hasScheme}
                user={user}
                selectedProducts={selectedProducts}
                addProduct={addProduct}
                updateQuantity={updateQuantity}
                updateCartoon={updateCartoon}
                cartoonSelection={cartoonSelection}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}






// import { useMemo } from "react";
// import { useCachedProducts } from "../hooks/useCachedProducts";
// import { useSchemes } from "../hooks/useSchemes";
// import { useSelectedProducts } from "../hooks/useSelectedProducts";
// import { useAuth } from "../context/AuthContext";
// import ProductCard from "../components/ProductCard";

// export default function SlidingProductsCards({ title }) {
//   const { data: allProducts = [], isLoading } = useCachedProducts();
//   const { data: schemes = [] } = useSchemes();

//   const {
//     selectedProducts,
//     addProduct,
//     updateQuantity,
//     updateCartoon,
//     cartoonSelection,
//   } = useSelectedProducts();

//   const { user } = useAuth();

//   // Filter active products and sort by top_selling priority (highest first)
//   const trendingProducts = useMemo(() => {
//     return allProducts
//       .filter((prod) => {
//         const priority = Number(prod.top_selling);

//         return (
//           prod.is_active &&
//           Number.isFinite(priority) &&
//           priority > 0
//         );
//       })
//       .sort((a, b) => {
//         return Number(b.top_selling) - Number(a.top_selling);
//       });
//   }, [allProducts]);

//   const hasScheme = (productId) =>
//     schemes.some(
//       (scheme) =>
//         Array.isArray(scheme.conditions) &&
//         scheme.conditions.some(
//           (cond) => Number(cond.product) === Number(productId)
//         )
//     );

//   if (isLoading) {
//     return (
//       <p className="text-gray-500 text-sm">
//         Loading top selling products...
//       </p>
//     );
//   }

//   if (!trendingProducts.length) {
//     return (
//       <p className="text-gray-500 text-sm">
//         No Top Selling products found.
//       </p>
//     );
//   }

//   return (
//     <div>
//       <div className="overflow-x-auto md:overflow-visible -mx-2 px-2 scrollbar-hide">
//         <div className="grid grid-cols-2 lg:grid-cols-6 gap-2">
//           {trendingProducts.map((prod) => {
//             const prodId = prod.id ?? prod.product_id;

//             return (
//               <ProductCard
//                 key={prodId}
//                 prod={prod}
//                 hasScheme={hasScheme}
//                 user={user}
//                 selectedProducts={selectedProducts}
//                 addProduct={addProduct}
//                 updateQuantity={updateQuantity}
//                 updateCartoon={updateCartoon}
//                 cartoonSelection={cartoonSelection}
//               />
//             );
//           })}
//         </div>
//       </div>
//     </div>
//   );
// }
