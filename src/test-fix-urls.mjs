const fetch = require('node-fetch'); // assuming we run with native fetch
async function testEndpoint() {
  const urls = [
    'https://api.codingboss.in/inventory/fix-order-prices/31/',
    'https://api.codingboss.in/inventory/fix-order-prices/?order_id=31',
    'https://api.codingboss.in/inventory/orders/31/fix_prices/',
    'https://api.codingboss.in/inventory/fix_order_prices/'
  ];
  for (let url of urls) {
    try {
      const resPost = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ order_id: 31, items: [] })
      });
      console.log('POST', url, '->', resPost.status);
    } catch (e) {
      console.log('Error', url);
    }
  }
}
testEndpoint();
