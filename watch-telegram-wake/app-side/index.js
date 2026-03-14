import { fetch } from '@zos/net'
import { settingsStorage } from '@zos/settings'

AppSideService({
  onInit() {
    console.log('=== SIDE SERVICE STARTED ===')
  },

  async loadConfig() {
    let config = {
      vps_url: 'https://mockup-vps.example.com/api/ingest',
      vps_token: 'mock_token_12345',
      timeout_ms: 10000
    }

    try {
      const response = await fetch({
        url: 'config.json',
        method: 'GET',
        timeout: 5000
      })
      if (response.status === 200) {
        Object.assign(config, JSON.parse(response.body))
      }
    } catch (e) {
      console.log('CONFIG: Using defaults')
    }

    const storedUrl = settingsStorage.getItem('vps_url')
    const storedToken = settingsStorage.getItem('vps_token')
    if (storedUrl) config.vps_url = storedUrl
    if (storedToken) config.vps_token = storedToken

    return config
  },

  async onRequest(req, res) {
    console.log('=== REQUEST ===', req.method)
    
    if (req.method === 'sendHealthData') {
      const payload = req.params
      const config = await this.loadConfig()
      
      console.log('SENDING TO:', config.vps_url)

      fetch({
        url: config.vps_url,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + config.vps_token
        },
        body: JSON.stringify(payload),
        timeout: config.timeout_ms
      })
      .then((response) => {
        console.log('VPS STATUS:', response.status)
        res(null, { success: true, status: response.status })
      })
      .catch((error) => {
        console.error('VPS ERROR:', error)
        res(null, { success: false, error: error.message })
      })
    } else {
      res('Unknown method: ' + req.method)
    }
  },
  
  onDestroy() {
    console.log('=== SIDE SERVICE STOPPED ===')
  }
})
