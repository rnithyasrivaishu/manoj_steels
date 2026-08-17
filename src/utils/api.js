const API_BASE_URL = 'https://refined-alone-causing.ngrok-free.dev/inventory';

export const fetchProducts = async () => {
  try {
    const response = await fetch('https://refined-alone-causing.ngrok-free.dev/inventory/products/', {
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });
    if (!response.ok) throw new Error('Failed to fetch products');
    const data = await response.json();

    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.results)) return data.results;
    if (data && Array.isArray(data.value)) return data.value;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.products)) return data.products;

    return [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return null;
  }
};

export const fetchCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/categories/`, {
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });
    if (!response.ok) throw new Error('Failed to fetch categories');
    const data = await response.json();

    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.results)) return data.results;
    if (data && Array.isArray(data.value)) return data.value;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.categories)) return data.categories;

    return [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return null;
  }
};

export const addCategory = async (categoryData) => {
  try {
    const isFormData = categoryData instanceof FormData;
    const url = `${API_BASE_URL}/categories/`;

    // IMPORTANT: Do NOT set Content-Type for FormData.
    // The browser sets it automatically with the correct multipart boundary.
    const headers = { 'ngrok-skip-browser-warning': 'true' };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: isFormData ? categoryData : JSON.stringify(categoryData),
    });

    const responseText = await response.text();
    console.log('addCategory response:', response.status, responseText);

    if (!response.ok) {
      let errMsg = `Server error: ${response.status}`;
      try {
        const errJson = JSON.parse(responseText);
        const firstKey = Object.keys(errJson)[0];
        if (firstKey) {
          const val = errJson[firstKey];
          errMsg = Array.isArray(val) ? val[0] : (typeof val === 'string' ? val : JSON.stringify(val));
        }
      } catch (_) { }
      throw new Error(errMsg);
    }

    try { return JSON.parse(responseText); } catch (_) { return { success: true }; }
  } catch (error) {
    console.error('Error adding category:', error);
    throw error;
  }
};

export const editCategory = async (categoryData) => {
  try {
    const isFormData = categoryData instanceof FormData;
    const url = `${API_BASE_URL}/categories/`;

    const headers = { 'ngrok-skip-browser-warning': 'true' };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
      method: 'PUT',
      headers,
      body: isFormData ? categoryData : JSON.stringify(categoryData),
    });

    const responseText = await response.text();
    console.log('editCategory response:', response.status, responseText);

    if (!response.ok) {
      let errMsg = `Server error: ${response.status}`;
      try {
        const errJson = JSON.parse(responseText);
        const firstKey = Object.keys(errJson)[0];
        if (firstKey) {
          const val = errJson[firstKey];
          errMsg = Array.isArray(val) ? val[0] : (typeof val === 'string' ? val : JSON.stringify(val));
        }
      } catch (_) { }
      throw new Error(errMsg);
    }

    try { return JSON.parse(responseText); } catch (_) { return { success: true }; }
  } catch (error) {
    console.error('Error editing category:', error);
    throw error;
  }
};

export const addProduct = async (productData) => {
  try {
    const isFormData = productData instanceof FormData;
    const url = 'https://refined-alone-causing.ngrok-free.dev/inventory/products/';

    const headers = { 'ngrok-skip-browser-warning': 'true' };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: isFormData ? productData : JSON.stringify(productData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      throw new Error(`Server error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

export const deleteCategory = async (categoryId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/categories/`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify({ id: categoryId }),
    });

    if (!response.ok) {
      if (response.status === 404) return true;
      throw new Error('Failed to delete category');
    }
    if (response.status === 204) return true;
    return await response.json();
  } catch (error) {
    console.error('Error deleting category:', error);
    return true;
  }
};

export const deleteProduct = async (productId) => {
  try {
    const url = `${API_BASE_URL}/products/delete/${productId}/`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Delete error response:', errorText);
      if (response.status === 404) return true;
      throw new Error(`Server error: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error('Error deleting product:', error);
    return false;
  }
};
