import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Orders from '@/views/Orders.vue'
import Liquidity from '@/views/Liquidity.vue'
import Staking from '@/views/Staking.vue'
import About from '@/views/About.vue'
import TestTokenSelector from '@/views/TestTokenSelector.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/orders', name: 'Orders', component: Orders },
  { path: '/liquidity', name: 'Liquidity', component: Liquidity },
  { path: '/staking', name: 'Staking', component: Staking },
  { path: '/about', name: 'About', component: About },
  { path: '/test-token-selector', name: 'TestTokenSelector', component: TestTokenSelector },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router 