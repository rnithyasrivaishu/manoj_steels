async function testEndpoint() {
  const url1 = 'inventory/customer-login/';
  const url2 = 'inventory/employee-login/';
  try {
    const res1 = await fetch(url1, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ phone: '123', password: '123' })
    });
    console.log('customer-login ->', res1.status);

    const res2 = await fetch(url2, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
      body: JSON.stringify({ phone: '123', password: '123' })
    });
    console.log('employee-login ->', res2.status);
  } catch (e) {
    console.log('Error', e);
  }
}
testEndpoint();
