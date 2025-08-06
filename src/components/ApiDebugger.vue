<template>
  <div class="p-4 border rounded-lg bg-yellow-50">
    <h3 class="text-lg font-semibold mb-4 text-yellow-900">API 调试信息</h3>
    
    <!-- 配置状态 -->
    <div class="space-y-2 mb-4">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">API Key:</span>
        <span :class="hasApiKey ? 'text-green-600' : 'text-red-600'">
          {{ hasApiKey ? '✅ 已配置' : '❌ 未配置' }}
        </span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">API Secret:</span>
        <span :class="hasApiSecret ? 'text-green-600' : 'text-red-600'">
          {{ hasApiSecret ? '✅ 已配置' : '❌ 未配置' }}
        </span>
      </div>
    </div>
    
    <!-- 测试按钮 -->
    <div class="space-y-2">
      <Button 
        @click="testApiConnection" 
        :disabled="!hasApiKey || !hasApiSecret || testing"
        variant="outline"
        size="sm"
        class="w-full"
      >
        {{ testing ? '测试中...' : '测试 API 连接' }}
      </Button>
      
      <Button 
        @click="showConfig" 
        variant="outline"
        size="sm"
        class="w-full"
      >
        显示配置信息
      </Button>
    </div>
    
    <!-- 测试结果 -->
    <div v-if="testResult" class="mt-4 p-3 rounded bg-white">
      <h4 class="font-medium mb-2">测试结果:</h4>
      <pre class="text-xs overflow-auto">{{ testResult }}</pre>
    </div>
    
    <!-- 配置信息 -->
    <div v-if="showConfigInfo" class="mt-4 p-3 rounded bg-white">
      <h4 class="font-medium mb-2">配置信息:</h4>
      <div class="text-xs space-y-1">
        <div><strong>API Key:</strong> {{ maskedApiKey }}</div>
        <div><strong>API Secret:</strong> {{ maskedApiSecret }}</div>
        <div><strong>Base URL:</strong> https://ff.io/api/v2</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Button } from '@/components/ui/button'
import { fixedFloatAPI } from '@/lib/fixedfloat'

const testing = ref(false)
const testResult = ref('')
const showConfigInfo = ref(false)

// 检查 API 配置
const hasApiKey = computed(() => {
  return !!import.meta.env.VITE_FIXEDFLOAT_API_KEY
})

const hasApiSecret = computed(() => {
  return !!import.meta.env.VITE_FIXEDFLOAT_API_SECRET
})

// 掩码显示 API 密钥
const maskedApiKey = computed(() => {
  const key = import.meta.env.VITE_FIXEDFLOAT_API_KEY
  if (!key) return '未配置'
  return key.length > 8 ? `${key.substring(0, 4)}...${key.substring(key.length - 4)}` : '***'
})

const maskedApiSecret = computed(() => {
  const secret = import.meta.env.VITE_FIXEDFLOAT_API_SECRET
  if (!secret) return '未配置'
  return secret.length > 8 ? `${secret.substring(0, 4)}...${secret.substring(secret.length - 4)}` : '***'
})

// 测试 API 连接
async function testApiConnection() {
  testing.value = true
  testResult.value = ''
  
  try {
    console.log('开始测试 API 连接...')
    
    // 检查配置
    fixedFloatAPI.checkApiConfig()
    
    // 测试获取币种列表
    const result = await fixedFloatAPI.getCurrencies()
    
    testResult.value = JSON.stringify({
      success: true,
      message: 'API 连接成功',
      dataCount: Array.isArray(result) ? result.length : '未知',
      sampleData: Array.isArray(result) && result.length > 0 ? result[0] : null
    }, null, 2)
    
  } catch (error) {
    testResult.value = JSON.stringify({
      success: false,
      error: error.message,
      stack: error.stack
    }, null, 2)
  } finally {
    testing.value = false
  }
}

// 显示配置信息
function showConfig() {
  showConfigInfo.value = !showConfigInfo.value
}
</script> 