async function testEndpoint() {
  try {
    const res = await fetch('https://api.codingboss.in/inventory/orders/', {
      headers: { 'ngrok-skip-browser-warning': 'true' }
    });
    const data = await res.json();
    const orders = Array.isArray(data) ? data : (data.orders || data.results || []);
    console.log('ngrok orders:', orders.length);
    if (orders.length > 0) {
      console.log('ngrok first order id:', orders[0].id);
    }
  } catch (e) {
    console.log('Error', e.message);
  }
}
testEndpoint();
