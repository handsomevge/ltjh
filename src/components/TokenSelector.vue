<template>
  <Drawer v-model:open="open">
    <DrawerTrigger as-child>
      <slot />
    </DrawerTrigger>
    <DrawerContent class="h-[80vh]">
      <!-- 搜索框 -->
      <div class="py-4 px-4">
        <div class="relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <Input 
            v-model="searchQuery" 
            placeholder="输入币种名称或代码" 
            class="pl-10 h-12 rounded-xl border border-border"
          />
        </div>
      </div>
      
      <!-- 币种类型筛选 -->
      <div class="pb-4 px-4">
        <div class="text-sm font-medium text-muted-foreground mb-2">按网络筛选</div>
        <div class="flex gap-2 overflow-x-auto pb-2">
          <Button 
            v-for="currencyType in currencyTypes" 
            :key="currencyType.id"
            :variant="selectedCurrencyType === currencyType.id ? 'default' : 'outline'"
            size="sm"
            class="rounded-full px-3 py-1.5 whitespace-nowrap text-xs"
            @click="selectCurrencyType(currencyType.id)"
          >
            <img  :src="currencyType.icon" class="size-4 rounded-full" />
            <span class="hidden sm:inline">{{ currencyType.name }}</span>
            <span v-if="currencyType.id !== 'all' && currencyType.id !== 'enabled' && currencyType.id !== 'disabled' && networkStats[currencyType.id]" class="ml-1 opacity-75 flex items-center gap-1">
              <span>{{ networkStats[currencyType.id].enabled }}</span>
              <span class="text-muted-foreground">/</span>
              <span>{{ networkStats[currencyType.id].total }}</span>
            </span>
          </Button>
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="flex-1 flex items-center justify-center px-4">
        <div class="text-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <div class="text-sm text-muted-foreground">
            正在加载币种数据...
            {{ retryCount > 0 ? `(重试 ${retryCount}/${maxRetries})` : '' }}
          </div>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="flex-1 flex items-center justify-center px-4">
        <div class="text-center">
          <div class="text-red-500 mb-2">{{ error }}</div>
          <div class="text-xs text-muted-foreground mb-3">
            {{ retryCount > 0 ? `已重试 ${retryCount} 次` : '' }}
          </div>
          <div class="space-y-2">
            <Button @click="loadCurrencies" variant="outline" size="sm" class="w-full">
              重试
            </Button>
            <Button @click="resetAndRetry" variant="ghost" size="sm" class="w-full">
              重置并重试
            </Button>
          </div>
        </div>
      </div>
      
      <!-- 币种列表 -->
      <div v-else class="flex-1 overflow-y-auto px-4">
        <div class="space-y-2">
          <div 
            v-for="currency in filteredCurrencies" 
            :key="currency.code"
            :class="[
              'flex items-center justify-between py-3 rounded-lg',
              isCurrencyEnabled(currency) 
                ? 'hover:bg-muted cursor-pointer' 
                : 'opacity-50 cursor-not-allowed'
            ]"
            @click="isCurrencyEnabled(currency) ? selectCurrency(currency) : null"
          >
            <div class="flex items-center gap-3">
              <div class="size-10 rounded-full bg-primary/10 flex items-center justify-center relative">
                <img v-if="currency.logo" :src="currency.logo" class="size-8 rounded-full" />
                <span v-else class="text-sm font-medium">{{ currency.code }}</span>
                <!-- 不可用时的遮罩 -->
                <div 
                  v-if="!isCurrencyEnabled(currency)"
                  class="absolute inset-0 bg-black/20 rounded-full flex items-center justify-center"
                >
                  <svg class="size-4 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              </div>
              <div>
                <div class="font-medium">{{ currency.name }}</div>
                <div class="text-xs text-muted-foreground">
                  代码: {{ currency.code }}
                </div>
              </div>
            </div>
            <div class="text-right">
              <div class="font-medium">{{ currency.network }}</div>
              <div class="flex items-center justify-end gap-1 mt-1">
                <div 
                  :class="[
                    'size-2 rounded-full',
                    isCurrencyEnabled(currency) ? 'bg-green-500' : 'bg-red-500'
                  ]"
                  :title="isCurrencyEnabled(currency) ? '可用' : '不可用'"
                ></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="filteredCurrencies.length === 0" class="text-center py-8">
          <div class="text-muted-foreground">
            {{ currencies.length === 0 ? '正在加载币种数据...' : '未找到匹配的币种' }}
          </div>
          <div v-if="currencies.length === 0" class="text-xs text-muted-foreground mt-2">
            请检查网络连接和 API 配置
          </div>
        </div>
        
        <!-- 状态说明 -->
        <div v-if="filteredCurrencies.length > 0" class="text-center py-4 border-t">
          <div class="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <div class="flex items-center gap-1">
              <div class="size-2 rounded-full bg-green-500"></div>
              <span>可用</span>
            </div>
            <div class="flex items-center gap-1">
              <div class="size-2 rounded-full bg-red-500"></div>
              <span>不可用</span>
            </div>
          </div>
        </div>
      </div>
    </DrawerContent>
  </Drawer>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerClose } from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { fixedFloatAPI } from '@/lib/fixedfloat'

const props = defineProps({
  modelValue: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue'])

const open = ref(false)
const searchQuery = ref('')
const selectedCurrencyType = ref('all')
const loading = ref(false)
const error = ref('')
const currencies = ref([])
const retryCount = ref(0)
const maxRetries = 3
const networkStats = ref({})

const currencyTypes = [
  { id: 'all', name: '全部币种', icon: '🌐' },
  { id: 'BTC', name: 'Bitcoin', icon: 'https://ff.io/assets/images/coins/svg/btc.svg' },
  { id: 'ETH', name: 'Ethereum', icon: 'https://ff.io/assets/images/coins/svg/eth_dark.svg' },
  { id: 'BSC', name: 'BNB Smart Chain', icon: 'https://ff.io/assets/images/coins/svg/bsc.svg' },
  { id: 'SOL', name: 'Solana', icon: 'https://ff.io/assets/images/coins/svg/sol.svg' },
  { id: 'MATIC', name: 'Polygon', icon: 'https://ff.io/assets/images/coins/svg/matic.svg' },
  { id: 'ARBITRUM', name: 'Arbitrum', icon: 'https://ff.io/assets/images/coins/svg/arbitrum.svg' },
  { id: 'BASE', name: 'Base', icon: 'https://ff.io/assets/images/coins/svg/base.svg' },
  { id: 'OP', name: 'Optimism', icon: 'https://ff.io/assets/images/coins/svg/op.svg' },
  { id: 'AVAXC', name: 'Avalanche', icon: 'https://ff.io/assets/images/coins/svg/avax.svg' },
  { id: 'TRX', name: 'Tron', icon: 'https://ff.io/assets/images/coins/svg/trx.svg' },
  { id: 'ADA', name: 'Cardano', icon: 'https://ff.io/assets/images/coins/svg/ada_dark.svg' },
  { id: 'DOT', name: 'Polkadot', icon: 'https://ff.io/assets/images/coins/svg/dot.svg' },
  { id: 'LTC', name: 'Litecoin', icon: 'https://ff.io/assets/images/coins/svg/ltc.svg' },
  { id: 'XRP', name: 'Ripple', icon: 'https://ff.io/assets/images/coins/svg/xrp.svg' },
  { id: 'DOGE', name: 'Dogecoin', icon: 'https://ff.io/assets/images/coins/svg/doge.svg' },
  { id: 'XMR', name: 'Monero', icon: 'https://ff.io/assets/images/coins/svg/xmr.svg' },
  { id: 'DASH', name: 'Dash', icon: 'https://ff.io/assets/images/coins/svg/dash.svg' },
  { id: 'ZEC', name: 'Zcash', icon: 'https://ff.io/assets/images/coins/svg/zec.svg' },
  { id: 'ATOM', name: 'Cosmos', icon: 'https://ff.io/assets/images/coins/svg/atom.svg' },
  { id: 'XTZ', name: 'Tezos', icon: 'https://ff.io/assets/images/coins/svg/xtz.svg' },
  { id: 'VET', name: 'VeChain', icon: 'https://ff.io/assets/images/coins/svg/vet.svg' },
  { id: 'XLM', name: 'Stellar', icon: 'https://ff.io/assets/images/coins/svg/xlm.svg' },
  { id: 'EOS', name: 'EOS', icon: 'https://ff.io/assets/images/coins/svg/eos.svg' },
  { id: 'ETC', name: 'Ethereum Classic', icon: 'https://ff.io/assets/images/coins/svg/etc.svg' },
  { id: 'BCH', name: 'Bitcoin Cash', icon: 'https://ff.io/assets/images/coins/svg/bch.svg' },
  { id: 'LN', name: 'Lightning Network', icon: 'https://ff.io/assets/images/coins/svg/ln.svg' },
  { id: 'TON', name: 'Toncoin', icon: 'https://ff.io/assets/images/coins/svg/ton.svg' },
  { id: 'SUI', name: 'Sui', icon: 'https://ff.io/assets/images/coins/svg/sui.svg' },
  { id: 'APT', name: 'Aptos', icon: 'https://ff.io/assets/images/coins/svg/apt.svg' },
    { id: 'KCC', name: 'KuCoin Token', icon: 'https://ff.io/assets/images/coins/svg/kcc.svg' },
  { id: 'OPBNB', name: 'opBNB', icon: 'https://ff.io/assets/images/coins/svg/opbnb.svg' },
  { id: 'ZKSYNC', name: 'ZkSync', icon: 'https://ff.io/assets/images/coins/svg/zksync.svg' },
]

// 筛选币种
const filteredCurrencies = computed(() => {
  let filtered = currencies.value
  
  // 按币种类型筛选
  if (selectedCurrencyType.value === 'enabled') {
    filtered = filtered.filter(currency => isCurrencyEnabled(currency))
  } else if (selectedCurrencyType.value === 'disabled') {
    filtered = filtered.filter(currency => !isCurrencyEnabled(currency))
  } else if (selectedCurrencyType.value !== 'all') {
    // 按网络类型筛选
    filtered = filtered.filter(currency => currency.network === selectedCurrencyType.value)
  }
  
  // 按搜索词筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(currency => 
      currency.code.toLowerCase().includes(query) ||
      currency.name.toLowerCase().includes(query) ||
      currency.network.toLowerCase().includes(query)
    )
  }
  
  return filtered
})

// 获取币种类型名称
function getCurrencyTypeName(currencyTypeId) {
  const currencyType = currencyTypes.find(c => c.id === currencyTypeId)
  return currencyType ? `${currencyType.name}` : '🌐 全部币种'
}

// 检查币种是否可用
function isCurrencyEnabled(currency) {
  return currency.recv === 1 && currency.send === 1
}

// 选择币种类型
function selectCurrencyType(currencyTypeId) {
  selectedCurrencyType.value = currencyTypeId
}

// 加载币种数据
async function loadCurrencies() {
  loading.value = true
  error.value = ''
  
  try {
    console.log('开始加载币种数据...')
    
    // 检查 API 配置
    fixedFloatAPI.checkApiConfig()
    
    // 获取币种列表
    const currenciesData = await fixedFloatAPI.getCurrencies()
    
    console.log('币种数据加载成功:', {
      count: Array.isArray(currenciesData) ? currenciesData.length : '未知',
      sample: Array.isArray(currenciesData) && currenciesData.length > 0 ? currenciesData[0] : null
    })
    
    currencies.value = currenciesData || []
    retryCount.value = 0 // 重置重试计数
    
    // 计算网络统计信息
    calculateNetworkStats()
    
  } catch (err) {
    console.error('加载币种数据失败:', err)
    
    // 重试机制
    if (retryCount.value < maxRetries && (err.message.includes('Failed to fetch') || err.message.includes('CORS'))) {
      retryCount.value++
      console.log(`重试第 ${retryCount.value} 次...`)
      
      // 延迟重试
      setTimeout(() => {
        loadCurrencies()
      }, 1000 * retryCount.value)
      
      return
    }
    
    // 根据错误类型显示不同的错误信息
    if (err.message.includes('API 密钥未配置')) {
      error.value = 'API 密钥未配置，请检查环境变量设置'
    } else if (err.message.includes('CORS') || err.message.includes('Failed to fetch')) {
      error.value = 'CORS 错误：使用模拟数据。在生产环境中需要配置代理服务器。'
    } else if (err.message.includes('HTTP 401')) {
      error.value = 'API 密钥无效，请检查密钥是否正确'
    } else if (err.message.includes('HTTP 403')) {
      error.value = 'API 访问被拒绝，请检查密钥权限'
    } else {
      error.value = `加载币种数据失败: ${err.message}`
    }
  } finally {
    loading.value = false
  }
}

// 选择币种
function selectCurrency(currency) {
  // 只有可用的币种才能被选择
  if (isCurrencyEnabled(currency)) {
    emit('update:modelValue', currency.code)
    open.value = false
  }
}

// 计算网络统计信息
function calculateNetworkStats() {
  const stats = {}
  currencies.value.forEach(currency => {
    if (!stats[currency.network]) {
      stats[currency.network] = { total: 0, enabled: 0, disabled: 0 }
    }
    stats[currency.network].total++
    if (isCurrencyEnabled(currency)) {
      stats[currency.network].enabled++
    } else {
      stats[currency.network].disabled++
    }
  })
  networkStats.value = stats
  console.log('网络统计信息:', stats)
}

// 重置并重试
function resetAndRetry() {
  retryCount.value = 0
  error.value = ''
  currencies.value = []
  networkStats.value = {}
  loadCurrencies()
}

// 监听抽屉打开状态
watch(open, (newOpen) => {
  if (newOpen && currencies.value.length === 0) {
    loadCurrencies()
  }
})

// 组件挂载时加载数据
onMounted(() => {
  loadCurrencies()
})
</script> 