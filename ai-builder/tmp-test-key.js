const key = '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';

async function testMistral() {
  const rs = await fetch('https://api.mistral.ai/v1/models', {
    headers: { Authorization: `Bearer ${key}` }
  });
  console.log('Mistral API Status:', rs.status);
}

async function testNvidia() {
  const rs = await fetch('https://integrate.api.nvidia.com/v1/models', {
    headers: { Authorization: `Bearer ${key}` }
  });
  console.log('Nvidia API Status:', rs.status);
}

testMistral().then(testNvidia);
