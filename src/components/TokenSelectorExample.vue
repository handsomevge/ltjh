<template>
  <div class="p-6 max-w-md mx-auto">
    <h2 class="text-2xl font-bold mb-6">币种选择器示例</h2>
    
    <!-- 币种选择器 -->
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-2">选择币种</label>
        <TokenSelector v-model="selectedCurrency">
          <Button variant="outline" class="w-full justify-between">
            <span>{{ selectedCurrency || '请选择币种' }}</span>
            <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </Button>
        </TokenSelector>
      </div>
      
      <!-- 显示选中的币种信息 -->
      <div v-if="selectedCurrency" class="p-4 bg-muted rounded-lg">
        <h3 class="font-medium mb-2">选中的币种</h3>
        <p class="text-sm text-muted-foreground">{{ selectedCurrency }}</p>
      </div>
      
      <!-- 使用说明 -->
      <div class="p-4 bg-blue-50 rounded-lg">
        <h3 class="font-medium mb-2 text-blue-900">使用说明</h3>
        <ul class="text-sm text-blue-800 space-y-1">
          <li>• 点击币种选择器打开抽屉</li>
          <li>• 可以筛选全部币种、可用币种、不可用币种</li>
          <li>• 支持搜索币种代码、名称、网络</li>
          <li>• 显示币种名称、代码、网络和状态</li>
        </ul>
      </div>
      
      <!-- 配置说明 -->
      <div class="p-4 bg-yellow-50 rounded-lg">
        <h3 class="font-medium mb-2 text-yellow-900">配置说明</h3>
        <p class="text-sm text-yellow-800 mb-2">
          请确保已配置 FixedFloat API 密钥：
        </p>
        <ol class="text-sm text-yellow-800 space-y-1">
          <li>1. 复制 env.example 为 .env</li>
          <li>2. 在 .env 中填入您的 API 密钥</li>
          <li>3. 重启开发服务器</li>
        </ol>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TokenSelector from './TokenSelector.vue'
import { Button } from '@/components/ui/button'

const selectedCurrency = ref('')
</script> 