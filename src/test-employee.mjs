async function testEndpoint() {
  const urls = [
    'https://api.codingboss.in/inventory/employee-login/',
    'https://api.codingboss.in/inventory/login/'
  ];
  for (let url of urls) {
    try {
      const resPost = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ phone: '123', password: '123' })
      });
      console.log('POST', url, '->', resPost.status);
    } catch (e) {
      console.log('Error', url);
    }
  }
}
testEndpoint();
