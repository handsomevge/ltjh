// 测试代理配置的脚本
const fetch = require('node-fetch');

async function testProxy() {
  try {
    console.log('测试代理配置...');
    
    const response = await fetch('http://localhost:5173/api/fixedfloat/ccies', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'X-API-KEY': 'Z0E9lzm72Nd9dzFnfSYg9ZMZqxC7iRLmr6M9aDlH',
        'X-API-SIGN': '084a56f63bbb243572b42e96cd28823c93b430fbdff1fa7400c9e20551f4d907'
      },
      body: '{}'
    });
    
    console.log('响应状态:', response.status);
    const data = await response.json();
    console.log('响应数据:', JSON.stringify(data, null, 2));
    
  } catch (error) {
    console.error('代理测试失败:', error.message);
  }
}

testProxy(); 