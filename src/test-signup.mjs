async function testEndpoint() {
  try {
    const resPost = await fetch('https://api.codingboss.in/inventory/signup/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({
        name: 'Test Customer',
        full_name: 'Test Customer',
        phone: '12345678901',
        mobile: '12345678901',
        address: 'test',
        password: 'test',
        role: 'customer',
        username: '12345678901'
      })
    });
    console.log('signup with customer role ->', resPost.status);
    const data = await resPost.json();
    console.log(data);
  } catch (e) {
    console.log('Error', e.message);
  }
}
testEndpoint();
