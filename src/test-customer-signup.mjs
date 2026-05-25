async function testEndpoint() {
  try {
    const resPost = await fetch('https://api.codingboss.in/inventory/customer-signup/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({
        customer_name: 'Test Customer2',
        phone: '12345678902',
        address: 'test2',
        password: 'test'
      })
    });
    console.log('customer-signup POST ->', resPost.status);
    const text = await resPost.text();
    console.log(text);
  } catch (e) {
    console.log('Error', e.message);
  }
}
testEndpoint();
