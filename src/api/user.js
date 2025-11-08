import request from '_u/request'

export function getUserInfo() {
  return request({
    loading: true,
    url: '/api-v1/user/info',
    method: 'get',
    params: {
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJtZXNzYWdlX2V2ZW50YnVzIiwiZXhwIjoxNzYyOTYzMjUyLCJQbGF0Zm9ybVVzZXIiOnsiSUQiOjg3LCJVc2VyTmFtZSI6Imd1b2xlaV9xIiwiUGFzc1dvcmQiOiJndW9sZWlfcTEyMyIsIlJvbGVzIjpbImFpX2V4Y2hhbmdlIl0sIkVuYWJsZSI6dHJ1ZSwiTmlja05hbWUiOiJndW9sZWkiLCJQdWJsaWNLZXkiOiIifSwiSlRJIjoiZDMwYThjOGQtZmZjMi00MmM0LTk2MDQtOTA5ODhhNjIzZDc3In0.kgtUlGqW4k20qcepDdmKKwwJ-N5lZ-9w-kkzHi2zd4A',
    },
  })
}

// 钱包
export function getWalletList(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/page_exchange_api_info',
    method: 'post',
    data,
  })
}

// Ai接口
export function getAiList(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/page_ai_exchange_task_config',
    method: 'post',
    data,
  })
}

// 测试钱包
export function checkWalletIsOk(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/check_exchange_api_info',
    method: 'post',
    data,
  })
}

// 新增钱包

export function createWallet(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/upsert_exchange_api_info',
    method: 'post',
    data,
  })
}
// 交易所Options
export function getWalletOptions(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/page_exchange_api_info',
    method: 'post',
    data,
  })
}

// 新建交易
export function updateTask(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/upsert_ai_exchange_task_config',
    method: 'post',
    data,
  })
}

export function changeEnableTask(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/update_ai_exchange_task_status',
    method: 'post',
    data,
  })
}

export function fetchTaskLog(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/get_ai_exchange_task_logs',
    method: 'post',
    data,
  })
}

export function deleteTask(data) {
  return request({
    loading: true,
    url: '/api-v1/exchange/delete_ai_exchange_task_config',
    method: 'post',
    data,
  })
}

// 注册
export function register(data) {
  return request({
    loading: true,
    url: '/api-v1/user/ai_exchange_user_register',
    method: 'post',
    data,
  })
}

// 登陆
export function login(data) {
  return request({
    loading: true,
    url: '/api-v1/user/login',
    method: 'post',
    data,
  })
}
