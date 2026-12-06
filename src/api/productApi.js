

// import API from "./axios";


// // =====================================================
// // GET ACTIVE PRODUCTS
// // =====================================================

// export const fetchProduct = async () => {
//   const response = await API.get("/products/");
//   return response.data;
// };


// // =====================================================
// // GET ALL PRODUCTS
// // =====================================================

// export const getAllProducts = async () => {
//   const response = await API.get("/all-products/");
//   return response.data;
// };


// // =====================================================
// // ADD PRODUCT
// // =====================================================

// export const addProduct = async (newProduct) => {
//   const payload = {
//     ...newProduct,
//     image: null,
//   };

//   const response = await API.post("/products/", payload);

//   return response.data;
// };


// // =====================================================
// // UPDATE PRODUCT
// // =====================================================

// export const updateProduct = async ({
//   productId,
//   updatedData,
// }) => {
//   const response = await API.put(
//     `/products/${productId}/`,
//     updatedData
//   );

//   return response.data;
// };


// // =====================================================
// // TOGGLE ACTIVE / INACTIVE
// // =====================================================

// export const toggleProductStatus = async ({
//   productId,
//   isActive,
// }) => {
//   const response = await API.patch(
//     `/products/${productId}/`,
//     {
//       is_active: isActive,
//     }
//   );

//   return response.data;
// };


// // =====================================================
// // GET INACTIVE PRODUCTS
// // =====================================================

// export const fetchInactiveProducts = async () => {
//   const response = await API.get("/products/inactive/");

//   return response.data;
// };


// // =====================================================
// // DELETE PRODUCT
// // =====================================================

// export const deleteProduct = async (productId) => {
//   const response = await API.delete(
//     `/products/${productId}/`
//   );

//   return response.data;
// };


// // =====================================================
// // DOWNLOAD TEMPLATE
// // =====================================================

// export const downloadProductTemplate = () => {
//   return API.get("/products/bulk-template/", {
//     responseType: "blob",
//   });
// };


// // =====================================================
// // BULK UPLOAD
// // =====================================================

// export const bulkUploadProducts = (formData) => {
//   return API.post(
//     "/products/bulk-upload/",
//     formData,
//     {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     }
//   );
// };


// // =====================================================
// // UPLOAD IMAGE 1
// // =====================================================

// export const uploadProductImage = async ({
//   productId,
//   imageFile,
// }) => {
//   const formData = new FormData();

//   formData.append("image", imageFile);

//   const response = await API.post(
//     `/products/${productId}/upload_image/`,
//     formData,
//     {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     }
//   );

//   return response.data;
// };


// // =====================================================
// // UPLOAD IMAGE 2
// // =====================================================

// export const uploadProductImage2 = async ({
//   productId,
//   imageFile,
// }) => {
//   const formData = new FormData();

//   formData.append("image2", imageFile);

//   const response = await API.post(
//     `/products/${productId}/upload_image2/`,
//     formData,
//     {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     }
//   );

//   return response.data;
// };


// // =====================================================
// // EXPORT PRODUCTS EXCEL
// // =====================================================

// export const exportProductsExcel = async () => {
//   const response = await API.get(
//     "/products/export-excel/",
//     {
//       responseType: "blob",
//     }
//   );

//   const url = window.URL.createObjectURL(
//     new Blob([response.data])
//   );

//   const link = document.createElement("a");

//   link.href = url;
//   link.setAttribute("download", "products.xlsx");

//   document.body.appendChild(link);

//   link.click();

//   link.remove();

//   window.URL.revokeObjectURL(url);
// };








import API from "./axios";


// =====================================================
// GET ACTIVE PRODUCTS
// =====================================================

export const fetchProduct = async () => {
  const response = await API.get("/products/");
  return response.data;
};


// =====================================================
// GET ALL PRODUCTS
// =====================================================

export const getAllProducts = async () => {
  const response = await API.get("/all-products/");
  return response.data;
};


// =====================================================
// ADD PRODUCT
// =====================================================

export const addProduct = async (newProduct) => {
  const payload = {
    ...newProduct,
    image: null,
  };

  const response = await API.post("/products/", payload);

  return response.data;
};


// =====================================================
// UPDATE PRODUCT
// =====================================================

export const updateProduct = async ({
  productId,
  updatedData,
}) => {
  const response = await API.put(
    `/products/${productId}/`,
    updatedData
  );

  return response.data;
};


// =====================================================
// TOGGLE ACTIVE / INACTIVE
// =====================================================

export const toggleProductStatus = async ({
  productId,
  isActive,
}) => {
  const response = await API.patch(
    `/products/${productId}/`,
    {
      is_active: isActive,
    }
  );

  return response.data;
};


// =====================================================
// GET INACTIVE PRODUCTS
// =====================================================

export const fetchInactiveProducts = async () => {
  const response = await API.get("/products/inactive/");

  return response.data;
};


// =====================================================
// DELETE PRODUCT
// =====================================================

export const deleteProduct = async (productId) => {
  const response = await API.delete(
    `/products/${productId}/`
  );

  return response.data;
};


// =====================================================
// DOWNLOAD TEMPLATE
// =====================================================

export const downloadProductTemplate = () => {
  return API.get("/products/bulk-template/", {
    responseType: "blob",
  });
};


// =====================================================
// BULK UPLOAD
// =====================================================

export const bulkUploadProducts = (formData) => {
  return API.post(
    "/products/bulk-upload/",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
};


// =====================================================
// UPLOAD IMAGE 1
// =====================================================

export const uploadProductImage = async ({
  productId,
  imageFile,
}) => {
  const formData = new FormData();

  formData.append("image", imageFile);

  const response = await API.post(
    `/products/${productId}/upload_image/`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};


// =====================================================
// UPLOAD IMAGE 2
// =====================================================

export const uploadProductImage2 = async ({
  productId,
  imageFile,
}) => {
  const formData = new FormData();

  formData.append("image2", imageFile);

  const response = await API.post(
    `/products/${productId}/upload_image2/`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};


// =====================================================
// EXPORT PRODUCTS EXCEL
// =====================================================

export const exportProductsExcel = async () => {
  const response = await API.get(
    "/products/export-excel/",
    {
      responseType: "blob",
    }
  );

  const url = window.URL.createObjectURL(
    new Blob([response.data])
  );

  const link = document.createElement("a");

  link.href = url;
  link.setAttribute("download", "products.xlsx");

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.URL.revokeObjectURL(url);
};


export const fetchProductHistory = async (productId) => {
  const response = await API.get(`/products/${productId}/history/`);
  return response.data;
};
