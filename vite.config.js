// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import tailwindcss from "@tailwindcss/vite";
// import { VitePWA } from "vite-plugin-pwa";

// export default defineConfig({
//   plugins: [
//     react(),
//     tailwindcss(),

//     VitePWA({
//       registerType: "prompt",

//       includeAssets: [
//         "favicon.ico",
//         "robots.txt",
//         "icons/*",
//       ],

//       manifest: {
//         name: "Makpower App",
//         short_name: "Makpower",
//         description: "Mera eCommerce PWA App",

//         theme_color: "#ffffff",
//         background_color: "#ffffff",

//         display: "standalone",

//         start_url: "/",
//         scope: "/",

//         icons: [
//           {
//             src: "/icons/icon-192x192.png",
//             sizes: "192x192",
//             type: "image/png",
//             purpose: "any",
//           },
//           {
//             src: "/icons/icon-512x512.png",
//             sizes: "512x512",
//             type: "image/png",
//             purpose: "any",
//           },
//           {
//             src: "/icons/icon-512x512-maskable.png",
//             sizes: "512x512",
//             type: "image/png",
//             purpose: "maskable",
//           },
//         ],
//       },

//       workbox: {
//         skipWaiting: true,
//         clientsClaim: true,
//         cleanupOutdatedCaches: true,
//         maximumFileSizeToCacheInBytes: 5000000,

//         runtimeCaching: [
//           {
//             urlPattern: ({ request }) =>
//               request.destination === "document",

//             handler: "NetworkFirst",

//             options: {
//               cacheName: "html-cache",
//             },
//           },

//           {
//             urlPattern: ({ request }) =>
//               ["script", "style", "worker"].includes(
//                 request.destination
//               ),

//             handler: "StaleWhileRevalidate",

//             options: {
//               cacheName: "asset-cache",
//             },
//           },

//           {
//             urlPattern: ({ request }) =>
//               ["image", "font"].includes(
//                 request.destination
//               ),

//             handler: "CacheFirst",

//             options: {
//               cacheName: "static-resources",
//             },
//           },
//         ],

//         navigateFallback: "/index.html",
//       },
//     }),
//   ],

//   base: "/",
// });



// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import tailwindcss from "@tailwindcss/vite";
// import { VitePWA } from "vite-plugin-pwa";

// export default defineConfig({
//   plugins: [
//     react(),
//     tailwindcss(),
//     VitePWA({
//       registerType: "prompt",
//       includeAssets: ["favicon.ico", "robots.txt", "icons/*"],
//       manifest: {
//         name: "Makpower App",
//         short_name: "Makpower",
//         description: "Mera eCommerce PWA App",
//         theme_color: "#ffffff",
//         background_color: "#ffffff",
//         display: "standalone",
//         start_url: "/",
//         scope: "/",
//         icons: [
//           { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
//           { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
//           { src: "/icons/icon-512x512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
//         ],
//       },
//       workbox: {
//         skipWaiting: true,
//         clientsClaim: true,
//         cleanupOutdatedCaches: true,
//         maximumFileSizeToCacheInBytes: 5000000,
//         runtimeCaching: [
//           {
//             urlPattern: ({ request }) => request.destination === "document",
//             handler: "NetworkFirst",
//             options: { cacheName: "html-cache" },
//           },
//           {
//             urlPattern: ({ request }) => ["script", "style", "worker"].includes(request.destination),
//             handler: "StaleWhileRevalidate",
//             options: { cacheName: "asset-cache" },
//           },
//           {
//             urlPattern: ({ request }) => ["image", "font"].includes(request.destination),
//             handler: "CacheFirst",
//             options: { cacheName: "static-resources" },
//           },
//         ],
//         navigateFallback: "/index.html",
//       },
//     }),
//   ],
//   base: "/",
//   build: {
//     rollupOptions: {
//       output: {
//         manualChunks(id) {
//           if (!id.includes("node_modules")) return;
//           if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react-vendor";
//           if (/node_modules\/(react-router-dom|@remix-run\/router)\//.test(id)) return "router-vendor";
//           if (/node_modules\/(xlsx|xlsx-js-style)\//.test(id)) return "excel-vendor";
//           if (/node_modules\/(jspdf|jspdf-autotable|html2canvas|dom-to-image)\//.test(id)) return "export-vendor";
//           if (/node_modules\/(react-icons|lucide-react)\//.test(id)) return "icons-vendor";
//           if (/node_modules\/framer-motion\//.test(id)) return "motion-vendor";
//           if (/node_modules\/(react-hot-toast|react-toastify)\//.test(id)) return "toast-vendor";
//         },
//       },
//     },
//   },
// });









import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["favicon.ico", "robots.txt", "icons/*"],
      manifest: {
        name: "Makpower App",
        short_name: "Makpower",
        description: "Mera eCommerce PWA App",
        theme_color: "#ffffff",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512x512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 5000000,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "document",
            handler: "NetworkFirst",
            options: { cacheName: "html-cache" },
          },
          {
            urlPattern: ({ request }) => ["image", "font"].includes(request.destination),
            handler: "CacheFirst",
            options: { cacheName: "static-resources" },
          },
        ],
        navigateFallback: "/index.html",
      },
    }),
  ],
  base: "/",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react-vendor";
          if (/node_modules\/(react-router-dom|@remix-run\/router)\//.test(id)) return "router-vendor";
          if (/node_modules\/(xlsx|xlsx-js-style)\//.test(id)) return "excel-vendor";
          if (/node_modules\/(jspdf|jspdf-autotable|html2canvas|dom-to-image)\//.test(id)) return "export-vendor";
          if (/node_modules\/(react-icons|lucide-react)\//.test(id)) return "icons-vendor";
          if (/node_modules\/framer-motion\//.test(id)) return "motion-vendor";
          if (/node_modules\/(react-hot-toast|react-toastify)\//.test(id)) return "toast-vendor";
        },
      },
    },
  },
});
