async function testEndpoint() {
  const url = 'https://api.codingboss.in/inventory/fix-order-prices/';
  try {
    const resPost = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ order_id: 1, items: [] })
    });
    console.log('order_id 1 POST ->', resPost.status);
    
    const resPost2 = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ order_id: 31, items: [] })
    });
    console.log('order_id 31 POST ->', resPost2.status);
  } catch (e) {
    console.log('Error', e);
  }
}
testEndpoint();
