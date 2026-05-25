const fetch = require('node-fetch'); // or native
async function testEndpoint() {
  const url = 'https://api.codingboss.in/inventory/fix-order-prices/';
  try {
    const resPost = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ order_id: 31, updates: [] })
    });
    console.log('fix-order-prices POST ->', resPost.status);
  } catch (e) {
    console.log('Error', e);
  }
}
testEndpoint();
