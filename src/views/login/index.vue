<script setup>
import { ref, reactive, computed } from 'vue'
import { showSuccessToast, showFailToast } from 'vant'
import { register, login } from '_a/user'
import 'vant/lib/toast/style'

const router = useRouter()

// 表单数据
const formData = reactive({
  username: '',
  password: '',
  confirm_password: '',
  channel_code: '',
})

// 模式切换：false为注册模式，true为登录模式
const isLoginMode = ref(true)

// 提交按钮加载状态
const loading = ref(false)

// 计算属性：页面标题
const pageTitle = computed(() => isLoginMode.value ? '用户登录' : '用户注册')

// 计算属性：提交按钮文本
const submitButtonText = computed(() => isLoginMode.value ? '登录' : '注册')

// 计算属性：是否显示确认密码字段
const showConfirmPassword = computed(() => !isLoginMode.value)

// 计算属性：是否显示邀请码字段
const showChannelCode = computed(() => !isLoginMode.value)

// 表单验证
const validateForm = () => {
  // 用户名验证
  if (!formData.username) {
    showFailToast('请输入用户名')
    return false
  }

  // 密码验证
  if (!formData.password) {
    showFailToast('请输入密码')
    return false
  }

  // 注册模式下的额外验证
  if (!isLoginMode.value) {
    // 确认密码验证
    if (!formData.confirm_password) {
      showFailToast('请确认密码')
      return false
    }

    if (formData.password !== formData.confirm_password) {
      showFailToast('两次输入的密码不一致')
      return false
    }

    // 邀请码验证
    if (!formData.channel_code) {
      showFailToast('请输入邀请码')
      return false
    }
  }

  return true
}

// 注册提交处理
const handleRegister = async () => {
  // 设置加载状态
  loading.value = true

  try {
    // 调用注册API
    const res = await register({
      username: formData.username,
      password: formData.password,
      channel_code: formData.channel_code,
    })

    // 根据返回的code值判断注册是否成功
    if (res.code === 20000) {
      // 注册成功
      showSuccessToast('注册成功')

      // 重置表单
      formData.username = ''
      formData.password = ''
      formData.confirm_password = ''
      formData.channel_code = ''
    } else {
      // 注册失败
      showFailToast(res.msg || '注册失败')
    }
  } catch (error) {
    showFailToast('注册失败，请重试')
  } finally {
    loading.value = false
  }
}

function setCookie(name, value, days) {
  let expires = ''
  if (days) {
    const date = new Date()
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000))
    expires = `; expires=${date.toUTCString()}`
  }
  document.cookie = `${name}=${value || ''}${expires}; path=/`
}

// 登录提交处理
const handleLogin = async () => {
  // 设置加载状态
  loading.value = true

  try {
    // 调用登录API
    const res = await login({
      type: 'username_password',
      data: JSON.stringify({
        username: formData.username,
        password: formData.password,
      }),
    })

    // 根据返回的code值判断登录是否成功
    if (res.code === 20000) {
      // 登录成功
      showSuccessToast('登录成功')

      setCookie('X-Token', res.data.token, 1)
      localStorage.setItem('X-Token', res.data.token)
      router.push('center')

      // 重置表单
      formData.username = ''
      formData.password = ''
    } else {
      // 登录失败
      showFailToast(res.msg || '登录失败')
    }
  } catch (error) {
    showFailToast('登录失败，请重试')
  } finally {
    loading.value = false
  }
}

// 提交处理
const onSubmit = async () => {
  // 表单验证
  if (!validateForm()) {
    return
  }

  // 根据模式调用不同的处理函数
  if (isLoginMode.value) {
    await handleLogin()
  } else {
    await handleRegister()
  }
}

// 切换模式
const toggleMode = () => {
  isLoginMode.value = !isLoginMode.value
}
</script>

<template>
  <div class="auth-page p-4">
    <h2 class="mb-6 text-center text-xl font-bold">
      {{ pageTitle }}
    </h2>

    <van-form @submit="onSubmit">
      <van-cell-group inset>
        <!-- 用户名 -->
        <van-field
          v-model="formData.username"
          name="username"
          label="用户名"
          placeholder="请输入用户名"
          :rules="[{ required: true, message: '请输入用户名' }]"
        />

        <!-- 密码 -->
        <van-field
          v-model="formData.password"
          type="password"
          name="password"
          label="密码"
          placeholder="请输入密码"
          :rules="[{ required: true, message: '请输入密码' }]"
        />

        <!-- 确认密码 (仅在注册模式下显示) -->
        <van-field
          v-if="showConfirmPassword"
          v-model="formData.confirm_password"
          type="password"
          name="confirm_password"
          label="确认密码"
          placeholder="请再次输入密码"
          :rules="[{ required: true, message: '请确认密码' }]"
        />

        <!-- 邀请码 (仅在注册模式下显示) -->
        <van-field
          v-if="showChannelCode"
          v-model="formData.channel_code"
          name="channel_code"
          label="邀请码"
          placeholder="请输入邀请码"
          :rules="[{ required: true, message: '请输入邀请码' }]"
        />
      </van-cell-group>

      <!-- 提交按钮 -->
      <div class="mt-8">
        <van-button
          round
          block
          type="primary"
          native-type="submit"
          :loading
        >
          {{ submitButtonText }}
        </van-button>
      </div>

      <!-- 模式切换按钮 -->
      <div class="mt-4">
        <van-button
          round
          block
          type="default"
          @click="toggleMode"
        >
          {{ isLoginMode ? '没有账号？去注册' : '已有账号？去登录' }}
        </van-button>
      </div>
    </van-form>
  </div>
</template>

<style scoped>
.auth-page {
  max-width: 480px;
  margin: 0 auto;
  padding-top: 50px;
}
</style>
