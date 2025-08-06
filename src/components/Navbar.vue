<template>
  <nav
    class="flex items-center justify-between px-4 py-3 bg-background border-b border-border shadow-sm"
  >
    <!-- Logo or Title -->
    <div class="text-lg font-bold text-primary">m-dapp</div>

    <!-- PC端导航 -->
    <div class="hidden md:flex gap-6">
      <router-link
        v-for="item in navs"
        :key="item.to"
        :to="item.to"
        class="text-base font-medium text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded-md"
        active-class="font-bold text-primary"
      >
        {{ item.label }}
      </router-link>
    </div>

    <!-- 移动端抽屉菜单 -->
    <div class="md:hidden">
      <Sheet>
        <SheetTrigger>
          <Button variant="ghost" size="icon" aria-label="菜单">
            <svg xmlns="http://www.w3.org/2000/svg" class="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" class="p-0 w-64">
          <SheetHeader class="border-b">
            <SheetTitle>导航菜单</SheetTitle>
          </SheetHeader>
          <div class="flex flex-col gap-2 p-4">
            <router-link
              v-for="item in navs"
              :key="item.to"
              :to="item.to"
              class="block text-base font-medium text-muted-foreground hover:text-primary transition-colors px-2 py-2 rounded-md"
              active-class="font-bold text-primary"
            >
              {{ item.label }}
            </router-link>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  </nav>
</template>

<script setup>
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'

const navs = [
  { to: '/', label: '首页' },
  { to: '/orders', label: '订单' },
  { to: '/liquidity', label: '流动性' },
  { to: '/staking', label: '质押' },
  { to: '/about', label: '关于我们' },
]
</script>

<style scoped>
/* 兼容旧样式可删除 */
.navbar {
  display: flex;
  gap: 24px;
  padding: 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}
.router-link-active {
  font-weight: bold;
  color: #42b983;
}
</style> 