async function testEndpoint() {
  const urls = [
    'https://api.codingboss.in/inventory/complete-order/',
    'https://api.codingboss.in/inventory/complete-order/1/',
    'https://api.codingboss.in/inventory/complete_order/',
    'https://api.codingboss.in/inventory/orders/1/complete/',
    'https://api.codingboss.in/inventory/orders/complete/1/',
    'https://api.codingboss.in/inventory/complete-order/'
  ];
  
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ order_id: 1 })
      });
      console.log(url, '->', res.status);
    } catch (e) {
      console.log(url, '-> Error');
    }
  }
}
testEndpoint();
