async function testEndpoint() {
  const url = 'https://api.codingboss.in/inventory/complete-order/';
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ order_id: 999999 })
    });
    console.log('order_id 999999 ->', res.status);

    const res2 = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ order_id: null })
    });
    console.log('order_id null ->', res2.status);

  } catch (e) {
    console.log('Error');
  }
}
testEndpoint();
