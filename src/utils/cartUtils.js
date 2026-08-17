const CART_API_URL = 'https://refined-alone-causing.ngrok-free.dev/inventory/cart/';

export const addToPartyCart = async (party, product, quantity, size, weight = 0) => {
  try {
    // 1. Update local storage
    const savedItems = JSON.parse(localStorage.getItem('manoj_party_items') || '{}');
    const items = savedItems[party.id] || [];

    const qty = parseInt(quantity, 10) || 1;
    const price = parseFloat(product.price) || 0;
    const wt = parseFloat(weight) || 0;

    const newItem = {
      ...product,
      cartItemId: Date.now() + Math.random().toString(),
      qty: qty,
      size: size,
      price: price,
      weight: wt
    };

    items.push(newItem);

    savedItems[party.id] = items;
    localStorage.setItem('manoj_party_items', JSON.stringify(savedItems));

    // 2. Post to API
    const response = await fetch(CART_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({
        product_name: product.name,
        brand: product.brand || '',
        quantity: qty,
        unit_price: price,
        total_price: price * qty,
        customer_name: party.name,
        phone_number: party.phone || '',
      }),
    });

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    return { success: true };
  } catch (err) {
    console.error('Failed to add to party cart:', err);
    return { success: false, error: err.message };
  }
};
