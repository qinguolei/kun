<script setup>
import { ref, reactive } from 'vue'
import { showSuccessToast, showFailToast, showDialog } from 'vant'
import { getWalletList, checkWalletIsOk, createWallet } from '_a/user'
import 'vant/lib/toast/style'
import 'vant/lib/dialog/style'
import 'vant/lib/popup/style'
import 'vant/lib/switch/style'

// 筛选器数据
const filterData = reactive({
  id: '',
  name: '',
  api_type: 'okx',
})

// 表格数据
const tableData = ref([
  {
    id: '001',
    name: '项目A',
    api_type: '类型1',
    isValid: true,
    lastAddTime: '2023-05-01 10:00:00',
  },
])

const searchHandle = async () => {
  const rawDate = toRaw(filterData)
  const res = await getWalletList({
    ... rawDate,
    id: +rawDate.id,
    page: 1,
    page_index: 1,
    page_size: 200,
  })

  tableData.value = res.data.records
}

searchHandle()

// 编辑弹窗表单数据
const editPopupFormData = reactive({
  name: '',
  api_type: 'okx',
  isReal: false,
  apiKey: '',
  secretKey: '',
  passphrase: '',
})

const createWalletHandle = async () => {
  const formData = toRaw(editPopupFormData)
  const info = {
    api_key: formData.apiKey,
    passphrase: formData.passphrase,
    secret_key: formData.secretKey,
    simulated: formData.isReal,
  }
  const res = await createWallet({
    name: formData.name,
    api_type: formData.api_type,
    object_info: info,
    api_info: JSON.stringify(info),
  })

  console.log('res', res)
  showEditPopup.value = false
  searchHandle()
}

// 控制添加弹窗显示
const showAddPopup = ref(false)

// 控制编辑弹窗显示
const showEditPopup = ref(false)

// 类型选项
const typeOptions = [
  { text: 'okx', value: 'okx' },
]

// 显示添加弹窗
const showAddPopupDialog = () => {
  editPopupFormData.name = ''
  editPopupFormData.api_type = 'okx'
  editPopupFormData.isReal = false
  editPopupFormData.apiKey = ''
  editPopupFormData.secretKey = ''
  editPopupFormData.passphrase = ''

  showEditPopup.value = true
}

// 显示编辑弹窗
const showEditPopupDialog = (item) => {
  // 初始化编辑弹窗表单数据
  editPopupFormData.name = item.name || ''
  editPopupFormData.api_type = item.api_type || ''
  editPopupFormData.isReal = item.isReal || false
  editPopupFormData.apiKey = item.apiKey || ''
  editPopupFormData.secretKey = item.secretKey || ''
  editPopupFormData.passphrase = item.passphrase || ''

  showEditPopup.value = true
}

// 测试功能
const testItem = async (item) => {
  const res = await checkWalletIsOk({ id: item.id })
  if (res.code === 20000) {
    showSuccessToast('测试成功')
  }
}
</script>

<template>
  <div class="search-page p-4">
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

      <!-- 类型单选框 -->
      <van-cell title="类型" :border="false">
        <van-radio-group v-model="filterData.api_type" direction="horizontal">
          <van-radio
            v-for="item in typeOptions"
            :key="item.value"
            :name="item.value"
            icon-size="16px"
            class="mr-4"
          >
            {{ item.text }}
          </van-radio>
        </van-radio-group>
      </van-cell>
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
        @click="showAddPopupDialog"
      >
        添加
      </van-button>
    </div>

    <!-- 表格 -->
    <van-cell-group inset>
      <van-cell
        v-for="(item, index) in tableData"
        :key="index"
        :title="`名称: ${item.name}  (ID: ${item.id}) `"
        :label="` 检测时间：${item.latest_check_time} `"
      >
        <template #right-icon>
          <div class="text-right">
            <div>
              <span class="text-gray-500">是否有效:</span>
              <van-tag :type="item.isValid ? 'success' : 'danger'" class="ml-2">
                {{ item.isValid ? '是' : '否' }}
              </van-tag>
            </div>
            <div class="mt-1 text-xs text-gray-500">
              {{ item.lastAddTime }}
            </div>
            <!-- 操作按钮 -->
            <div class="mt-2 flex justify-end">
              <van-button
                :style="{'marginRight':'6px'}"
                size="small"
                type="primary"
                class="mr-10"
                @click="showEditPopupDialog(item)"
              >
                编辑
              </van-button>
              <van-button
                size="small"
                type="default"
                @click="testItem(item)"
              >
                测试
              </van-button>
            </div>
          </div>
        </template>
      </van-cell>
    </van-cell-group>

    <!-- 编辑弹窗 -->
    <van-popup
      v-model:show="showEditPopup"
      position="bottom"
      round
      closeable
      :style="{ height: '80%' }"
    >
      <div class="p-4">
        <h3 class="mb-4 text-center text-lg font-bold">
          编辑项目
        </h3>

        <van-form @submit="createWalletHandle">
          <van-cell-group inset class="mb-4">
            <!-- 名称 -->
            <van-field
              v-model="editPopupFormData.name"
              name="name"
              label="名称"
              placeholder="请输入名称"
              :rules="[{ required: true, message: '请输入名称' }]"
            />

            <!-- 交易所 -->
            <van-cell title="交易所" :border="false">
              <van-radio-group v-model="editPopupFormData.api_type" direction="horizontal">
                <van-radio
                  v-for="item in typeOptions"
                  :key="item.value"
                  :name="item.value"
                  icon-size="16px"
                  class="mr-4"
                >
                  {{ item.text }}
                </van-radio>
              </van-radio-group>
            </van-cell>

            <!-- 是否真实 -->
            <van-cell title="是否真实" :border="false">
              <van-switch
                v-model="editPopupFormData.isReal"
                size="20px"
              />
            </van-cell>

            <!-- ApiKey -->
            <van-field
              v-model="editPopupFormData.apiKey"
              name="apiKey"
              label="ApiKey"
              placeholder="请输入ApiKey"
            />

            <!-- SecretKey -->
            <van-field
              v-model="editPopupFormData.secretKey"
              name="secretKey"
              label="SecretKey"
              placeholder="请输入SecretKey"
            />

            <!-- Passphrase -->
            <van-field
              v-model="editPopupFormData.passphrase"
              name="passphrase"
              label="Passphrase"
              placeholder="请输入Passphrase"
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
              确认
            </van-button>
            <van-button
              round
              block
              type="default"
              @click="showEditPopup = false"
            >
              取消
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>
  </div>
</template>
