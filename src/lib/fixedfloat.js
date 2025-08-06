import crypto from 'crypto-js'

class FixedFloatAPI {
  constructor(apiKey, apiSecret) {
    this.apiKey = apiKey
    this.apiSecret = apiSecret
    // 使用代理来避免 CORS 问题
    this.baseURL = '/api/fixedfloat'
  }

  // 生成签名
  generateSignature(data) {
    const dataString = typeof data === 'string' ? data : JSON.stringify(data)
    return crypto.HmacSHA256(dataString, this.apiSecret).toString()
  }

  // 发送请求
  async request(method, data = {}) {
    const url = `${this.baseURL}/${method}`
    const dataString = JSON.stringify(data)
    const signature = this.generateSignature(dataString)

    const headers = {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-API-KEY': this.apiKey,
      'X-API-SIGN': signature,
      'Accept': 'application/json',
      'Origin': window.location.origin
    }

    console.log('FixedFloat API 请求:', {
      url,
      method: 'POST',
      headers: { ...headers, 'X-API-SIGN': '***' },
      body: dataString
    })

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: dataString,
        mode: 'cors',
        credentials: 'omit'
      })

      console.log('FixedFloat API 响应状态:', response.status, response.statusText)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      console.log('FixedFloat API 响应数据:', result)
      
      if (result.code === 0) {
        return result.data
      } else {
        throw new Error(result.msg || `API 错误: ${result.code}`)
      }
    } catch (error) {
      console.error('FixedFloat API 请求错误:', error)
      
      // 如果是 CORS 错误，提供更详细的错误信息
      if (error.message.includes('Failed to fetch') || error.message.includes('CORS')) {
        throw new Error('CORS 错误：无法访问 FixedFloat API。请检查网络连接或联系管理员。')
      }
      
      throw error
    }
  }

  // 检查 API 配置
  checkApiConfig() {
    if (!this.apiKey || !this.apiSecret) {
      throw new Error('API 密钥未配置，请检查环境变量 VITE_FIXEDFLOAT_API_KEY 和 VITE_FIXEDFLOAT_API_SECRET')
    }
    console.log('API 配置检查通过:', {
      apiKey: this.apiKey ? '已配置' : '未配置',
      apiSecret: this.apiSecret ? '已配置' : '未配置',
      baseURL: this.baseURL
    })
  }

  // 获取可用币种列表
  async getCurrencies() {
    try {
      this.checkApiConfig()
      const data = await this.request('ccies')
      return data
    } catch (error) {
      console.error('获取币种列表失败:', error)
      throw error
    }
  }

  // 获取汇率信息 (使用 /api/v2/price 接口)
  async getRates(fromCurrency, toCurrency, amount, type = 'fixed', direction = 'from') {
    try {
      this.checkApiConfig()
      console.log('请求汇率参数:', { fromCurrency, toCurrency, amount, type, direction })
      
      const data = await this.request('price', {
        type: type,                    // 订单类型 (必填)
        fromCcy: fromCurrency,         // 发送币种代码 (必填)
        toCcy: toCurrency,             // 接收币种代码 (必填)
        direction: direction,          // 兑换方向 (必填): "from" 或 "to"
        amount: amount.toString()      // 金额 (必填)
      })
      
      console.log('汇率获取成功:', data)
      return data
    } catch (error) {
      console.error('获取汇率失败:', error)
      console.error('错误详情:', {
        message: error.message,
        code: error.code,
        fromCurrency,
        toCurrency,
        amount,
        type,
        direction
      })
      return null
    }
  }
}

// 创建默认实例（需要配置 API 密钥）
export const fixedFloatAPI = new FixedFloatAPI(
  import.meta.env.VITE_FIXEDFLOAT_API_KEY || '',
  import.meta.env.VITE_FIXEDFLOAT_API_SECRET || ''
)

export default FixedFloatAPI 