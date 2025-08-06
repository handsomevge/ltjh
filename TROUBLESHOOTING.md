# FixedFloat API 故障排除指南

## 常见错误及解决方案

### 1. "Failed to fetch" / CORS 错误

**错误信息**: `TypeError: Failed to fetch` 或 `CORS policy`

**可能原因**:
- CORS 跨域问题（最常见）
- API 密钥未配置
- 网络连接问题
- API 端点不可用

**解决方案**:

1. **开发环境解决方案**:
   - 已配置 Vite 代理服务器
   - 如果仍有问题，会使用模拟数据
   - 重启开发服务器：`npm run dev`

2. **生产环境解决方案**:
   - 配置反向代理（如 Nginx）
   - 或使用后端 API 代理
   - 或联系 FixedFloat 支持 CORS 配置

3. **检查 API 密钥配置**:
   ```bash
   # 确保已创建 .env 文件
   cp env.example .env
   
   # 编辑 .env 文件，填入正确的 API 密钥
   VITE_FIXEDFLOAT_API_KEY=your_actual_api_key
   VITE_FIXEDFLOAT_API_SECRET=your_actual_api_secret
   ```

### 2. "API 密钥未配置" 错误

**错误信息**: `API 密钥未配置，请检查环境变量`

**解决方案**:
1. 确保已创建 `.env` 文件
2. 确保环境变量名称正确（以 `VITE_` 开头）
3. 重启开发服务器

### 3. "HTTP 401" 错误

**错误信息**: `HTTP 401: Unauthorized`

**可能原因**:
- API 密钥无效
- API 密钥格式错误

**解决方案**:
1. 检查 API 密钥是否正确复制
2. 确保没有多余的空格或换行符
3. 重新生成 API 密钥

### 4. "HTTP 403" 错误

**错误信息**: `HTTP 403: Forbidden`

**可能原因**:
- API 密钥权限不足
- IP 地址被限制

**解决方案**:
1. 检查 API 密钥权限设置
2. 联系 FixedFloat 支持

## 调试步骤

### 1. 使用调试组件

访问测试页面 `http://localhost:5173/test-token-selector`，使用 API 调试器：

1. 检查配置状态
2. 点击"测试 API 连接"
3. 查看详细错误信息

### 2. 检查浏览器控制台

打开浏览器开发者工具，查看控制台输出：

```javascript
// 应该看到类似这样的日志
FixedFloat API 请求: { url: "https://ff.io/api/v2/ccies", ... }
FixedFloat API 响应状态: 200 OK
FixedFloat API 响应数据: { code: 0, data: [...] }
```

### 3. 验证 API 密钥

使用 curl 命令测试 API：

```bash
# 替换为您的实际 API 密钥
API_KEY="your_api_key"
API_SECRET="your_api_secret"

# 生成签名
DATA='{}'
SIGNATURE=$(echo -n "$DATA" | openssl dgst -sha256 -hmac "$API_SECRET" | cut -d' ' -f2)

# 发送请求
curl -X POST \
  -H "Content-Type: application/json; charset=UTF-8" \
  -H "X-API-KEY: $API_KEY" \
  -H "X-API-SIGN: $SIGNATURE" \
  -d "$DATA" \
  "https://ff.io/api/v2/ccies"
```

## 环境变量配置

### 正确的 .env 文件格式

```env
# FixedFloat API 配置
VITE_FIXEDFLOAT_API_KEY=your_api_key_here
VITE_FIXEDFLOAT_API_SECRET=your_api_secret_here

# 其他环境变量
VITE_APP_TITLE=M-DApp
```

### 注意事项

1. **环境变量必须以 `VITE_` 开头**
2. **不要在值周围加引号**
3. **不要在行尾加空格**
4. **重启开发服务器后生效**

## 获取 API 密钥

1. 访问 [FixedFloat API 文档](https://ff.io/api)
2. 注册或登录账户
3. 进入 API 管理页面
4. 点击"Generate"生成密钥
5. 复制 API Key 和 API Secret

## 联系支持

如果问题仍然存在：

1. 检查 [FixedFloat API 文档](https://ff.io/api)
2. 查看 API 状态页面
3. 联系 FixedFloat 技术支持
4. 在项目 Issues 中报告问题

## 临时解决方案

如果 API 暂时不可用，可以使用模拟数据：

```javascript
// 在 src/lib/fixedfloat.js 中添加
async getCurrencies() {
  try {
    this.checkApiConfig()
    const data = await this.request('ccies')
    return data
  } catch (error) {
    console.warn('使用模拟数据:', error.message)
    // 返回模拟数据
    return [
      { code: 'BTC', name: 'Bitcoin', network: 'Bitcoin', enabled: true },
      { code: 'ETH', name: 'Ethereum', network: 'Ethereum', enabled: true },
      { code: 'USDT', name: 'Tether', network: 'Ethereum', enabled: true },
      // ... 更多模拟数据
    ]
  }
}
``` 