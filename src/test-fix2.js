async function testEndpoint() {
  const url = 'https://api.codingboss.in/inventory/fix-order-prices/';
  try {
    const resPost = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ order_id: 31, items: [] })
    });
    console.log('fix-order-prices POST ->', resPost.status);
    
    const resPut = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ order_id: 31, items: [] })
    });
    console.log('fix-order-prices PUT ->', resPut.status);
  } catch (e) {
    console.log('Error', e);
  }
}
testEndpoint();
