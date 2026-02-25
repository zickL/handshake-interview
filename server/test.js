const assert = require('assert');
const baseUrl = 'http://localhost:3000';

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, options);
  let data = null;
  try {
    data = await res.json();
  } catch (_) {
  }
  return { res, data };
}
async function testCreateStudentSuccess() {
  console.log('Testing POST /students success...');
  const payload = { 
    firstName: 'TestA', 
    lastName: 'UserA' 
  };

  const { res, data } = await request('/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  assert.strictEqual(res.status, 200, 'POST /students should return 200');
  assert.ok(data, 'Response body should be JSON');
  assert.strictEqual(data.first_name, payload.firstName);
  assert.strictEqual(data.last_name, payload.lastName);
  assert.ok(data.id, 'Created student should have id');

  console.log('passed');
  return data;
}

async function runTest() {
  console.log('Starting API Test...');

  try {
    await testCreateStudentSuccess();
    
    console.log('\nAll tests passed successfully!');

  } catch (error) {
    console.error('\n Test Failed:', error.message);
    process.exit(1);
  }
}

runTest();
