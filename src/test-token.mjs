async function testEndpoint() {
  try {
    const res = await fetch('https://api.codingboss.in/inventory/orders/', {
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });
    const data = await res.json();
    const orders = Array.isArray(data) ? data : (data.orders || data.results || []);
    if (orders.length > 0) {
      const order = orders[0];
      const token = order.order_id || order.token || order.id;
      
      const resPost = await fetch('https://api.codingboss.in/inventory/complete-order/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ order_id: token })
      });
      console.log('complete-order POST with token', token, '->', resPost.status);
      
      const resPostFix = await fetch('https://api.codingboss.in/inventory/fix-order-prices/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ order_id: token, items: [] })
      });
      console.log('fix-order-prices POST with token', token, '->', resPostFix.status);
    }
  } catch (e) {
    console.log('Error', e.message);
  }
}
testEndpoint();
