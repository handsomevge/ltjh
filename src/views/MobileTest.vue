<template>
  <div class="min-h-screen bg-background p-4">
    <div class="max-w-md mx-auto">
      <h1 class="text-2xl font-bold mb-6">移动端样式测试</h1>
      
      <!-- 基础样式测试 -->
      <div class="space-y-4">
        <div class="p-4 border rounded-lg">
          <h2 class="text-lg font-semibold mb-2">基础样式</h2>
          <div class="space-y-2">
            <div class="bg-primary text-primary-foreground p-2 rounded">Primary 按钮</div>
            <div class="bg-secondary text-secondary-foreground p-2 rounded">Secondary 按钮</div>
            <div class="bg-muted text-muted-foreground p-2 rounded">Muted 文本</div>
            <div class="bg-destructive text-destructive-foreground p-2 rounded">Destructive 警告</div>
          </div>
        </div>
        
        <!-- 按钮测试 -->
        <div class="p-4 border rounded-lg">
          <h2 class="text-lg font-semibold mb-2">按钮测试</h2>
          <div class="space-y-2">
            <Button class="w-full">默认按钮</Button>
            <Button variant="outline" class="w-full">轮廓按钮</Button>
            <Button variant="secondary" class="w-full">次要按钮</Button>
            <Button variant="destructive" class="w-full">危险按钮</Button>
          </div>
        </div>
        
        <!-- 输入框测试 -->
        <div class="p-4 border rounded-lg">
          <h2 class="text-lg font-semibold mb-2">输入框测试</h2>
          <div class="space-y-2">
            <Input placeholder="请输入内容" class="w-full" />
            <Input placeholder="禁用状态" disabled class="w-full" />
          </div>
        </div>
        
        <!-- 币种选择器测试 -->
        <div class="p-4 border rounded-lg">
          <h2 class="text-lg font-semibold mb-2">币种选择器测试</h2>
          <TokenSelector v-model="selectedCurrency">
            <Button variant="outline" class="w-full justify-between">
              <span>{{ selectedCurrency || '选择币种' }}</span>
              <svg class="size-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </Button>
          </TokenSelector>
        </div>
        
        <!-- 响应式测试 -->
        <div class="p-4 border rounded-lg">
          <h2 class="text-lg font-semibold mb-2">响应式测试</h2>
          <div class="grid grid-cols-2 gap-2">
            <div class="bg-blue-100 p-2 rounded text-center">Col 1</div>
            <div class="bg-green-100 p-2 rounded text-center">Col 2</div>
            <div class="bg-yellow-100 p-2 rounded text-center">Col 3</div>
            <div class="bg-red-100 p-2 rounded text-center">Col 4</div>
          </div>
        </div>
        
        <!-- 触摸测试 -->
        <div class="p-4 border rounded-lg">
          <h2 class="text-lg font-semibold mb-2">触摸测试</h2>
          <div class="space-y-2">
            <div class="bg-gray-100 p-4 rounded active:bg-gray-200 touch-manipulation">
              点击测试区域
            </div>
            <div class="bg-gray-100 p-4 rounded active:bg-gray-200 touch-manipulation">
              长按测试区域
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TokenSelector from '@/components/TokenSelector.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const selectedCurrency = ref('')
</script> 