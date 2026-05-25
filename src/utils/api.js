const API_BASE_URL = 'https://api.codingboss.in/inventory';

export const fetchProducts = async () => {
  try {
    const response = await fetch('https://api.codingboss.in/inventory/products/', {
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });
    if (!response.ok) throw new Error('Failed to fetch products');
    return await response.json();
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
    return await response.json();
  } catch (error) {
    console.error('Error fetching categories:', error);
    return null;
  }
};

export const addCategory = async (categoryData) => {
  try {
    const isFormData = categoryData instanceof FormData;
    // Endpoint specifically requested by user
    const url = `${API_BASE_URL}/api/categories/`;
    
    const headers = {};
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    headers['Accept'] = 'application/json';
    headers['ngrok-skip-browser-warning'] = 'true';

    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: isFormData ? categoryData : JSON.stringify(categoryData),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Server error response:', errorText);
      throw new Error(`Server error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error adding category:', error);
    throw error;
  }
};

export const addProduct = async (productData) => {
  try {
    const isFormData = productData instanceof FormData;
    const url = 'https://api.codingboss.in/inventory/products/';
    
    const headers = {};
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    headers['Accept'] = 'application/json';
    headers['ngrok-skip-browser-warning'] = 'true';
    headers['Accept'] = 'application/json';

    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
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


export const deleteCategory = async (categoryName) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/categories/delete-by-name/`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify({ name: categoryName }),
    });
    
    if (!response.ok) {
      if (response.status === 404) return true;
      throw new Error('Failed to delete category');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error deleting category:', error);
    // Allow local deletion to proceed even if backend fails
    return true;
  }
};

export const deleteProduct = async (productId) => {
  try {
    const url = `${API_BASE_URL}/products/delete/${productId}/`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Delete error response:', errorText);
      // If it's a 404, it might already be deleted, so we can treat it as success for the UI
      if (response.status === 404) return true;
      throw new Error(`Server error: ${response.status}`);
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting product:', error);
    return false;
  }
};



