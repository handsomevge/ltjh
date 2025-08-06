<template>
  <div class="min-h-screen bg-background p-6">
    <div class="max-w-2xl mx-auto">
      <h1 class="text-3xl font-bold mb-8">FixedFloat 币种选择器测试</h1>
      
      <!-- 测试区域 -->
      <div class="space-y-6">
        <!-- 币种选择器 -->
        <div class="p-6 border rounded-lg">
          <h2 class="text-xl font-semibold mb-4">币种选择器</h2>
          <TokenSelector v-model="selectedCurrency">
            <Button variant="outline" class="w-full justify-between h-12">
              <span>{{ selectedCurrency || '请选择币种对' }}</span>
              <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </Button>
          </TokenSelector>
        </div>
        
        <!-- 选中结果 -->
        <div v-if="selectedCurrency" class="p-6 border rounded-lg bg-muted/50">
          <h3 class="text-lg font-semibold mb-2">选中的币种</h3>
          <div class="space-y-2">
            <p><strong>币种代码:</strong> {{ selectedCurrency }}</p>
          </div>
        </div>
        
        <!-- 功能说明 -->
        <div class="p-6 border rounded-lg bg-blue-50">
          <h3 class="text-lg font-semibold mb-4 text-blue-900">功能说明</h3>
          <ul class="space-y-2 text-blue-800">
            <li>• 支持全部币种、可用币种、不可用币种筛选</li>
            <li>• 实时从 FixedFloat API 获取币种列表</li>
            <li>• 支持币种代码、名称、网络搜索</li>
            <li>• 显示币种名称、代码、网络和状态</li>
            <li>• 内置加载状态和错误处理</li>
          </ul>
        </div>
        
        <!-- API 调试器 -->
        <ApiDebugger />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TokenSelector from '@/components/TokenSelector.vue'
import ApiDebugger from '@/components/ApiDebugger.vue'
import { Button } from '@/components/ui/button'

const selectedCurrency = ref('')

// 币种选择器现在直接返回币种代码，不需要解析
</script> 