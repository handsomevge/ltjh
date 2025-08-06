<template>
  <div class="w-full max-w-md mx-auto bg-background rounded-2xl shadow-lg p-6 flex flex-col gap-5 border border-border">
    <!-- 发送区块 -->
    <div class="relative">
      <div class="text-xs text-muted-foreground mb-1">
        {{ exchangeDirection === 'from' ? '发送金额' : '接收金额' }}
      </div>
      <Input 
        v-model.number="amount" 
        type="number" 
        :min="dynamicMinAmount" 
        :max="dynamicMaxAmount"
        :step="amountStep" 
        class="h-12 w-full text-lg font-semibold rounded-xl border border-border pr-24" 
        :class="{ 'border-red-500': amountError }"
      />
      <div class="absolute right-2 top-1/2 -translate-y-1/2">
        <TokenSelector v-model="from" @update:modelValue="onFromChange">
          <Button variant="outline" class="h-8 rounded-lg border border-border px-2 bg-background">
            <span class="flex items-center gap-1">
              <img :src="coinIcon(from)" class="size-4" @error="handleImageError" />
              <span class="font-medium text-sm">{{ from }}</span>
            </span>
          </Button>
        </TokenSelector>
      </div>
    </div>
    
    <!-- 金额错误提示 -->
    <div v-if="amountError" class="text-red-500 text-xs px-2">
      {{ amountError }}
    </div>
    
    <!-- 箭头按钮 -->
    <div class="flex justify-center">
      <Button 
        variant="ghost" 
        size="icon" 
        class="bg-white border border-border shadow rounded-full" 
        @click="swapDirection"
        :disabled="!canSwapDirection"
      >
        <svg class="size-6 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 7l4-4 4 4M16 17l-4 4-4-4" />
        </svg>
      </Button>
    </div>
    
    <!-- 获得区块 -->
    <div class="relative">
      <div class="text-xs text-muted-foreground mb-1">
        {{ exchangeDirection === 'from' ? '接收金额' : '发送金额' }}
      </div>
      <Input 
        :model-value="receiveAmount" 
        readonly 
        class="h-12 w-full text-lg font-semibold rounded-xl border border-border pr-24" 
      />
      <div class="absolute right-2 top-1/2 -translate-y-1/2">
        <TokenSelector v-model="to" @update:modelValue="onToChange">
          <Button variant="outline" class="h-8 rounded-lg border border-border px-2 bg-background">
            <span class="flex items-center gap-1">
              <img :src="coinIcon(to)" class="size-4" @error="handleImageError" />
              <span class="font-medium text-sm">{{ to }}</span>
            </span>
          </Button>
        </TokenSelector>
      </div>
    </div>
    
    <!-- 汇率信息 -->
    <div class="bg-muted rounded-lg px-4 py-2 text-xs text-muted-foreground flex flex-col gap-1">
      <div class="flex items-center justify-between">
        <span>
          最小: {{ dynamicMinAmount }} {{ from }}, 最大: {{ dynamicMaxAmount }} {{ from }}
          <span v-if="apiMinAmount !== null || apiMaxAmount !== null" class="text-blue-500 text-xs">
            (API)
          </span>
        </span>
        <div class="flex items-center gap-2">
          <!-- 兑换方向切换 -->
          <Button 
            v-if="currencies && currencies.length > 0 && fromCurrency && toCurrency" 
            variant="ghost" 
            size="sm" 
            class="h-6 px-2 text-xs"
            @click="toggleExchangeDirection"
          >
            {{ exchangeDirection === 'from' ? '发送' : '接收' }}固定金额
          </Button>
          <!-- 刷新汇率 -->
          <Button 
            v-if="currencies && currencies.length > 0 && fromCurrency && toCurrency && !rateLoading" 
            variant="ghost" 
            size="sm" 
            class="h-6 px-2 text-xs"
            @click="fetchRate"
          >
            <svg class="size-3 mr-1" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            刷新汇率
          </Button>
        </div>
      </div>
      <div v-if="rateLoading" class="flex items-center gap-2">
        <div class="animate-spin rounded-full h-3 w-3 border-b border-primary"></div>
        正在获取汇率...
      </div>
      <div v-else-if="rateError" class="text-red-500">
        汇率获取失败: {{ rateError }}
      </div>
      <div v-else-if="!currencies || currencies.length === 0" class="text-red-500">
        无法获取币种数据，请检查网络连接
      </div>
      <div v-else-if="fromCurrency && toCurrency">
        预计汇率：1 {{ from }} ~ {{ rateText }}
        <div class="text-xs opacity-75">
          网络: {{ fromCurrency.network }} → {{ toCurrency.network }}
          <span v-if="fromCurrency.network !== toCurrency.network" class="text-orange-500">(跨链兑换)</span>
        </div>
        <div v-if="rateDetails" class="text-xs opacity-75 mt-1">
          <span v-if="rateDetails.min && rateDetails.max">
            兑换范围: {{ rateDetails.min }} - {{ rateDetails.max }} {{ from }}
            <span v-if="apiMinAmount !== null || apiMaxAmount !== null" class="text-blue-500">
              (API 限制)
            </span>
          </span>
          <span v-if="rateDetails.reserve" class="ml-2">
            储备: {{ rateDetails.reserve }}
          </span>
          <span v-if="rateDetails.rateFloat" class="ml-2 text-blue-500">
            (浮动汇率)
          </span>
          <span v-else-if="rateDetails.rate" class="ml-2 text-green-500">
            (汇率)
          </span>
          <div v-if="rateLastUpdated" class="text-xs opacity-50 mt-1">
            更新时间: {{ rateLastUpdated.toLocaleTimeString() }}
            <span v-if="rateExpired" class="text-orange-500 ml-1">(已过期，请刷新)</span>
            <span v-if="rateSource" class="ml-1 text-blue-500">
              ({{ rateSource === 'api' ? 'API' : '数据' }})
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 地址输入 -->
    <div>
      <div class="flex items-center justify-between mb-1">
        <span class="text-sm text-muted-foreground">收件人地址</span>
        <span class="text-xs text-primary cursor-pointer">还没有钱包吗</span>
      </div>
      <div class="relative">
        <Input 
          v-model="address" 
          :placeholder="getAddressPlaceholder()" 
          class="pr-10 h-11 rounded-xl border border-border"
          :class="{ 'border-red-500': addressError }"
        />
        <Button variant="ghost" size="icon" class="absolute right-1 top-1/2 -translate-y-1/2">
          <svg class="size-5 text-primary" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 7v4a1 1 0 001 1h3m10 0h3a1 1 0 001-1V7m-1-4H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z" />
          </svg>
        </Button>
      </div>
      <div v-if="addressError" class="text-red-500 text-xs mt-1">
        {{ addressError }}
      </div>
    </div>
    
    <!-- 确认按钮 -->
    <Button 
      class="w-full h-12 text-lg font-bold mt-2 bg-green-500 hover:bg-green-600 text-white rounded-xl" 
      :disabled="!canSubmit" 
      @click="onSwap"
    >
      <div v-if="loading" class="flex items-center gap-2">
        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
        处理中...
      </div>
      <span v-else>确认兑换</span>
    </Button>
    
    <!-- 结果提示 -->
    <div v-if="result" class="text-green-600 text-center font-medium">{{ result }}</div>
    
    <!-- 错误提示 -->
    <div v-if="swapError" class="text-red-500 text-center font-medium">{{ swapError }}</div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import TokenSelector from './TokenSelector.vue'
import { fixedFloatAPI } from '@/lib/fixedfloat'

// 响应式数据
const amount = ref(0.01)
const from = ref('BTC')
const to = ref('ETH')
const address = ref('')
const loading = ref(false)
const result = ref('')
const swapError = ref('')

// 防抖相关
let rateDebounceTimer = null

// 币种相关数据
const currencies = ref([])
const fromCurrency = ref(null)
const toCurrency = ref(null)

// 汇率相关数据
const rate = ref(0)
const rateLoading = ref(false)
const rateError = ref('')
const rateDetails = ref(null)
const rateLastUpdated = ref(null)
const rateExpired = ref(false)
const rateSource = ref('') // 'api'

// 兑换方向 (from: 发送固定金额, to: 接收固定金额)
const exchangeDirection = ref('from')

// 动态金额限制（从 API 获取）
const apiMinAmount = ref(null)
const apiMaxAmount = ref(null)

// 验证相关数据
const amountError = ref('')
const addressError = ref('')

// 常量
const minAmount = 0.001
const maxAmount = 10
const amountStep = 0.0001

// 动态金额限制
const dynamicMinAmount = computed(() => {
  if (!currencies.value || currencies.value.length === 0) {
    return minAmount
  } else if (apiMinAmount.value !== null) {
    // 优先使用 API 返回的最小金额
    return Math.max(minAmount, apiMinAmount.value)
  } else if (fromCurrency.value && fromCurrency.value.min) {
    return Math.max(minAmount, fromCurrency.value.min)
  }
  return minAmount
})

const dynamicMaxAmount = computed(() => {
  if (!currencies.value || currencies.value.length === 0) {
    return maxAmount
  } else if (apiMaxAmount.value !== null) {
    // 优先使用 API 返回的最大金额
    return Math.min(maxAmount, apiMaxAmount.value)
  } else if (fromCurrency.value && fromCurrency.value.max) {
    return Math.min(maxAmount, fromCurrency.value.max)
  }
  return maxAmount
})

// 计算属性
const rateText = computed(() => {
  if (rate.value === 0) return '0'
  return rate.value.toFixed(8).replace(/\.0+$/, '')
})

const receiveAmount = computed(() => {
  if (from.value === to.value || rate.value === 0) return 0
  return (amount.value * rate.value).toFixed(8).replace(/\.0+$/, '')
})

const canSwapDirection = computed(() => {
  return from.value !== to.value && fromCurrency.value && toCurrency.value && currencies.value && currencies.value.length > 0
})

const canSubmit = computed(() => {
  return !amountError.value && 
         !addressError.value && 
         amount.value >= dynamicMinAmount.value && 
         amount.value <= dynamicMaxAmount.value && 
         address.value.trim() && 
         from.value !== to.value && 
         !loading.value &&
         fromCurrency.value &&
         toCurrency.value &&
         rate.value > 0 &&
         currencies.value &&
         currencies.value.length > 0
})

// 监听器
watch([from, to], async () => {
  // 重置 API 金额限制，因为币种改变了
  apiMinAmount.value = null
  apiMaxAmount.value = null
  
  await updateCurrencies()
  await fetchRate()
}, { immediate: false })

// 检查汇率是否过期 (每30秒检查一次)
let rateExpiryTimer = setInterval(() => {
  if (rateLastUpdated.value) {
    const now = new Date()
    const diff = now - rateLastUpdated.value
    rateExpired.value = diff > 5 * 60 * 1000 // 5分钟过期
  }
}, 30000)

watch(amount, () => {
  validateAmount()
  // 当金额改变时，防抖重新获取汇率
  if (from.value !== to.value && fromCurrency.value && toCurrency.value) {
    clearTimeout(rateDebounceTimer)
    rateDebounceTimer = setTimeout(() => {
      fetchRate()
    }, 500) // 500ms 防抖
  }
})

watch(address, validateAddress)

// 方法
function handleImageError(event) {
  // 图片加载失败时隐藏图片，显示默认样式
  event.target.style.display = 'none'
}

function coinIcon(symbol) {
  const currency = currencies.value?.find(c => c.code === symbol)
  if (currency?.logo) {
    return currency.logo
  } else if (currencies.value && currencies.value.length > 0) {
    // 如果有币种数据但没有找到对应图标，使用默认图标
    return `https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons/svg/color/${symbol.toLowerCase()}.svg`
  } else {
    // 如果没有币种数据，返回空字符串
    return ''
  }
}

async function updateCurrencies() {
  try {
    // 从 TokenSelector 获取币种数据
    const currenciesData = await fixedFloatAPI.getCurrencies()
    currencies.value = currenciesData || []
    
    // 更新当前选中的币种信息
    fromCurrency.value = currencies.value.find(c => c.code === from.value)
    toCurrency.value = currencies.value.find(c => c.code === to.value)
    
    // 验证币种选择
    validateCurrencySelection()
    
    // 如果当前选中的币种不可用，自动切换到可用币种
    if (fromCurrency.value && !isCurrencyEnabled(fromCurrency.value)) {
      const availableCurrencies = currencies.value.filter(c => isCurrencyEnabled(c))
      if (availableCurrencies.length > 0) {
        from.value = availableCurrencies[0].code
        fromCurrency.value = availableCurrencies[0]
      }
    }
    
    if (toCurrency.value && !isCurrencyEnabled(toCurrency.value)) {
      const availableCurrencies = currencies.value.filter(c => 
        c.code !== from.value && isCurrencyEnabled(c)
      )
      if (availableCurrencies.length > 0) {
        to.value = availableCurrencies[0].code
        toCurrency.value = availableCurrencies[0]
      }
    }
    
  } catch (error) {
    console.error('更新币种数据失败:', error)
    // 如果获取币种数据失败，清空币种列表
    currencies.value = []
    fromCurrency.value = null
    toCurrency.value = null
  }
}

function validateCurrencySelection() {
  // 检查发送币种是否可用
  if (fromCurrency.value && !isCurrencyEnabled(fromCurrency.value)) {
    amountError.value = `${from.value} 当前不可用`
    return false
  }
  
  // 检查接收币种是否可用
  if (toCurrency.value && !isCurrencyEnabled(toCurrency.value)) {
    amountError.value = `${to.value} 当前不可用`
    return false
  }
  
  return true
}

function isCurrencyEnabled(currency) {
  return currency && currency.recv === 1 && currency.send === 1
}

async function fetchRate() {
  if (from.value === to.value || !fromCurrency.value || !toCurrency.value) {
    rate.value = 0
    return
  }
  
  rateLoading.value = true
  rateError.value = ''
  
  try {
    // 只使用 FixedFloat API 获取汇率
    const rateData = await fixedFloatAPI.getRates(from.value, to.value, amount.value, 'fixed', exchangeDirection.value)
    
    if (rateData && rateData.rate) {
      rate.value = rateData.rate
      rateDetails.value = rateData
      rateLastUpdated.value = new Date()
      rateSource.value = 'api'
      console.log('API 汇率获取成功:', rateData)
      
      // 根据 API 返回的数据更新动态金额限制
      if (rateData.min && rateData.max) {
        apiMinAmount.value = rateData.min
        apiMaxAmount.value = rateData.max
        console.log('更新金额限制:', { min: rateData.min, max: rateData.max })
      }
    } else {
      // 如果 API 获取失败，显示错误
      console.log('API 汇率获取失败，无法获取汇率数据')
      rate.value = 0
      rateDetails.value = null
      rateSource.value = ''
      rateError.value = '无法获取汇率数据，请稍后重试'
    }
    
  } catch (error) {
    console.error('获取汇率失败:', error)
    rateError.value = error.message
    rate.value = 0
    rateDetails.value = null
    rateSource.value = ''
  } finally {
    rateLoading.value = false
  }
}

function validateAmount() {
  amountError.value = ''
  
  if (!currencies.value || currencies.value.length === 0) {
    amountError.value = '无法获取币种数据'
  } else if (amount.value < dynamicMinAmount.value) {
    const limitSource = apiMinAmount.value !== null ? 'API' : '默认'
    amountError.value = `最小金额为 ${dynamicMinAmount.value} ${from.value} (${limitSource}限制)`
  } else if (amount.value > dynamicMaxAmount.value) {
    const limitSource = apiMaxAmount.value !== null ? 'API' : '默认'
    amountError.value = `最大金额为 ${dynamicMaxAmount.value} ${from.value} (${limitSource}限制)`
  } else if (!fromCurrency.value || !isCurrencyEnabled(fromCurrency.value)) {
    amountError.value = `${from.value} 当前不可用`
  }
}

function validateAddress() {
  addressError.value = ''
  
  if (!currencies.value || currencies.value.length === 0) {
    addressError.value = '无法获取币种数据'
  } else if (!address.value.trim()) {
    addressError.value = '请输入收件人地址'
  } else if (toCurrency.value) {
    // 这里可以添加地址格式验证逻辑
    const addressRegex = getAddressRegex(toCurrency.value.network)
    if (addressRegex && !addressRegex.test(address.value.trim())) {
      addressError.value = `请输入有效的 ${to.value} 地址`
    }
  }
}

function getAddressRegex(network) {
  const regexMap = {
    'BTC': /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/,
    'ETH': /^0x[a-fA-F0-9]{40}$/,
    'BSC': /^0x[a-fA-F0-9]{40}$/,
    'SOL': /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
    'MATIC': /^0x[a-fA-F0-9]{40}$/,
    'ARBITRUM': /^0x[a-fA-F0-9]{40}$/,
    'BASE': /^0x[a-fA-F0-9]{40}$/,
    'OP': /^0x[a-fA-F0-9]{40}$/,
    'AVAXC': /^X-[a-zA-Z0-9]{39}$/,
    'TRX': /^T[A-Za-z1-9]{33}$/,
    'ADA': /^addr1[a-z0-9]{98}$/,
    'DOT': /^1[a-zA-Z0-9]{46,47}$/,
    'LTC': /^[LM3][a-km-zA-HJ-NP-Z1-9]{26,33}$/,
    'XRP': /^r[a-zA-Z0-9]{24,34}$/,
    'DOGE': /^D[a-zA-Z0-9]{33}$/,
    'XMR': /^[48][0-9AB][1-9A-HJ-NP-Za-km-z]{93}$/,
    'DASH': /^X[a-km-zA-HJ-NP-Z1-9]{33}$/,
    'ZEC': /^t[a-zA-Z0-9]{34}$/,
    'ATOM': /^cosmos[a-zA-Z0-9]{39}$/,
    'XTZ': /^tz[1-9A-HJ-NP-Za-km-z]{33}$/,
    'VET': /^0x[a-fA-F0-9]{40}$/,
    'XLM': /^G[A-Za-z0-9]{55}$/,
    'EOS': /^[1-5a-z]{12}$/,
    'ETC': /^0x[a-fA-F0-9]{40}$/,
    'BCH': /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bitcoincash:[a-z0-9]{42}$/,
    'LN': /^lnbc[a-zA-Z0-9]{1,}$/,
    'TON': /^UQ[a-zA-Z0-9]{46}$/,
    'SUI': /^0x[a-fA-F0-9]{64}$/,
    'APT': /^0x[a-fA-F0-9]{64}$/,
    'KCC': /^0x[a-fA-F0-9]{40}$/,
    'OPBNB': /^0x[a-fA-F0-9]{40}$/,
    'ZKSYNC': /^0x[a-fA-F0-9]{40}$/,
  }
  
  return regexMap[network]
}

function getAddressPlaceholder() {
  if (!currencies.value || currencies.value.length === 0) {
    return '无法获取币种数据'
  } else if (!toCurrency.value) {
    return `请输入 ${to} 付款地址信息`
  }
  
  const network = toCurrency.value.network
  const placeholders = {
    'BTC': '请输入 Bitcoin 地址 (以 1、3 或 bc1 开头)',
    'ETH': '请输入 Ethereum 地址 (以 0x 开头的 42 位地址)',
    'BSC': '请输入 BSC 地址 (以 0x 开头的 42 位地址)',
    'SOL': '请输入 Solana 地址 (32-44 位字符)',
    'MATIC': '请输入 Polygon 地址 (以 0x 开头的 42 位地址)',
    'ARBITRUM': '请输入 Arbitrum 地址 (以 0x 开头的 42 位地址)',
    'BASE': '请输入 Base 地址 (以 0x 开头的 42 位地址)',
    'OP': '请输入 Optimism 地址 (以 0x 开头的 42 位地址)',
    'AVAXC': '请输入 Avalanche 地址 (以 X- 开头)',
    'TRX': '请输入 Tron 地址 (以 T 开头的 34 位地址)',
    'ADA': '请输入 Cardano 地址 (以 addr1 开头)',
    'DOT': '请输入 Polkadot 地址 (以 1 开头)',
    'LTC': '请输入 Litecoin 地址 (以 L、M 或 3 开头)',
    'XRP': '请输入 Ripple 地址 (以 r 开头)',
    'DOGE': '请输入 Dogecoin 地址 (以 D 开头)',
    'XMR': '请输入 Monero 地址 (以 4 或 8 开头)',
    'DASH': '请输入 Dash 地址 (以 X 开头)',
    'ZEC': '请输入 Zcash 地址 (以 t 开头)',
    'ATOM': '请输入 Cosmos 地址 (以 cosmos 开头)',
    'XTZ': '请输入 Tezos 地址 (以 tz 开头)',
    'VET': '请输入 VeChain 地址 (以 0x 开头的 42 位地址)',
    'XLM': '请输入 Stellar 地址 (以 G 开头)',
    'EOS': '请输入 EOS 地址 (12 位字符)',
    'ETC': '请输入 Ethereum Classic 地址 (以 0x 开头的 42 位地址)',
    'BCH': '请输入 Bitcoin Cash 地址 (以 1、3 开头或 bitcoincash:)',
    'LN': '请输入 Lightning Network 发票 (以 lnbc 开头)',
    'TON': '请输入 Toncoin 地址 (以 UQ 开头)',
    'SUI': '请输入 Sui 地址 (以 0x 开头的 64 位地址)',
    'APT': '请输入 Aptos 地址 (以 0x 开头的 64 位地址)',
    'KCC': '请输入 KuCoin Token 地址 (以 0x 开头的 42 位地址)',
    'OPBNB': '请输入 opBNB 地址 (以 0x 开头的 42 位地址)',
    'ZKSYNC': '请输入 ZkSync 地址 (以 0x 开头的 42 位地址)',
  }
  
  return placeholders[network] || `请输入 ${to} 付款地址信息`
}

function onFromChange(newValue) {
  from.value = newValue
  // 如果发送和接收币种相同，自动切换到下一个可用币种
  if (from.value === to.value && currencies.value) {
    const availableCurrencies = currencies.value.filter(c => 
      c.code !== from.value && isCurrencyEnabled(c)
    )
    if (availableCurrencies.length > 0) {
      to.value = availableCurrencies[0].code
    }
  }
  // 清空地址，因为币种改变了
  address.value = ''
  addressError.value = ''
}

function onToChange(newValue) {
  to.value = newValue
  // 如果发送和接收币种相同，自动切换到下一个可用币种
  if (from.value === to.value) {
    const availableCurrencies = currencies.value.filter(c => 
      c.code !== to.value && isCurrencyEnabled(c)
    )
    if (availableCurrencies.length > 0) {
      from.value = availableCurrencies[0].code
    }
  }
  // 清空地址，因为币种改变了
  address.value = ''
  addressError.value = ''
}

function swapDirection() {
  if (!canSwapDirection.value) return
  
  const temp = from.value
  from.value = to.value
  to.value = temp
  
  // 清空地址，因为币种改变了
  address.value = ''
  addressError.value = ''
}

function toggleExchangeDirection() {
  exchangeDirection.value = exchangeDirection.value === 'from' ? 'to' : 'from'
  // 切换后重新获取汇率
  fetchRate()
}

async function onSwap() {
  if (!canSubmit.value) return
  
  loading.value = true
  result.value = ''
  swapError.value = ''
  
  try {
    // 这里应该调用实际的兑换 API
    // 暂时使用模拟数据
    await new Promise(resolve => setTimeout(resolve, 1200))
    
    result.value = `已成功兑换 ${amount.value} ${from.value} → ${receiveAmount.value} ${to.value}`
    
    // 清空表单
    amount.value = 0.01
    address.value = ''
    amountError.value = ''
    addressError.value = ''
    
  } catch (error) {
    console.error('兑换失败:', error)
    swapError.value = `兑换失败: ${error.message}`
  } finally {
    loading.value = false
  }
}

// 组件挂载时初始化
onMounted(async () => {
  await updateCurrencies()
  // 只有在有币种数据时才获取汇率
  if (currencies.value && currencies.value.length > 0) {
    await fetchRate()
  }
})

// 组件卸载时清理
onUnmounted(() => {
  if (rateDebounceTimer) {
    clearTimeout(rateDebounceTimer)
  }
  if (rateExpiryTimer) {
    clearInterval(rateExpiryTimer)
  }
})
</script> 