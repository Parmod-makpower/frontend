
// import React, { useEffect } from "react";
// import ReactDOM from "react-dom/client";
// import App from "./App";
// import "./index.css";
// import useSessionGuard from "./hooks/useSessionGuard";

// import {
//   QueryClient,
//   QueryClientProvider,
// } from "@tanstack/react-query";

// import { persistQueryClient } from "@tanstack/react-query-persist-client";

// import {
//   createSyncStoragePersister,
// } from "@tanstack/query-sync-storage-persister";

// import { getAllProducts } from "./api/productApi";

// import {
//   AuthProvider,
//   useAuth,
// } from "./context/AuthContext";

// import { StockProvider } from "./context/StockContext";


// // =========================================================
// // QUERY CLIENT SETUP
// // =========================================================

// export const queryClient = new QueryClient();


// // =========================================================
// // MAKE QUERY CLIENT AVAILABLE FOR PWA UPDATE
// // =========================================================

// window.__queryClient = queryClient;


// // =========================================================
// // PERSISTED LOCAL STORAGE PERSISTER
// // =========================================================

// export const localStoragePersister =
//   createSyncStoragePersister({
//     storage: window.localStorage,

//     // Custom key so we can clear it safely
//     // when a new frontend version is installed.
//     key: "makpower-react-query-cache",
//   });


// // =========================================================
// // PERSIST QUERY CACHE
// // =========================================================

// persistQueryClient({
//   queryClient,
//   persister: localStoragePersister,
// });


// // =========================================================
// // ROOT COMPONENT
// // =========================================================

// function Root() {
//   const { user } = useAuth();

//   useSessionGuard(user);

//   useEffect(() => {
//     const preloadData = async () => {
//       if (user) {
       
//         const cachedProducts = queryClient.getQueryData(["all-products"]);

//         if (!cachedProducts) {
//           await queryClient.fetchQuery({
//             queryKey: ["all-products"],
//             queryFn: getAllProducts,
//             staleTime: 0,
//           });
//         }
//       }
//     };

//     preloadData();
//   }, [user]);

//   return <App />;
// }


// // =========================================================
// // REACT ROOT
// // =========================================================

// const root = ReactDOM.createRoot(
//   document.getElementById("root")
// );

// root.render(

//   <React.StrictMode>
//     <QueryClientProvider
//       client={queryClient}
//     >
//       <AuthProvider>
//         <StockProvider>
//           <Root />
//         </StockProvider>
//       </AuthProvider>

//     </QueryClientProvider>

//   </React.StrictMode>

// );







import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import useSessionGuard from "./hooks/useSessionGuard";

import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import { persistQueryClient } from "@tanstack/react-query-persist-client";

import {
  createSyncStoragePersister,
} from "@tanstack/query-sync-storage-persister";

import { getAllProducts } from "./api/productApi";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import { StockProvider } from "./context/StockContext";


// =========================================================
// QUERY CLIENT SETUP
// =========================================================

export const queryClient = new QueryClient();


// =========================================================
// MAKE QUERY CLIENT AVAILABLE FOR PWA UPDATE
// =========================================================

window.__queryClient = queryClient;


// =========================================================
// PERSISTED LOCAL STORAGE PERSISTER
// =========================================================

export const localStoragePersister =
  createSyncStoragePersister({
    storage: window.localStorage,

    // Custom key so we can clear it safely
    // when a new frontend version is installed.
    key: "makpower-react-query-cache",
  });


// =========================================================
// PERSIST QUERY CACHE
// =========================================================

persistQueryClient({
  queryClient,
  persister: localStoragePersister,
  // Bump this value when cached API data structures change.
  // Existing clients will discard the older persisted query snapshot once.
  buster: "makpower-cache-v2-order-submit-fix",
  maxAge: 24 * 60 * 60 * 1000,
});


// =========================================================
// ROOT COMPONENT
// =========================================================

function Root() {
  const { user } = useAuth();

  useSessionGuard(user);

  useEffect(() => {
    const preloadData = async () => {
      if (user) {
       
        const cachedProducts = queryClient.getQueryData(["all-products"]);

        if (!cachedProducts) {
          await queryClient.fetchQuery({
            queryKey: ["all-products"],
            queryFn: getAllProducts,
            staleTime: 0,
          });
        }
      }
    };

    preloadData();
  }, [user]);

  return <App />;
}


// =========================================================
// REACT ROOT
// =========================================================

const root = ReactDOM.createRoot(
  document.getElementById("root")
);

root.render(

  <React.StrictMode>
    <QueryClientProvider
      client={queryClient}
    >
      <AuthProvider>
        <StockProvider>
          <Root />
        </StockProvider>
      </AuthProvider>

    </QueryClientProvider>

  </React.StrictMode>

);