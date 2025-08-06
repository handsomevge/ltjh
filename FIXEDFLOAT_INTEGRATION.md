# FixedFloat 币种选择器集成

本项目已成功集成 FixedFloat 平台的币种选择功能，支持实时获取币种汇率信息。

## 功能特性

- ✅ 实时获取 FixedFloat 平台的可用币种列表
- ✅ 支持全部币种、可用币种、不可用币种筛选
- ✅ 币种搜索功能（代码、名称、网络）
- ✅ 显示币种名称、代码、网络和状态
- ✅ 加载状态和错误处理
- ✅ 响应式设计

## 配置步骤

### 1. 获取 FixedFloat API 密钥

1. 访问 [FixedFloat API 文档](https://ff.io/api)
2. 注册或登录 FixedFloat 账户
3. 进入 API 管理页面
4. 点击"Generate"按钮生成 API 密钥
5. 复制 API Key 和 API Secret

### 2. 配置环境变量

1. 复制 `env.example` 为 `.env`：
   ```bash
   cp env.example .env
   ```

2. 编辑 `.env` 文件，填入您的 API 密钥：
   ```env
   VITE_FIXEDFLOAT_API_KEY=your_api_key_here
   VITE_FIXEDFLOAT_API_SECRET=your_api_secret_here
   ```

3. 重启开发服务器：
   ```bash
   npm run dev
   ```

## 使用方法

### 基本用法

```vue
<template>
  <TokenSelector v-model="selectedCurrency">
    <Button variant="outline">
      {{ selectedCurrency || '选择币种' }}
    </Button>
  </TokenSelector>
</template>

<script setup>
import { ref } from 'vue'
import TokenSelector from '@/components/TokenSelector.vue'
import { Button } from '@/components/ui/button'

const selectedCurrency = ref('')
</script>
```

### 返回数据格式

选择币种后，`selectedCurrency` 的值格式为：`BTC`（币种代码）

## API 接口说明

### 获取可用币种列表
- **URL**: `https://ff.io/api/v2/ccies`
- **方法**: POST
- **说明**: 获取 FixedFloat 平台支持的所有币种信息

### 返回数据字段

| 字段 | 类型 | 说明 |
|------|------|------|
| code | string | 币种代码 |
| coin | string | 币种标识 |
| network | string | 网络名称 |
| priority | number | 优先级 |
| name | string | 币种名称 |
| recv | number | 是否支持接收 (1=支持, 0=不支持) |
| send | number | 是否支持发送 (1=支持, 0=不支持) |
| tag | string | 标签要求 (如 MEMO) |
| logo | string | 币种图标 URL |
| color | string | 币种颜色 |

## 组件特性

### TokenSelector 组件

- **Props**:
  - `modelValue`: 选中的币种对值

- **Events**:
  - `update:modelValue`: 选择币种时触发

- **Slots**:
  - `default`: 触发按钮内容

### 功能特性

1. **币种类型筛选**: 支持全部币种、可用币种、不可用币种筛选
2. **搜索功能**: 支持按币种代码、名称、网络搜索
3. **实时数据**: 自动从 FixedFloat API 获取最新币种列表
4. **错误处理**: 网络错误时显示重试按钮
5. **加载状态**: 数据加载时显示加载动画

## 开发说明

### 文件结构

```
src/
├── components/
│   ├── TokenSelector.vue          # 币种选择器组件
│   └── TokenSelectorExample.vue   # 使用示例
├── lib/
│   └── fixedfloat.js             # FixedFloat API 封装
└── env.example                   # 环境变量示例
```

### API 封装

`src/lib/fixedfloat.js` 提供了完整的 FixedFloat API 封装：

- `getCurrencies()`: 获取可用币种列表
- `getRates()`: 获取汇率信息
- `getFloatRatesXML()`: 获取浮动汇率 XML
- `getFixedRatesXML()`: 获取固定汇率 XML

## 注意事项

1. **API 限制**: FixedFloat API 每分钟限制 250 个权重单位
2. **网络请求**: 确保网络连接正常
3. **API 密钥**: 请妥善保管您的 API 密钥
4. **错误处理**: 组件已内置错误处理机制

## 故障排除

### 常见问题

1. **数据加载失败**
   - 检查网络连接
   - 验证 API 密钥是否正确
   - 查看浏览器控制台错误信息

2. **环境变量不生效**
   - 确保重启了开发服务器
   - 检查 `.env` 文件格式是否正确

3. **API 请求被限制**
   - 检查是否超过了 API 调用限制
   - 等待一段时间后重试

## 更新日志

- **v1.0.0**: 初始版本，支持基本的币种选择功能
- 集成 FixedFloat API
- 支持浮动和固定汇率
- 添加搜索和筛选功能 