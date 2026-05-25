async function testEndpoint() {
  const url = 'https://api.codingboss.in/inventory/complete-order/';
  
  try {
    const res = await fetch('https://api.codingboss.in/inventory/orders/', {
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });
    const data = await res.json();
    const orders = Array.isArray(data) ? data : (data.orders || data.results || []);
    console.log('Orders found:', orders.length);
    if (orders.length > 0) {
      console.log('Sample order:', orders[0]);
      
      const resPost = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ order_id: orders[0].id })
      });
      console.log('POST with id', orders[0].id, '->', resPost.status);

      const resPost2 = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ order_id: orders[0].order_id })
      });
      console.log('POST with order_id', orders[0].order_id, '->', resPost2.status);
    }
  } catch (e) {
    console.log('Error', e.message);
  }
}
testEndpoint();
