<script setup>
import { ref, reactive } from 'vue'
import { showSuccessToast, showFailToast, showDialog } from 'vant'
import 'vant/lib/toast/style'
import 'vant/lib/dialog/style'
import 'vant/lib/popup/style'
import 'vant/lib/switch/style'
import { getAiList, getWalletOptions, getUserInfo, updateTask, changeEnableTask, fetchTaskLog, deleteTask, register } from '_a/user'

// 筛选器数据
const filterData = reactive({
  id: '',
  name: '',
})

const getUserInfoHandle = async () => {
  const d = await getUserInfo()

  console.log('getUserInfo', d)
}
getUserInfoHandle()

const fetchWalletOptions = async () => {
  const res = await getWalletOptions({ page_size: -1 })

  console.log('fetchWalletOptions', res)
  if (res?.data?.records) {
    exchangeWalletOptions.value = res.data.records
  }
}

fetchWalletOptions()

const searchHandle = async () => {
  const rawDate = toRaw(filterData)
  const d = await getAiList({ page_index: 1, page_size: 20, name: rawDate.name, id: +rawDate.id, page: 1 })
  console.log('searchHandle', d)
  if (d?.data?.records) {
    tableData.value = d.data.records
  }
}

searchHandle()

// 表格数据
const tableData = ref([
  {
    ID: '001',
    name: '项目A',
    exchangeWallet: '钱包A',
    is_running: true, // true表示打开，false表示关闭
    enable: 0, // 0: 未执行, 1: 执行中, 2: 执行完毕
  },
])

// 弹窗表单数据
const popupFormData = reactive({
  name: '',
  exchangeWallet: '',
  aiToken: '',
  aiAddress: '',
  aiModel: '',
  executeInterval: '',
  tradePrompt: '',
  riskControl: '',
})

// 控制弹窗显示
const showPopup = ref(false)

// 交易所钱包选项
const exchangeWalletOptions = ref([])

// AI模型选项
const aiModelOptions = [
  { text: 'deepSeek', value: 'deepseek-chat' },
]

// 显示新增弹窗
const showAddPopup = () => {
  // 重置弹窗表单数据
  popupFormData.id = ''
  popupFormData.name = ''
  popupFormData.exchangeWallet = ''
  popupFormData.aiToken = ''
  popupFormData.aiAddress = 'https://api.deepseek.com/v1'
  popupFormData.aiModel = ''
  popupFormData.executeInterval = ''
  popupFormData.tradePrompt = ''
  popupFormData.riskControl = ''
  showPopup.value = true
}

// 保存弹窗表单
const savePopupForm = async () => {
  // 表单验证
  if (!popupFormData.name) {
    showFailToast('请输入名称')
    return
  }

  if (!popupFormData.exchangeWallet) {
    showFailToast('请选择交易所钱包')
    return
  }

  if (!popupFormData.aiModel) {
    showFailToast('请选择AI模型')
    return
  }

  if (!popupFormData.executeInterval) {
    showFailToast('请输入执行间隔')
    return
  }

  // 验证执行间隔是否为整数
  if (!Number.isInteger(Number(popupFormData.executeInterval))) {
    showFailToast('执行间隔必须为整数')
    return
  }

  const params = {
    name: popupFormData.name,
    llm_config: {
      llm_auth_token: popupFormData.aiToken,
      base_url: popupFormData.aiAddress,
      model_name: popupFormData.aiModel,
      prompt: popupFormData.tradePrompt,
      risk_limits: popupFormData.riskControl,
      exec_interval: +popupFormData.executeInterval,
    },
    api_info_id: +popupFormData.exchangeWallet,
    enable: false,
  }

  if (popupFormData.id) {
    params.ID = popupFormData.id
  }

  const d = await updateTask(params)
  if (+d.code === 20000) {
    // 关闭弹窗
    showPopup.value = false
    showSuccessToast('添加成功')
    searchHandle()
  } else {
    showSuccessToast('添加失败')
  }
}

// 编辑功能
const editItem = (item) => {
  // 这里可以添加编辑逻辑，例如打开编辑弹窗并填充数据
  console.log('item', toRaw(item))
  popupFormData.id = item.ID
  popupFormData.name = item.name
  popupFormData.exchangeWallet = item.api_info_id
  popupFormData.aiToken = item.llm_config.llm_auth_token
  popupFormData.aiAddress = item.llm_config.base_url
  popupFormData.aiModel = item.llm_config.model_name
  popupFormData.executeInterval = item.llm_config.exec_interval
  popupFormData.tradePrompt = item.llm_config.prompt
  popupFormData.riskControl = item.llm_config.risk_limits
  showPopup.value = true
}

// 执行功能
const executeItem = async (item) => {
  // 这里可以添加执行逻辑
  console.log('item', item)
  await changeEnableTask({ configID: item.ID, enable: !item.enable })
}

// 查看执行信息功能
const viewExecuteInfo = async (item) => {
  // 这里可以添加查看执行信息逻辑
  console.log('查看执行信息:', item)
  const d = await fetchTaskLog({ op: 'latest', configID: item.ID, limit: 100 })
  console.log('ddd:', d)
  const list = d.data.records.map(item => item.msg)
  showDialog({
    title: '执行信息',
    message: `${list.join('\n')}`,
  })
}

// 删除功能
const deleteItem = async (item) => {
  showDialog({
    title: '确认删除',
    message: `确定要删除项目 "${item.name}" 吗？`,
    showCancelButton: true,
  }).then(async () => {
    // 执行删除操作
    const res = await deleteTask({ ID: item.ID })
    console.log('delete res', res)
    if (+res.code === 20000) {
      showSuccessToast('删除成功')
      searchHandle()
    }
  }).catch(() => {
    // 取消删除
  })
}

const getWalletMapName = (id) => {
  const option = toRaw(exchangeWalletOptions)
  const target = option?.find(item => item.ID === id)
  console.log('target', target)
  return target?.name
}

</script>

<template>
  <div class="home p-4">
    <!-- 筛选器 -->
    <van-cell-group inset class="mb-4">
      <!-- ID搜索框 -->
      <van-field
        v-model="filterData.id"
        label="ID"
        placeholder="请输入ID"
      />

      <!-- 名称搜索框 -->
      <van-field
        v-model="filterData.name"
        label="名称"
        placeholder="请输入名称"
      />
    </van-cell-group>

    <!-- 按钮 -->
    <div class="mb-6 flex justify-center">
      <van-button
        round
        block
        type="primary"
        class="mr-4"
        @click="searchHandle"
      >
        搜索
      </van-button>
      <van-button
        round
        block
        @click="showAddPopup"
      >
        新增
      </van-button>
    </div>

    <!-- 表格 -->

    <div
      v-for="(item, index) in tableData"
      :key="index"
    >
      <div class="">
        <!-- 状态 -->
        <div class="mb-2 font-bold">
          名称：{{ item.name }} | ID: {{ item.ID }}
        </div>
        <div class="text-sm text-gray-500">
          交易所钱包： {{ item.api_info_id }}
        </div>
        <div class="text-sm">
          <span class="text-gray-500">状态:</span>
          <span v-if="item.enable " class="text-gray-400">启用</span>
          <span v-else class="text-green-500">关闭</span>
        </div>

        <!-- 执行状态 -->
        <div class="mt-1 text-sm text-gray-500">
          执行状态:
          <span v-if="item.is_running " class="text-gray-400">未执行</span>
          <span v-else class="text-green-500">执行完毕</span>
        </div>

        <!-- 操作按钮 -->
        <div class="mt-2 text-sm">
          <van-button
            :style="{ marginRight: '10px' }"
            size="small"
            type="primary"
            class="mr-2"
            @click="editItem(item)"
          >
            编辑
          </van-button>
          <van-button
            :style="{ marginRight: '10px' }"
            size="small"
            type="success"
            class="mr-1"
            @click="executeItem(item)"
          >
            {{ item.enable ? '执行' : '停止' }}
          </van-button>
          <van-button
            :style="{ marginRight: '10px' }"
            size="small"
            type="default"
            class="mr-1"
            @click="viewExecuteInfo(item)"
          >
            查看执行信息
          </van-button>
          <van-button
            :style="{ marginRight: '10px' }"
            size="small"
            type="danger"
            @click="deleteItem(item)"
          >
            删除
          </van-button>
        </div>

        <van-divider />
      </div>

    </div>

    <!-- 新增弹窗 -->
    <van-popup
      v-model:show="showPopup"
      position="bottom"
      round
      closeable
      :style="{ height: '80%' }"
    >
      <div class="p-4">
        <h3 class="mb-4 text-center text-lg font-bold">
          新增项目
        </h3>

        <van-form @submit="savePopupForm">
          <van-cell-group inset class="mb-4">
            <!-- 名称 -->
            <van-field
              v-model="popupFormData.name"
              name="name"
              label="名称"
              placeholder="请输入名称"
              :rules="[{ required: true, message: '请输入名称' }]"
            />

            <!-- 交易所钱包 -->
            <van-cell title="交易所钱包" :border="false">
              <van-radio-group v-model="popupFormData.exchangeWallet" direction="horizontal">
                <van-radio
                  v-for="item in exchangeWalletOptions"
                  :key="item.id"
                  :name="item.id"
                  icon-size="16px"
                  class="mr-4"
                >
                  {{ item.name }}
                </van-radio>
              </van-radio-group>
            </van-cell>

            <!-- AIToken -->
            <van-field
              v-model="popupFormData.aiToken"
              name="aiToken"
              label="AIToken"
              placeholder="请输入AIToken"
            />

            <!-- AI地址 -->
            <van-field
              v-model="popupFormData.aiAddress"
              name="aiAddress"
              label="AI地址"
              placeholder="请输入AI地址"
            />

            <!-- AI模型 -->
            <van-cell title="AI模型" :border="false">
              <van-radio-group v-model="popupFormData.aiModel" direction="horizontal">
                <van-radio
                  v-for="item in aiModelOptions"
                  :key="item.value"
                  :name="item.value"
                  icon-size="16px"
                  class="mr-4"
                >
                  {{ item.text }}
                </van-radio>
              </van-radio-group>
            </van-cell>

            <!-- 执行间隔 -->
            <van-field
              v-model="popupFormData.executeInterval"
              name="executeInterval"
              label="执行间隔"
              placeholder="请输入执行间隔（整数）"
              type="digit"
              :rules="[{ required: true, message: '请输入执行间隔' }]"
            />

            <!-- 交易提示词 -->
            <van-field
              v-model="popupFormData.tradePrompt"
              name="tradePrompt"
              label="交易提示词"
              placeholder="请输入交易提示词"
              type="textarea"
              autosize
              rows="2"
            />

            <!-- 风控限制 -->
            <van-field
              v-model="popupFormData.riskControl"
              name="riskControl"
              label="风控限制"
              placeholder="请输入风控限制"
              type="textarea"
              autosize
              rows="2"
            />
          </van-cell-group>

          <!-- 操作按钮 -->
          <div class="mt-8 flex justify-center">
            <van-button
              round
              block
              type="primary"
              native-type="submit"
              class="mr-4"
            >
              提交
            </van-button>
            <van-button
              round
              block
              type="default"
              @click="showPopup = false"
            >
              取消
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>
  </div>
</template>
