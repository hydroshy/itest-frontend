<template>
  <div class="rd-testing-view p-4 max-w-[1720px] mx-auto space-y-4 font-sans">
    <!-- Header -->
    <header class="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-base-content/10 pb-4">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shadow-inner shrink-0">
          <Cpu class="w-6 h-6" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-mono font-bold text-primary uppercase tracking-wider">RD TESTING</span>
          </div>
          <h1 class="text-xl font-bold tracking-tight text-base-content">
            RD TESTING
          </h1>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          class="btn btn-sm transition-all"
          :class="activeTab === 'register' ? 'btn-primary shadow-sm font-bold' : 'btn-ghost'"
          @click="selectTab('register')"
        >
          <Plus class="w-4 h-4 mr-1" /> RD Create Device
        </button>
        <button
          type="button"
          class="btn btn-sm transition-all"
          :class="activeTab === 'devices' ? 'btn-primary shadow-sm font-bold' : 'btn-ghost'"
          @click="selectTab('devices')"
        >
          <List class="w-4 h-4 mr-1" /> RD List Device ({{ totalDevices }})
        </button>
        <button
          type="button"
          class="btn btn-sm transition-all"
          :class="activeTab === 'troubleshoot' ? 'btn-primary shadow-sm font-bold' : 'btn-ghost'"
          @click="selectTab('troubleshoot')"
        >
          <Activity class="w-4 h-4 mr-1" /> RD Decode Uplink
        </button>
        <button
          type="button"
          class="btn btn-sm btn-outline btn-accent gap-1 ml-2 font-mono"
          @click="goToDevicePayload()"
          title="Mở màn hình giám sát Payload độc lập"
        >
          <Monitor class="w-4 h-4" /> Device Payload <ExternalLink class="w-3 h-3 opacity-60" />
        </button>
      </div>
    </header>

    <!-- ========================================================================= -->
    <!-- TAB 1: 3-STEP REGISTRATION WIZARD                                         -->
    <!-- ========================================================================= -->
    <div v-if="activeTab === 'register'" class="space-y-5">
      <!-- Steps Indicator -->
      <div class="card bg-base-200/60 border border-base-300 rounded-xl shadow-sm p-3">
        <ul class="steps steps-horizontal w-full text-xs font-semibold">
          <li
            class="step font-mono font-bold cursor-pointer"
            :class="{ 'step-primary': currentStep >= 1 }"
            @click="currentStep = 1"
          >
            1. THÔNG TIN &amp; CHUẨN KẾT NỐI
          </li>
          <li
            class="step font-mono font-bold"
            :class="[
              currentStep >= 2 ? 'step-primary' : '',
              form.deviceName.trim() ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
            ]"
            @click="form.deviceName.trim() && (currentStep = 2)"
          >
            2. CẤU HÌNH THIẾT BỊ
          </li>
          <li
            class="step font-mono font-bold"
            :class="[
              currentStep >= 3 ? 'step-primary' : '',
              readCompleted && form.devEui && form.fwVersion && !mismatchError ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
            ]"
            @click="readCompleted && form.devEui && form.fwVersion && !mismatchError && (currentStep = 3)"
          >
            3. ĐĂNG KÝ NETWORK SERVER
          </li>
        </ul>
      </div>

      <!-- STEP 1: Basic Info & Connectivity -->
      <div v-if="currentStep === 1" class="card bg-base-200/50 border border-base-300 shadow-sm p-6 max-w-3xl mx-auto space-y-5 rounded-2xl">
        <div class="border-b border-base-content/10 pb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Info class="w-5 h-5 text-primary" />
            <h3 class="font-bold text-base text-base-content">
              Thông tin cơ bản
            </h3>
          </div>
        </div>

        <!-- Connectivity Choice: LoRaWAN vs Sigfox -->
        <div class="form-control space-y-1">
          <label class="label py-1">
            <span class="label-text text-xs font-semibold text-base-content">Connectivity</span>
          </label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              class="card cursor-pointer border-2 p-4 flex flex-col items-center justify-center gap-2 rounded-xl transition-all"
              :class="form.connectivity === 'LoRaWAN' ? 'border-primary bg-primary/10 shadow-sm' : 'border-base-300 hover:border-base-content/40 bg-base-100'"
              @click="form.connectivity = 'LoRaWAN'"
            >
              <Radio class="w-6 h-6 text-primary" />
              <div class="font-bold text-sm text-base-content">LoRaWAN</div>
            </div>

            <div
              class="card cursor-pointer border-2 p-4 flex flex-col items-center justify-center gap-2 rounded-xl transition-all"
              :class="form.connectivity === 'Sigfox' ? 'border-primary bg-primary/10 shadow-sm' : 'border-base-300 hover:border-base-content/40 bg-base-100'"
              @click="form.connectivity = 'Sigfox'"
            >
              <Wifi class="w-6 h-6 text-primary" />
              <div class="font-bold text-sm text-base-content">Sigfox</div>
            </div>
          </div>
        </div>

        <!-- Device Name without spaces -->
        <div class="form-control">
          <label class="label py-1">
            <span class="label-text text-xs font-semibold text-base-content">Tên thiết bị</span>
          </label>
          <input
            v-model="form.deviceName"
            type="text"
            placeholder=""
            class="input input-sm input-bordered w-full font-mono text-xs bg-base-100"
            @keydown="handleDeviceNameKeydown"
            @input="handleDeviceNameInput"
            @keyup.enter="form.deviceName.trim() && (currentStep = 2)"
          />
        </div>

        <!-- Parameters Grid: Item Code, Region, Class -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <!-- Item Code / SKU: Combobox Unified Search & Select matching Device Testing LoRaWAN -->
          <div class="form-control relative" ref="itemContainerRef">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold text-base-content">ITEM_CODE</span>
            </label>
            <div class="relative w-full">
              <input
                v-model="form.itemCode"
                type="text"
                class="input-sm text-xs input input-bordered w-full font-mono uppercase bg-base-100 pr-7 transition-all"
                :class="showItemDropdown ? 'ring-2 ring-primary/40 border-primary' : ''"
                placeholder=""
                @focus="showItemDropdown = true"
                @input="onItemCodeInput"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
                @click="showItemDropdown = !showItemDropdown"
              >
                <ChevronDown
                  class="w-3.5 h-3.5 transition-transform duration-200"
                  :class="{ 'rotate-180 text-primary': showItemDropdown }"
                />
              </button>
            </div>

            <!-- Dropdown Menu -->
            <transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="transform scale-95 opacity-0"
              enter-to-class="transform scale-100 opacity-100"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="transform scale-100 opacity-100"
              leave-to-class="transform scale-95 opacity-0"
            >
              <div
                v-if="showItemDropdown"
                class="absolute left-0 right-0 top-full mt-1 z-50 p-1.5 shadow-xl bg-base-100 rounded-box border border-base-300 max-h-56 overflow-y-auto space-y-1"
              >
                <ul class="menu menu-compact p-0 font-mono text-xs">
                  <li v-for="code in filteredItemCodes" :key="code">
                    <a
                      class="py-1 px-2 flex items-center justify-between hover:bg-primary/10 rounded"
                      :class="{ 'active font-bold': form.itemCode?.toUpperCase() === code }"
                      @mousedown.prevent="selectItemCode(code)"
                    >
                      <span class="font-semibold text-primary">{{ code }}</span>
                    </a>
                  </li>
                  <li v-if="filteredItemCodes.length === 0" class="p-2 text-center text-xs text-base-content/50 italic">
                    Không có mã trùng khớp.
                  </li>
                </ul>
              </div>
            </transition>
          </div>

          <!-- REGION (LoRaWAN): Combobox Unified Search & Select -->
          <div v-if="form.connectivity === 'LoRaWAN'" class="form-control relative" ref="regionContainerRef">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold text-base-content">REGION</span>
            </label>
            <div class="relative w-full">
              <input
                v-model="form.regionCode"
                type="text"
                class="input-sm text-xs input input-bordered w-full font-mono uppercase bg-base-100 pr-7 transition-all"
                :class="showRegionDropdown ? 'ring-2 ring-primary/40 border-primary' : ''"
                placeholder=""
                @focus="showRegionDropdown = true"
                @input="onRegionInput"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
                @click="showRegionDropdown = !showRegionDropdown"
              >
                <ChevronDown
                  class="w-3.5 h-3.5 transition-transform duration-200"
                  :class="{ 'rotate-180 text-primary': showRegionDropdown }"
                />
              </button>
            </div>

            <!-- Dropdown Menu -->
            <transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="transform scale-95 opacity-0"
              enter-to-class="transform scale-100 opacity-100"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="transform scale-100 opacity-100"
              leave-to-class="transform scale-95 opacity-0"
            >
              <div
                v-if="showRegionDropdown"
                class="absolute left-0 right-0 top-full mt-1 z-50 p-1.5 shadow-xl bg-base-100 rounded-box border border-base-300 max-h-56 overflow-y-auto space-y-1"
              >
                <ul class="menu menu-compact p-0 font-mono text-xs">
                  <li v-for="reg in filteredRegions" :key="reg.val">
                    <a
                      class="py-1 px-2 flex items-center justify-between hover:bg-primary/10 rounded"
                      :class="{ 'active font-bold': form.selectedRegionVal === reg.val }"
                      @mousedown.prevent="selectRegion(reg)"
                    >
                      <span class="font-semibold text-primary">{{ reg.label }}</span>
                    </a>
                  </li>
                  <li v-if="filteredRegions.length === 0" class="p-2 text-center text-xs text-base-content/50 italic">
                    Không có Region trùng khớp.
                  </li>
                </ul>
              </div>
            </transition>
          </div>

          <!-- CLASS (LoRaWAN): Combobox Unified Search & Select -->
          <div v-if="form.connectivity === 'LoRaWAN'" class="form-control relative" ref="classContainerRef">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold text-base-content">CLASS</span>
            </label>
            <div class="relative w-full">
              <input
                v-model="form.deviceClass"
                type="text"
                class="input-sm text-xs input input-bordered w-full font-mono uppercase bg-base-100 pr-7 transition-all"
                :class="showClassDropdown ? 'ring-2 ring-primary/40 border-primary' : ''"
                placeholder=""
                @focus="showClassDropdown = true"
                @input="onClassInput"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
                @click="showClassDropdown = !showClassDropdown"
              >
                <ChevronDown
                  class="w-3.5 h-3.5 transition-transform duration-200"
                  :class="{ 'rotate-180 text-primary': showClassDropdown }"
                />
              </button>
            </div>

            <!-- Dropdown Menu -->
            <transition
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="transform scale-95 opacity-0"
              enter-to-class="transform scale-100 opacity-100"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="transform scale-100 opacity-100"
              leave-to-class="transform scale-95 opacity-0"
            >
              <div
                v-if="showClassDropdown"
                class="absolute left-0 right-0 top-full mt-1 z-50 p-1.5 shadow-xl bg-base-100 rounded-box border border-base-300 max-h-40 overflow-y-auto space-y-1"
              >
                <ul class="menu menu-compact p-0 font-mono text-xs">
                  <li v-for="cls in filteredClasses" :key="cls.val">
                    <a
                      class="py-1 px-2 flex items-center justify-between hover:bg-primary/10 rounded"
                      :class="{ 'active font-bold': form.selectedClassVal === cls.val }"
                      @mousedown.prevent="selectClass(cls)"
                    >
                      <span class="font-semibold text-primary">{{ cls.label }}</span>
                    </a>
                  </li>
                  <li v-if="filteredClasses.length === 0" class="p-2 text-center text-xs text-base-content/50 italic">
                    Không có Class trùng khớp.
                  </li>
                </ul>
              </div>
            </transition>
          </div>
        </div>

        <!-- Next Action -->
        <div class="pt-3 border-t border-base-content/10 flex justify-end">
          <button
            type="button"
            class="btn btn-primary btn-sm gap-2 font-semibold shadow-sm"
            :disabled="!form.deviceName.trim()"
            @click="currentStep = 2"
          >
            <span>Tiếp tục</span>
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- STEP 2: Device Configuration -->
      <div v-if="currentStep === 2" class="card bg-base-200/50 border border-base-300 shadow-sm p-6 max-w-3xl mx-auto space-y-5 rounded-2xl">
        <div class="border-b border-base-content/10 pb-3 flex items-center gap-2">
          <Cable class="w-5 h-5 text-primary" />
          <h3 class="font-bold text-base text-base-content">Cấu hình thiết bị</h3>
        </div>

        <!-- Serial Cable Tool Bar -->
        <div class="flex flex-wrap items-center justify-between gap-2 bg-base-100 p-3.5 rounded-xl border border-base-300">
          <div class="flex items-center gap-2 flex-wrap">
            <button
              v-if="!serialConnected"
              type="button"
              class="btn btn-sm btn-outline gap-1.5 text-xs font-semibold"
              @click="connectSerial"
            >
              <Cable class="w-3.5 h-3.5 text-warning" />
              <span>Chọn Cổng COM</span>
            </button>
            <button
              v-else
              type="button"
              class="btn btn-sm btn-error btn-outline gap-1.5 text-xs font-semibold"
              @click="disconnectSerial"
            >
              <XCircle class="w-3.5 h-3.5" />
              <span>Ngắt kết nối COM</span>
            </button>

            <button
              type="button"
              class="btn btn-sm btn-primary gap-1.5 text-xs font-semibold"
              :disabled="!serialConnected || isOperatingCable"
              @click="runPreconfigAndRead"
            >
              <Play class="w-3.5 h-3.5" :class="{ 'animate-spin': isOperatingCable }" />
              <span>{{ isOperatingCable ? 'Đang thực hiện...' : 'Ghi Cấu Hình & Đọc Cáp' }}</span>
            </button>

            <span v-if="serialPortName" class="text-xs font-mono text-success flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-success animate-pulse"></span>
              {{ serialPortName }}
            </span>
          </div>

        </div>

        <!-- Progress / Operation Status -->
        <div v-if="statusMessage" class="space-y-1">
          <div class="flex justify-between text-xs font-mono">
            <span>{{ statusMessage }}</span>
            <span>{{ opProgress }}%</span>
          </div>
          <progress class="progress progress-primary w-full" :value="opProgress" max="100"></progress>
        </div>

        <!-- Error Mismatch Warning -->
        <div v-if="mismatchError" class="alert alert-error text-xs py-2 shadow-sm">
          <AlertTriangle class="w-4 h-4 flex-shrink-0" />
          <span>{{ mismatchError }}</span>
        </div>

        <!-- Serial Number (Optional) -->
        <div class="form-control">
          <label class="label py-1">
            <span class="label-text text-xs font-semibold">SERIAL_NUMBER</span>
          </label>
          <input
            v-model="form.serialNumber"
            type="text"
            placeholder=""
            class="input input-sm input-bordered font-mono text-xs bg-base-100"
          />
        </div>

        <!-- Registers Table -->
        <div class="border border-base-300 rounded-xl bg-base-100 overflow-hidden">
          <button
            type="button"
            class="w-full p-3 flex items-center justify-between text-xs font-mono font-bold text-base-content hover:bg-base-200/50 transition-colors"
            :aria-expanded="showRegisterTable"
            @click="showRegisterTable = !showRegisterTable"
          >
            <span>BẢNG THANH GHI</span>
            <ChevronDown class="w-4 h-4 transition-transform" :class="{ 'rotate-180': showRegisterTable }" />
          </button>
          <div v-if="showRegisterTable" class="border-t border-base-300 overflow-x-auto max-h-48">
            <table class="table table-xs font-mono w-full">
              <thead>
                <tr class="bg-base-200 text-base-content/70 text-[10px]">
                  <th>DEC</th>
                  <th>Tên thanh ghi</th>
                  <th>Kiểu</th>
                  <th>Độ dài</th>
                  <th>Giá trị</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="text-primary font-bold">5</td>
                  <td>FW_VERSION</td>
                  <td>string</td>
                  <td>4</td>
                  <td>{{ form.fwVersion || '—' }}</td>
                </tr>
                <tr>
                  <td class="text-primary font-bold">9</td>
                  <td>HW_VERSION</td>
                  <td>string</td>
                  <td>2</td>
                  <td>{{ form.hwVersion || '—' }}</td>
                </tr>
                <tr>
                  <td class="text-primary font-bold">306</td>
                  <td>CLASS</td>
                  <td>uint16</td>
                  <td>1</td>
                  <td>{{ currentClassLabel }}</td>
                </tr>
                <tr>
                  <td class="text-primary font-bold">317</td>
                  <td>REGION</td>
                  <td>uint16</td>
                  <td>1</td>
                  <td>{{ currentRegionLabel }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Step Actions -->
        <div class="pt-3 border-t border-base-content/10 flex justify-between items-center">
          <button type="button" class="btn btn-sm btn-ghost gap-1" @click="currentStep = 1">
            <ArrowLeft class="w-4 h-4" /> Quay Lại Bước 1
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm gap-2 font-semibold shadow-sm"
            :disabled="!readCompleted || !form.devEui || !form.fwVersion || !!mismatchError || isOperatingCable || registering"
            @click="submitRegistration"
          >
            <span v-if="registering" class="loading loading-spinner loading-xs"></span>
            <Check v-else class="w-4 h-4" />
            <span>Đăng ký thiết bị</span>
          </button>
        </div>
      </div>

      <!-- STEP 3: Network Server Registration & Live Action -->
      <div v-if="currentStep === 3" class="card bg-base-200/50 border border-base-300 shadow-sm p-6 max-w-3xl mx-auto space-y-5 rounded-2xl">
        <div class="border-b border-base-content/10 pb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Server class="w-5 h-5 text-primary" />
            <h3 class="font-bold text-base text-base-content">
              Đăng ký Network Server
            </h3>
          </div>
        </div>

        <!-- Registration Success Result Banner -->
        <div v-if="registrationSuccess" class="alert alert-success text-xs py-3 shadow-md rounded-xl space-y-2">
          <div class="flex items-center gap-2">
            <CheckCircle2 class="w-5 h-5 text-success-content" />
            <div class="font-bold text-sm text-success-content">{{ registrationMessage }}</div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-success-content/20">
            <button
              type="button"
              class="btn btn-xs btn-neutral text-xs font-mono gap-1"
              @click="goToDevicePayload(form.devEui)"
            >
              <Monitor class="w-3.5 h-3.5" /> Giám Sát Device Payload Trực Tiếp
            </button>
            <button
              type="button"
              class="btn btn-xs btn-outline btn-neutral text-xs font-mono gap-1"
              @click="troubleshootEui = form.devEui; deviceSearchQuery = form.deviceName ? `${form.deviceName} · ${form.devEui}` : form.devEui; selectTab('troubleshoot'); loadUplinks()"
            >
              <Activity class="w-3.5 h-3.5" /> Kiểm Tra Gói Tin Uplink Ngay
            </button>
            <button
              type="button"
              class="btn btn-xs btn-ghost text-xs font-mono ml-auto"
              @click="resetForm()"
            >
              + Đăng Ký Thiết Bị Khác
            </button>
          </div>
        </div>

        <!-- Registration Failure Result Banner -->
        <div v-else-if="registrationError" role="alert" class="alert alert-error text-xs py-3 shadow-md rounded-xl space-y-2">
          <div class="flex items-center gap-2">
            <XCircle class="w-5 h-5 shrink-0" />
            <div>
              <div class="font-bold text-sm">Đăng ký thiết bị thất bại</div>
              <div class="mt-0.5">{{ registrationError }}</div>
            </div>
          </div>
        </div>

        <!-- Summary Review Box -->
        <div class="border border-base-300 rounded-xl bg-base-100 p-4 space-y-2 text-xs">
          <div class="font-mono font-bold text-xs text-base-content/70 uppercase">
            Cấu hình thiết bị
          </div>
          <div class="grid grid-cols-2 gap-2 font-mono">
            <div>
              <span class="text-base-content/60 block text-[11px]">Tên Thiết Bị:</span>
              <span class="font-bold text-base-content">{{ form.deviceName }}</span>
            </div>
            <div v-if="form.connectivity === 'LoRaWAN'">
              <span class="text-base-content/60 block text-[11px]">REGION:</span>
              <span class="font-bold text-primary">{{ currentRegionLabel }}</span>
            </div>
            <div v-if="form.connectivity === 'LoRaWAN'">
              <span class="text-base-content/60 block text-[11px]">CLASS:</span>
              <span class="font-bold text-primary">{{ currentClassLabel }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px]">DevEUI:</span>
              <span class="font-bold text-accent">{{ form.devEui }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px]">FW Version:</span>
              <span class="font-bold text-base-content">{{ form.fwVersion }}</span>
            </div>
            <div v-if="form.serialNumber">
              <span class="text-base-content/60 block text-[11px]">Serial Number:</span>
              <span class="font-bold">{{ form.serialNumber }}</span>
            </div>
          </div>
        </div>

        <!-- Action Footer -->
        <div class="pt-3 border-t border-base-content/10 flex justify-between items-center">
          <button
            type="button"
            class="btn btn-sm btn-ghost gap-1"
            :disabled="registering"
            @click="currentStep = 2"
          >
            <ArrowLeft class="w-4 h-4" /> Quay Lại Bước 2
          </button>
          <button
            type="button"
            class="btn btn-sm btn-outline font-mono gap-1"
            :disabled="registering"
            @click="resetForm()"
          >
            + Đăng Ký Thiết Bị Khác
          </button>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- TAB 2: REGISTERED R&D DEVICES LIST                                        -->
    <!-- ========================================================================= -->
    <div v-else-if="activeTab === 'devices'" class="space-y-4">
      <div class="card bg-base-200/50 border border-base-300 shadow-sm p-5 space-y-4 rounded-2xl">
        <!-- Filter Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-content/10 pb-3">
          <div class="flex items-center gap-2.5">
            <List class="w-5 h-5 text-primary" />
            <h3 class="font-bold text-base text-base-content">
              Danh Sách Thiết Bị R&amp;D Đã Khởi Tạo
            </h3>
            <span class="badge badge-md badge-ghost font-mono font-bold">{{ totalDevices }} thiết bị</span>
          </div>

          <div class="flex items-center gap-2.5 flex-wrap">
            <!-- Search Query -->
            <div class="relative">
              <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input
                v-model="devicesFilter.q"
                type="text"
                placeholder="Tìm tên, DevEUI, Item Code..."
                class="input input-sm input-bordered pl-9 font-mono text-sm w-64 bg-base-100"
                @keyup.enter="loadDevices(1)"
              />
            </div>

            <!-- Connectivity Filter -->
            <select
              v-model="devicesFilter.connectivity"
              class="select select-sm select-bordered font-mono text-sm bg-base-100"
              @change="loadDevices(1)"
            >
              <option value="">-- Tất cả chuẩn --</option>
              <option value="LoRaWAN">LoRaWAN</option>
              <option value="Sigfox">Sigfox</option>
            </select>

            <button
              type="button"
              class="btn btn-sm btn-primary gap-1.5 text-sm"
              :disabled="loadingDevices"
              @click="loadDevices(devicesFilter.page)"
            >
              <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loadingDevices }" />
              <span>Tải Lại</span>
            </button>
          </div>
        </div>

        <!-- Device cards -->
        <div v-if="loadingDevices" class="py-12 text-center">
          <span class="loading loading-spinner loading-md text-primary"></span>
        </div>
        <div v-else-if="devices.length === 0" class="py-12 text-center text-base-content/60 font-mono text-sm">
          Chưa có thiết bị R&amp;D nào được đăng ký.
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <article v-for="dev in devices" :key="dev.id" class="card bg-base-100 border border-base-300 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between">
            <div class="p-5 space-y-4">
              <!-- Card Header: Name + Status + Connectivity -->
              <div class="flex items-start justify-between gap-3">
                <h4 class="font-mono font-bold text-base sm:text-lg text-base-content break-all leading-snug">
                  {{ dev.deviceName }}
                </h4>
                <div class="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                  <span class="badge badge-sm font-mono font-semibold" :class="deviceStatusClass(dev.networkStatus || dev.status)">
                    {{ dev.networkStatus || dev.status || 'UNKNOWN' }}
                  </span>
                  <span class="badge badge-sm badge-outline font-mono">
                    {{ dev.connectivity || 'LoRaWAN' }}
                  </span>
                </div>
              </div>

              <!-- DevEUI -->
              <div class="border-t border-base-300 pt-3 font-mono text-sm">
                <div class="text-xs text-base-content/60">DevEUI</div>
                <div class="text-primary font-semibold break-all">{{ dev.devEui || '—' }}</div>
              </div>

              <!-- 2-column overview grid -->
              <div class="border-t border-base-300 pt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                <div>
                  <div class="text-xs text-base-content/60">Item Code</div>
                  <div class="font-mono font-medium text-base-content break-all">{{ dev.itemCode || '—' }}</div>
                </div>
                <div>
                  <div class="text-xs text-base-content/60">Firmware</div>
                  <div class="font-mono font-medium text-base-content break-all">{{ dev.fwVersion || '—' }}</div>
                </div>
                <div>
                  <div class="text-xs text-base-content/60">Network Server</div>
                  <div class="font-mono font-medium text-base-content break-all">{{ resolveNetworkServerLabel(dev) }}</div>
                </div>
                <div>
                  <div class="text-xs text-base-content/60">Region</div>
                  <div class="font-mono font-medium text-base-content">{{ dev.regionCode || '—' }}</div>
                </div>
                <div class="col-span-2">
                  <div class="text-xs text-base-content/60">Class</div>
                  <div class="font-mono font-medium text-base-content">{{ dev.deviceClass || '—' }}</div>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="border-t border-base-300 bg-base-200/30 px-4 py-3 flex items-center justify-end gap-2 flex-wrap">
              <button
                type="button"
                class="btn btn-sm btn-outline gap-1.5"
                :disabled="refreshingDeviceId === dev.id"
                @click="refreshDeviceStatus(dev)"
              >
                <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': refreshingDeviceId === dev.id }" />
                <span>Đồng bộ</span>
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline gap-1.5"
                @click="openEditDevice(dev)"
              >
                <Pencil class="w-4 h-4" />
                <span>Sửa</span>
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline btn-error gap-1.5"
                @click="openDeleteDevice(dev)"
              >
                <Trash2 class="w-4 h-4" />
                <span>Xóa</span>
              </button>
            </div>
          </article>
        </div>

        <!-- Pagination Controls -->
        <div v-if="totalPages > 1" class="flex items-center justify-between pt-3 border-t border-base-content/10 text-sm font-mono">
          <span class="text-base-content/70">
            Trang {{ devicesFilter.page }} / {{ totalPages }} (Tổng {{ totalDevices }} bản ghi)
          </span>
          <div class="join">
            <button
              type="button"
              class="join-item btn btn-sm gap-1"
              :disabled="devicesFilter.page <= 1"
              @click="loadDevices(devicesFilter.page - 1)"
            >
              <ChevronLeft class="w-4 h-4" /> Trước
            </button>
            <button
              type="button"
              class="join-item btn btn-sm gap-1"
              :disabled="devicesFilter.page >= totalPages"
              @click="loadDevices(devicesFilter.page + 1)"
            >
              Sau <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- TAB 3: TROUBLESHOOT UPLINKS & DECODER                                     -->
    <!-- ========================================================================= -->
    <div v-else-if="activeTab === 'troubleshoot'" class="space-y-4">
      <!-- Phân mục 1: Chọn thiết bị & Khoảng thời gian -->
      <section class="card bg-base-200/50 border border-base-300 shadow-sm p-4 space-y-4 rounded-2xl">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-base-content/10 pb-3">
          <div class="flex items-center gap-2">
            <Activity class="w-4 h-4 text-warning" />
            <h3 class="font-bold text-sm text-base-content">
              Decode Uplink Payload
            </h3>
          </div>
          <button
            v-if="troubleshootEui"
            type="button"
            class="btn btn-xs btn-outline btn-accent gap-1"
            @click="goToDevicePayload(troubleshootEui)"
          >
            <Monitor class="w-3 h-3" /> Mở Trong Device Payload
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <!-- Cột trái: Bộ lọc thiết bị, thời gian & nút thao tác -->
          <div class="space-y-4">
            <!-- Chọn thiết bị (Searchable Combobox giống Create Device) -->
            <div ref="devicePickerRef" class="form-control relative">
          <label class="label py-1">
            <span class="label-text text-xs font-semibold text-base-content">Thiết bị (RD List Device)</span>
          </label>
          <div class="relative w-full">
            <input
              v-model="deviceSearchQuery"
              type="text"
              class="input input-sm input-bordered w-full font-mono bg-base-100 pr-8 transition-all"
              :class="showDeviceDropdown ? 'ring-2 ring-primary/40 border-primary' : ''"
              placeholder="Tìm theo tên thiết bị hoặc DevEUI..."
              aria-label="Chọn thiết bị"
              role="combobox"
              :aria-expanded="showDeviceDropdown"
              @focus="openDeviceDropdown"
              @input="onDeviceSearchInput"
              @keydown.down.prevent="moveDeviceHighlight(1)"
              @keydown.up.prevent="moveDeviceHighlight(-1)"
              @keydown.enter.prevent="selectHighlightedDevice"
              @keydown.escape="showDeviceDropdown = false"
              @keydown.tab="showDeviceDropdown = false"
            />
            <button
              type="button"
              tabindex="-1"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content transition-colors"
              aria-label="Mở danh sách thiết bị"
              @click="showDeviceDropdown = !showDeviceDropdown"
            >
              <ChevronDown
                class="w-4 h-4 transition-transform duration-200"
                :class="{ 'rotate-180 text-primary': showDeviceDropdown }"
              />
            </button>
          </div>

          <transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="transform scale-95 opacity-0"
            enter-to-class="transform scale-100 opacity-100"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="transform scale-100 opacity-100"
            leave-to-class="transform scale-95 opacity-0"
          >
            <div
              v-if="showDeviceDropdown"
              class="absolute left-0 right-0 top-full mt-1 z-50 p-1.5 shadow-xl bg-base-100 rounded-box border border-base-300 max-h-60 overflow-y-auto space-y-1"
            >
              <ul class="menu menu-compact p-0 font-mono text-xs">
                <li v-for="(device, idx) in filteredSelectorDevices" :key="device.id || device.devEui">
                  <a
                    class="py-1.5 px-2.5 flex items-center justify-between gap-2 hover:bg-primary/10 rounded"
                    :class="{
                      'active font-bold': troubleshootEui === device.devEui,
                      'bg-primary/15': highlightedDeviceIndex === idx && troubleshootEui !== device.devEui,
                    }"
                    @mousedown.prevent="selectTroubleshootDevice(device)"
                  >
                    <span class="font-semibold text-base-content truncate">{{ device.deviceName || device.name || 'Unnamed' }}</span>
                    <span class="flex items-center gap-2 shrink-0">
                      <span v-if="device.itemCode" class="badge badge-ghost badge-xs font-mono">{{ device.itemCode }}</span>
                      <span class="text-primary text-[11px]">{{ device.devEui }}</span>
                    </span>
                  </a>
                </li>
                <li v-if="filteredSelectorDevices.length === 0" class="p-2 text-center text-xs text-base-content/50 italic">
                  Không có thiết bị trùng khớp.
                </li>
              </ul>
            </div>
          </transition>
        </div>

        <!-- 2 ô chọn timestamp -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <!-- Start time -->
          <div ref="startPickerRef" class="form-control relative min-w-0">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold text-base-content">Start time (DD-MM-YYYY HH:mm:ss)</span>
            </label>
            <div class="relative flex items-center">
              <input
                v-model="uplinkStart"
                type="text"
                placeholder="DD-MM-YYYY HH:mm:ss"
                class="input input-sm input-bordered font-mono bg-base-100 w-full pr-9"
                @click="openDatePicker('start')"
                @focus="openDatePicker('start')"
              />
              <button
                type="button"
                class="btn btn-ghost btn-xs btn-square absolute right-1"
                aria-label="Mở lịch Start time"
                @click.stop="toggleDatePicker('start')"
              >
                <Calendar class="w-3.5 h-3.5 text-primary" />
              </button>
            </div>
            <!-- Calendar Popover -->
            <div
              v-if="activeDatePicker === 'start'"
              class="absolute left-0 top-full mt-1 z-50 w-72 rounded-xl bg-base-100 border border-base-300 shadow-2xl p-3 space-y-2.5"
              @click.stop
            >
              <div class="flex items-center justify-between">
                <button type="button" class="btn btn-xs btn-ghost btn-square" @click="shiftPickerMonth(-1)">
                  <ChevronLeft class="w-3.5 h-3.5" />
                </button>
                <span class="text-xs font-semibold font-mono">Tháng {{ String(pickerMonth + 1).padStart(2, '0') }} / {{ pickerYear }}</span>
                <button type="button" class="btn btn-xs btn-ghost btn-square" @click="shiftPickerMonth(1)">
                  <ChevronRight class="w-3.5 h-3.5" />
                </button>
              </div>
              <div class="grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-base-content/60">
                <span v-for="d in ['T2','T3','T4','T5','T6','T7','CN']" :key="d">{{ d }}</span>
              </div>
              <div class="grid grid-cols-7 gap-1 text-center">
                <span v-for="blank in pickerLeadingBlanks" :key="'b-' + blank" />
                <button
                  v-for="day in pickerDaysInMonth"
                  :key="day"
                  type="button"
                  class="btn btn-xs h-7 min-h-0 px-0 font-mono"
                  :class="pickerSelectedDay === day ? 'btn-primary' : 'btn-ghost'"
                  @click="selectPickerDay(day)"
                >
                  {{ day }}
                </button>
              </div>
              <div class="flex items-center justify-between gap-2 pt-2 border-t border-base-content/10">
                <div class="flex items-center gap-1 font-mono text-xs">
                  <input v-model="pickerHour" type="number" min="0" max="23" class="input input-xs input-bordered w-12 text-center px-1" @change="applyPickerTime" />
                  <span>:</span>
                  <input v-model="pickerMinute" type="number" min="0" max="59" class="input input-xs input-bordered w-12 text-center px-1" @change="applyPickerTime" />
                  <span>:</span>
                  <input v-model="pickerSecond" type="number" min="0" max="59" class="input input-xs input-bordered w-12 text-center px-1" @change="applyPickerTime" />
                </div>
                <button type="button" class="btn btn-xs btn-primary" @click="activeDatePicker = null">Xong</button>
              </div>
            </div>
          </div>

          <!-- End time -->
          <div ref="endPickerRef" class="form-control relative min-w-0">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold text-base-content">End time (DD-MM-YYYY HH:mm:ss)</span>
            </label>
            <div class="relative flex items-center">
              <input
                v-model="uplinkEnd"
                type="text"
                placeholder="DD-MM-YYYY HH:mm:ss"
                class="input input-sm input-bordered font-mono bg-base-100 w-full pr-9"
                @click="openDatePicker('end')"
                @focus="openDatePicker('end')"
              />
              <button
                type="button"
                class="btn btn-ghost btn-xs btn-square absolute right-1"
                aria-label="Mở lịch End time"
                @click.stop="toggleDatePicker('end')"
              >
                <Calendar class="w-3.5 h-3.5 text-primary" />
              </button>
            </div>
            <!-- Calendar Popover -->
            <div
              v-if="activeDatePicker === 'end'"
              class="absolute left-0 top-full mt-1 z-50 w-72 rounded-xl bg-base-100 border border-base-300 shadow-2xl p-3 space-y-2.5"
              @click.stop
            >
              <div class="flex items-center justify-between">
                <button type="button" class="btn btn-xs btn-ghost btn-square" @click="shiftPickerMonth(-1)">
                  <ChevronLeft class="w-3.5 h-3.5" />
                </button>
                <span class="text-xs font-semibold font-mono">Tháng {{ String(pickerMonth + 1).padStart(2, '0') }} / {{ pickerYear }}</span>
                <button type="button" class="btn btn-xs btn-ghost btn-square" @click="shiftPickerMonth(1)">
                  <ChevronRight class="w-3.5 h-3.5" />
                </button>
              </div>
              <div class="grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-base-content/60">
                <span v-for="d in ['T2','T3','T4','T5','T6','T7','CN']" :key="d">{{ d }}</span>
              </div>
              <div class="grid grid-cols-7 gap-1 text-center">
                <span v-for="blank in pickerLeadingBlanks" :key="'b-' + blank" />
                <button
                  v-for="day in pickerDaysInMonth"
                  :key="day"
                  type="button"
                  class="btn btn-xs h-7 min-h-0 px-0 font-mono"
                  :class="pickerSelectedDay === day ? 'btn-primary' : 'btn-ghost'"
                  @click="selectPickerDay(day)"
                >
                  {{ day }}
                </button>
              </div>
              <div class="flex items-center justify-between gap-2 pt-2 border-t border-base-content/10">
                <div class="flex items-center gap-1 font-mono text-xs">
                  <input v-model="pickerHour" type="number" min="0" max="23" class="input input-xs input-bordered w-12 text-center px-1" @change="applyPickerTime" />
                  <span>:</span>
                  <input v-model="pickerMinute" type="number" min="0" max="59" class="input input-xs input-bordered w-12 text-center px-1" @change="applyPickerTime" />
                  <span>:</span>
                  <input v-model="pickerSecond" type="number" min="0" max="59" class="input input-xs input-bordered w-12 text-center px-1" @change="applyPickerTime" />
                </div>
                <button type="button" class="btn btn-xs btn-primary" @click="activeDatePicker = null">Xong</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Nút Show Data & Clear Data -->
        <div class="flex items-center gap-2 pt-1">
          <button
            type="button"
            class="btn btn-sm btn-primary gap-1.5"
            :disabled="loadingUplinks"
            @click="loadUplinks(1)"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loadingUplinks }" />
            <span>Show Data</span>
          </button>
          <button
            type="button"
            class="btn btn-sm btn-outline gap-1.5"
            :disabled="loadingUplinks"
            @click="clearUplinkData"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>Clear Data</span>
          </button>
        </div>

        <div v-if="uplinkError || uplinkDateError" role="alert" class="text-error text-sm font-medium">
          {{ uplinkDateError || uplinkError }}
        </div>
          </div>

          <!-- Cột phải: Thông tin thiết bị đã chọn -->
          <div class="card bg-base-100 border border-base-300 rounded-xl p-4 space-y-3">
            <div class="flex items-center justify-between border-b border-base-content/10 pb-2">
              <span class="text-xs font-semibold uppercase tracking-wider text-base-content/70">Thông tin thiết bị</span>
              <span v-if="selectedTroubleshootDevice" class="font-mono text-xs text-primary">{{ selectedTroubleshootDevice.devEui }}</span>
            </div>
            <div v-if="selectedTroubleshootDevice" class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <div class="text-base-content/60">Name</div>
                <div class="font-mono font-semibold text-base-content break-all">{{ selectedTroubleshootDevice.deviceName || selectedTroubleshootDevice.name || '—' }}</div>
              </div>
              <div>
                <div class="text-base-content/60">Status</div>
                <div>
                  <span class="badge badge-xs font-mono" :class="deviceStatusClass(selectedTroubleshootDevice.networkStatus || selectedTroubleshootDevice.status)">
                    {{ selectedTroubleshootDevice.networkStatus || selectedTroubleshootDevice.status || '—' }}
                  </span>
                </div>
              </div>
              <div>
                <div class="text-base-content/60">Item Code</div>
                <div class="font-mono text-base-content">{{ selectedTroubleshootDevice.itemCode || selectedTroubleshootDevice.item_code || '—' }}</div>
              </div>
              <div>
                <div class="text-base-content/60">Firmware</div>
                <div class="font-mono text-base-content">{{ selectedTroubleshootDevice.fwVersion || selectedTroubleshootDevice.fwCode || selectedTroubleshootDevice.firmware || selectedTroubleshootDevice.fw_version || '—' }}</div>
              </div>
              <div>
                <div class="text-base-content/60">Network Server</div>
                <div class="font-mono text-base-content">{{ resolveNetworkServerLabel(selectedTroubleshootDevice) }}</div>
              </div>
              <div>
                <div class="text-base-content/60">Region</div>
                <div class="font-mono text-base-content">{{ selectedTroubleshootDevice.regionCode || selectedTroubleshootDevice.region || selectedTroubleshootDevice.region_code || '—' }}</div>
              </div>
              <div>
                <div class="text-base-content/60">Class</div>
                <div class="font-mono text-base-content">{{ selectedTroubleshootDevice.deviceClass || selectedTroubleshootDevice.class || selectedTroubleshootDevice.device_class || '—' }}</div>
              </div>
            </div>
            <div v-else class="py-6 text-center text-xs text-base-content/60">
              Chọn thiết bị ở bên trái để hiển thị thông tin chi tiết.
            </div>
          </div>
        </div>
      </section>

      <!-- Phân mục 2: Tabulator hiển thị field data theo timestamp -->
      <section class="card bg-base-200/50 border border-base-300 shadow-sm p-4 space-y-3 rounded-2xl">
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-base-content/10 pb-2">
          <div class="flex items-center gap-2">
            <span class="font-medium text-base-content/80">
              {{
                loadingUplinks
                  ? 'Đang tải uplinks...'
                  : uplinks.length
                    ? `Đang hiển thị ${uplinks.length} / ${uplinkTotal} packets (cuộn xuống để tải thêm)`
                    : hasQueriedUplinks
                      ? 'Không có uplink trong khoảng thời gian này.'
                      : 'Chọn thiết bị và nhấn Show Data để hiển thị dữ liệu.'
              }}
            </span>
            <span v-if="loadingMoreUplinks" class="inline-flex items-center gap-1 text-primary font-mono">
              <RefreshCw class="w-3 h-3 animate-spin" /> Đang tải thêm...
            </span>
          </div>

          <!-- Dropdown chọn field hiển thị trên Tabulator -->
          <div ref="fieldPickerRef" class="relative">
            <button
              type="button"
              class="btn btn-xs btn-outline gap-1.5 font-mono"
              :disabled="allUplinkFieldKeys.length === 0"
              @click="showFieldDropdown = !showFieldDropdown"
            >
              <span>Fields ({{ visibleUplinkFieldKeys.length }}/{{ allUplinkFieldKeys.length }})</span>
              <ChevronDown class="w-3.5 h-3.5 transition-transform duration-150" :class="{ 'rotate-180': showFieldDropdown }" />
            </button>
            <div
              v-if="showFieldDropdown"
              class="absolute right-0 top-full mt-1 z-50 w-64 rounded-xl bg-base-100 border border-base-300 shadow-2xl p-2 space-y-2"
              @click.stop
            >
              <input
                v-model="fieldSearchQuery"
                type="text"
                placeholder="Tìm field..."
                class="input input-xs input-bordered w-full font-mono bg-base-100"
                @keydown.escape="showFieldDropdown = false"
              />
              <div class="flex items-center justify-between border-b border-base-content/10 pb-1.5 text-[11px]">
                <button type="button" class="link link-primary no-underline hover:underline" @click="selectAllUplinkFields">Chọn tất cả</button>
                <button type="button" class="link link-hover text-base-content/70 no-underline hover:underline" @click="clearAllUplinkFields">Bỏ chọn</button>
              </div>
              <div class="max-h-60 overflow-y-auto space-y-1 pr-1">
                <label
                  v-for="field in filteredUplinkFieldKeys"
                  :key="field"
                  class="flex items-center gap-2 px-1.5 py-1 rounded hover:bg-base-200 cursor-pointer font-mono text-xs"
                >
                  <input
                    type="checkbox"
                    class="checkbox checkbox-xs checkbox-primary"
                    :checked="isUplinkFieldSelected(field)"
                    @change="toggleUplinkField(field)"
                  />
                  <span class="truncate">{{ field }}</span>
                </label>
                <div v-if="filteredUplinkFieldKeys.length === 0" class="py-2 text-center text-xs text-base-content/50 italic">
                  Không có field phù hợp.
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Thanh cuộn ngang phía trên đồng bộ với Tabulator -->
        <div
          v-show="topScrollWidth > 0"
          ref="topScrollBarRef"
          class="w-full overflow-x-auto overflow-y-hidden h-3.5"
          @scroll="onTopScrollBarScroll"
        >
          <div :style="{ width: topScrollWidth + 'px', height: '1px' }" />
        </div>
        <div class="w-full overflow-x-auto max-h-[550px]">
          <div ref="uplinkTableEl" class="w-full" />
        </div>
      </section>
    </div>
    <!-- Delete confirmation -->
    <dialog class="modal" :open="deleteDialogVisible">
      <div class="modal-box max-w-md">
        <h3 class="font-bold text-base">Xóa thiết bị</h3>
        <p class="text-sm mt-2">Gõ <code class="font-mono font-bold">OK</code> để xóa thiết bị này.</p>
        <input v-model="deleteConfirmation" class="input input-sm input-bordered w-full mt-3 font-mono" placeholder="OK" @keyup.enter="confirmDeleteDevice" />
        <div class="modal-action">
          <button type="button" class="btn btn-sm" @click="deleteDialogVisible = false">Hủy</button>
          <button type="button" class="btn btn-sm btn-error" :disabled="deleteConfirmation !== 'OK' || deletingDevice" @click="confirmDeleteDevice">Xóa</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button @click="deleteDialogVisible = false">Đóng</button></form>
    </dialog>

    <!-- Edit configuration confirmation -->
    <dialog class="modal" :open="editDialogVisible">
      <div class="modal-box max-w-md space-y-3">
        <h3 class="font-bold text-base">Chỉnh sửa thiết bị</h3>
        <div class="form-control"><label class="label py-1"><span class="label-text text-xs">Item Code</span></label><input v-model="editForm.itemCode" class="input input-sm input-bordered font-mono" /></div>
        <div class="form-control"><label class="label py-1"><span class="label-text text-xs">Firmware</span></label><input v-model="editForm.fwVersion" class="input input-sm input-bordered font-mono" /></div>
        <div class="form-control"><label class="label py-1"><span class="label-text text-xs">Region</span></label><input v-model="editForm.regionCode" class="input input-sm input-bordered font-mono" /></div>
        <div class="form-control"><label class="label py-1"><span class="label-text text-xs">Class</span></label><input v-model="editForm.deviceClass" class="input input-sm input-bordered font-mono" /></div>
        <div class="modal-action">
          <button type="button" class="btn btn-sm" @click="editDialogVisible = false">Hủy</button>
          <button type="button" class="btn btn-sm btn-primary" @click="requestApplyEdit">Apply</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button @click="editDialogVisible = false">Đóng</button></form>
    </dialog>

    <dialog class="modal" :open="editConfirmVisible">
      <div class="modal-box max-w-md">
        <h3 class="font-bold text-base">Xác nhận thay đổi</h3>
        <p class="text-sm mt-2">Bạn có chắc chắn thực hiện thay đổi không?</p>
        <div class="modal-action">
          <button type="button" class="btn btn-sm" @click="editConfirmVisible = false">Hủy</button>
          <button type="button" class="btn btn-sm btn-primary" :disabled="savingEdit" @click="confirmApplyEdit">Xác nhận</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button @click="editConfirmVisible = false">Đóng</button></form>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Cpu,
  Plus,
  Activity,
  List,
  Info,
  Radio,
  Wifi,
  Cable,
  Server,
  Check,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  XCircle,
  RefreshCw,
  Pencil,
  Trash2,
  Monitor,
  Search,
  Copy,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Play,
  AlertTriangle,
  Calendar,
  RotateCcw,
} from 'lucide-vue-next';
import { httpClient } from '@/api/client';
import { TabulatorFull as Tabulator } from 'tabulator-tables';
import type { ColumnDefinition } from 'tabulator-tables';
import { cyberToast } from '@/services/cyberToast';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const activeTab = ref<'register' | 'troubleshoot' | 'devices'>('register');
const currentStep = ref(1);
const showRegisterTable = ref(false);

// Region Options (Thanh ghi 317 DEC, uint16, length 1)
const REGION_OPTIONS = [
  { val: 1, label: '1: AS923-1' },
  { val: 2, label: '2: KR920' },
  { val: 3, label: '3: AU915' },
  { val: 4, label: '4: US915' },
  { val: 5, label: '5: EU868' },
  { val: 6, label: '6: IN865' },
  { val: 7, label: '7: RU864' },
  { val: 8, label: '8: AS923-2' },
  { val: 9, label: '9: AS923-3' },
  { val: 10, label: '10: AS923-1 Japan' },
];

// Class Options (Thanh ghi 306 DEC, uint16, length 1)
const CLASS_OPTIONS = [
  { val: 0, label: '0: Class A' },
  { val: 2, label: '2: Class C' },
];

const regionContainerRef = ref<HTMLElement | null>(null);
const showRegionDropdown = ref(false);

const classContainerRef = ref<HTMLElement | null>(null);
const showClassDropdown = ref(false);

const form = reactive({
  deviceName: '',
  connectivity: 'LoRaWAN',
  selectedRegionVal: 1,
  selectedClassVal: 0,
  devEui: '',
  appEui: '',
  appKey: '',
  fwVersion: '',
  hwVersion: '',
  itemCode: '',
  serialNumber: '',
  serverId: '',
  regionCode: '1: AS923-1',
  deviceClass: '0: Class A',
});

const filteredRegions = computed(() => {
  if (!form.regionCode?.trim()) return REGION_OPTIONS;
  const kw = form.regionCode.toLowerCase().trim();
  return REGION_OPTIONS.filter((r) => r.label.toLowerCase().includes(kw));
});

const onRegionInput = () => {
  showRegionDropdown.value = true;
  const kw = form.regionCode?.toLowerCase().trim() || '';
  const match = REGION_OPTIONS.find(
    (r) => r.label.toLowerCase() === kw || String(r.val) === kw
  );
  if (match) {
    form.selectedRegionVal = match.val;
  }
};

const selectRegion = (reg: { val: number; label: string }) => {
  form.selectedRegionVal = reg.val;
  form.regionCode = reg.label;
  showRegionDropdown.value = false;
};

const filteredClasses = computed(() => {
  if (!form.deviceClass?.trim()) return CLASS_OPTIONS;
  const kw = form.deviceClass.toLowerCase().trim();
  return CLASS_OPTIONS.filter((c) => c.label.toLowerCase().includes(kw));
});

const onClassInput = () => {
  showClassDropdown.value = true;
  const kw = form.deviceClass?.toLowerCase().trim() || '';
  const match = CLASS_OPTIONS.find(
    (c) => c.label.toLowerCase() === kw || String(c.val) === kw
  );
  if (match) {
    form.selectedClassVal = match.val;
  }
};

const selectClass = (cls: { val: number; label: string }) => {
  form.selectedClassVal = cls.val;
  form.deviceClass = cls.label;
  showClassDropdown.value = false;
};

const currentRegionLabel = computed(() => {
  const r = REGION_OPTIONS.find((item) => item.val === form.selectedRegionVal);
  return r ? r.label : (form.regionCode || '1: AS923-1');
});

const currentClassLabel = computed(() => {
  const c = CLASS_OPTIONS.find((item) => item.val === form.selectedClassVal);
  return c ? c.label : (form.deviceClass || '0: Class A');
});

// Reject spaces in Device Name
const handleDeviceNameKeydown = (e: KeyboardEvent) => {
  if (e.key === ' ' || e.code === 'Space') {
    e.preventDefault();
  }
};

const handleDeviceNameInput = () => {
  form.deviceName = form.deviceName.replace(/\s+/g, '');
};

// Decoder item codes combobox & search
const decoderItemCodes = ref<string[]>([]);
const showItemDropdown = ref(false);
const itemContainerRef = ref<HTMLElement | null>(null);

const filteredItemCodes = computed(() => {
  if (!form.itemCode?.trim()) return decoderItemCodes.value;
  const kw = form.itemCode.trim().toUpperCase();
  return decoderItemCodes.value.filter((code) => code.toUpperCase().includes(kw));
});

const onItemCodeInput = () => {
  form.itemCode = (form.itemCode || '').toUpperCase();
  showItemDropdown.value = true;
};

const selectItemCode = (code: string) => {
  form.itemCode = code.toUpperCase();
  showItemDropdown.value = false;
};

const loadDecoderSkus = async () => {
  try {
    const res = await fetch('/api/plugins/decoder/skus');
    if (res.ok) {
      const result = await res.json();
      if (Array.isArray(result?.data)) {
        const set = new Set<string>();
        result.data.forEach((item: any) => {
          const c = item.itemCode || item.sku;
          if (c) set.add(String(c).toUpperCase());
        });
        decoderItemCodes.value = Array.from(set).sort();
      }
    }
  } catch {}
};

// Modbus Serial Communication & CRC16
function calcModbusCRC16(buf: number[]): number {
  let crc = 0xffff;
  for (let pos = 0; pos < buf.length; pos++) {
    crc ^= buf[pos];
    for (let i = 8; i !== 0; i--) {
      if ((crc & 0x0001) !== 0) crc = (crc >> 1) ^ 0xa001;
      else crc = crc >> 1;
    }
  }
  return crc;
}

function bytesToString(bytes: number[]): string {
  return String.fromCharCode(...bytes.filter((b) => b >= 32 && b <= 126)).trim();
}

function bytesToHex(bytes: number[]): string {
  return bytes.map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

const isOperatingCable = ref(false);
const statusMessage = ref('');
const opProgress = ref(0);
const mismatchError = ref('');
const readCompleted = ref(false);

async function writeSingleRegisterFC16(slave: number, reg: number, val: number, timeoutMs = 4000): Promise<void> {
  if (!activePort?.writable || !activePort?.readable) throw new Error('Cổng Serial chưa sẵn sàng');
  const frame = [
    slave & 0xff,
    0x10,
    (reg >> 8) & 0xff,
    reg & 0xff,
    0x00,
    0x01,
    0x02,
    (val >> 8) & 0xff,
    val & 0xff,
  ];
  const crc = calcModbusCRC16(frame);
  frame.push(crc & 0xff, (crc >> 8) & 0xff);

  const writer = activePort.writable.getWriter();
  try {
    await writer.write(new Uint8Array(frame));
  } finally {
    try { writer.releaseLock(); } catch {}
  }

  const reader = activePort.readable.getReader();
  const rxBuffer: number[] = [];
  const timer = setTimeout(() => { void reader.cancel().catch(() => {}); }, timeoutMs);
  try {
    while (rxBuffer.length < 8) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) rxBuffer.push(...Array.from(value as number[]));
    }
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
  // MCU có thể không phản hồi FC16 khi đang ghi flash; FC03 bên dưới mới là xác nhận cuối.
  if (rxBuffer.length < 8) {
    console.warn(`[RD Testing] Không nhận ACK FC16 tại ${reg}; sẽ đọc lại FC03 để xác thực`);
    return;
  }
  if (rxBuffer[0] !== slave || rxBuffer[1] !== 0x10 ||
      rxBuffer[2] !== (reg >> 8) || rxBuffer[3] !== (reg & 0xff) ||
      rxBuffer[4] !== 0 || rxBuffer[5] !== 1 ||
      calcModbusCRC16(rxBuffer.slice(0, 6)) !== (rxBuffer[6] | (rxBuffer[7] << 8))) {
    throw new Error(`Phản hồi ghi thanh ghi ${reg} không hợp lệ`);
  }
}

async function readModbusRaw(slave: number, fc: number, startReg: number, numRegs: number, timeoutMs = 2500): Promise<number[]> {
  if (!activePort?.writable || !activePort?.readable) throw new Error('Cổng Serial chưa sẵn sàng');
  const frame = [
    slave & 0xff,
    fc & 0xff,
    (startReg >> 8) & 0xff,
    startReg & 0xff,
    (numRegs >> 8) & 0xff,
    numRegs & 0xff,
  ];
  const crc = calcModbusCRC16(frame);
  frame.push(crc & 0xff, (crc >> 8) & 0xff);

  const writer = activePort.writable.getWriter();
  try {
    await writer.write(new Uint8Array(frame));
  } finally {
    try { writer.releaseLock(); } catch {}
  }

  const reader = activePort.readable.getReader();
  const expectedBytes = 5 + numRegs * 2;
  const rxBuffer: number[] = [];
  const timer = setTimeout(() => { void reader.cancel().catch(() => {}); }, timeoutMs);
  try {
    while (rxBuffer.length < expectedBytes) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) rxBuffer.push(...Array.from(value as number[]));
      if (rxBuffer.length >= 5 && rxBuffer[1] === (fc | 0x80)) break;
    }
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }

  if (rxBuffer.length !== expectedBytes || rxBuffer[0] !== slave || rxBuffer[1] !== fc ||
      rxBuffer[2] !== numRegs * 2 ||
      calcModbusCRC16(rxBuffer.slice(0, -2)) !==
        (rxBuffer[expectedBytes - 2] | (rxBuffer[expectedBytes - 1] << 8))) {
    throw new Error(`Đọc thanh ghi ${startReg} không hợp lệ hoặc hết thời gian chờ`);
  }
  return rxBuffer.slice(3, 3 + numRegs * 2);
}

// Ghi preconfig Region + Class, sau đó đọc lại toàn bộ thanh ghi
const runPreconfigAndRead = async () => {
  if (!serialConnected.value) {
    cyberToast.warning('Vui lòng kết nối cổng COM trước.');
    return;
  }
  isOperatingCable.value = true;
  readCompleted.value = false;
  form.devEui = '';
  form.appEui = '';
  form.appKey = '';
  form.fwVersion = '';
  form.hwVersion = '';
  mismatchError.value = '';
  statusMessage.value = 'Bắt đầu quá trình Preconfig & Đọc thiết bị...';
  opProgress.value = 10;

  try {
    const slave = 1;

    // 1. Ghi Preconfig REGION (Reg 317, uint16, length 1)
    statusMessage.value = `Ghi Preconfig REGION = ${form.selectedRegionVal} (Reg 317)...`;
    opProgress.value = 25;
    await writeSingleRegisterFC16(slave, 317, form.selectedRegionVal, 8000);
    await new Promise((r) => setTimeout(r, 3500));

    // 2. Ghi Preconfig CLASS (Reg 306, uint16, length 1)
    statusMessage.value = `Ghi Preconfig CLASS = ${form.selectedClassVal} (Reg 306)...`;
    opProgress.value = 45;
    await writeSingleRegisterFC16(slave, 306, form.selectedClassVal, 8000);
    await new Promise((r) => setTimeout(r, 3500));

    // 3. Đọc xác thực lại REGION & CLASS đã ghi
    statusMessage.value = 'Xác thực thanh ghi Region & Class sau ghi...';
    opProgress.value = 60;
    const readRegBytes = await readModbusRaw(slave, 3, 317, 1, 2500);
    const readRegionVal = ((readRegBytes[0] & 0xff) << 8) | (readRegBytes[1] & 0xff);

    const readClsBytes = await readModbusRaw(slave, 3, 306, 1, 2500);
    const readClassVal = ((readClsBytes[0] & 0xff) << 8) | (readClsBytes[1] & 0xff);

    if (readRegionVal !== form.selectedRegionVal || readClassVal !== form.selectedClassVal) {
      mismatchError.value = `LỖI XÁC THỰC: Đọc lại không khớp cấu hình đã chọn (Region: ${readRegionVal} != ${form.selectedRegionVal}, Class: ${readClassVal} != ${form.selectedClassVal}). Không cho phép đăng ký!`;
      throw new Error(mismatchError.value);
    }

    // 4. Đọc các thanh ghi cần lưu sau khi preconfig được xác thực
    statusMessage.value = 'Đang đọc thông số thiết bị...';
    opProgress.value = 80;

    // Bắt buộc đọc đủ dữ liệu cần đăng ký; không tạo giá trị giả khi UART lỗi
    const bFwVer = await readModbusRaw(slave, 3, 5, 4, 1500);
    const bHwVer = await readModbusRaw(slave, 3, 9, 2, 1500);
    const bDevEui = await readModbusRaw(slave, 3, 27, 4, 1500);
    const bAppEui = form.connectivity === 'LoRaWAN' ? await readModbusRaw(slave, 3, 31, 4, 1500) : [];
    const bAppKey = form.connectivity === 'LoRaWAN' ? await readModbusRaw(slave, 3, 35, 8, 1500) : [];
    const bSn = await readModbusRaw(slave, 3, 259, 9, 1500).catch(() => []);
    const bItem = await readModbusRaw(slave, 3, 386, 14, 1500).catch(() => []);

    const fwVersion = bytesToString(bFwVer);
    const hwVersion = bytesToString(bHwVer);
    const devEui = bytesToHex(bDevEui);
    const appEui = bytesToHex(bAppEui);
    const appKey = bytesToHex(bAppKey);
    if (!fwVersion || !hwVersion || !/^[0-9A-F]{16}$/.test(devEui) ||
        (form.connectivity === 'LoRaWAN' &&
          (!/^[0-9A-F]{16}$/.test(appEui) || !/^[0-9A-F]{32}$/.test(appKey)))) {
      throw new Error('Không đọc đủ thông số bắt buộc từ thiết bị.');
    }
    form.fwVersion = fwVersion;
    form.hwVersion = hwVersion;
    form.devEui = devEui;
    form.appEui = appEui;
    form.appKey = appKey;
    if (bSn.length > 0) form.serialNumber = bytesToString(bSn);
    if (bItem.length > 0 && !form.itemCode) form.itemCode = bytesToString(bItem);

    readCompleted.value = true;
    opProgress.value = 100;
    statusMessage.value = '';
    cyberToast.success('Preconfig & Đọc thiết bị thành công!');
  } catch (err: any) {
    statusMessage.value = `Lỗi: ${err.message}`;
    cyberToast.error(err.message || 'Lỗi thao tác cáp');
  } finally {
    isOperatingCable.value = false;
  }
};

const RD_TABS = ['register', 'devices', 'troubleshoot'] as const;
type RdTab = typeof RD_TABS[number];

function applyRouteTab(tab: unknown) {
  if (typeof tab !== 'string' || !RD_TABS.includes(tab as RdTab)) return;
  if (tab !== 'troubleshoot' && uplinkTable) {
    uplinkTable.destroy();
    uplinkTable = null;
  }
  activeTab.value = tab as RdTab;
  if (tab === 'devices') loadDevices();
  if (tab === 'troubleshoot') {
    if (selectorDevices.value.length === 0) loadSelectorDevices();
    nextTick().then(() => {
      ensureUplinkTable();
      if (troubleshootEui.value.trim()) {
        loadUplinks();
      }
    });
  }
}

function selectTab(tab: RdTab) {
  if (route.query.tab === tab) {
    applyRouteTab(tab);
    return;
  }
  router.replace({ query: { ...route.query, tab } });
}

watch(() => route.query.tab, applyRouteTab);

function goToDevicePayload(devEui?: string) {
  if (devEui) {
    router.push({ path: '/plugins/device-payload', query: { devEui } });
  } else {
    router.push('/plugins/device-payload');
  }
}

function copyText(val: string) {
  if (!val) return;
  navigator.clipboard?.writeText(val);
  cyberToast.info(`Đã sao chép: ${val}`);
}

// Serial Port Handlers
const serialConnected = ref(false);
const serialPortName = ref('');
let activePort: any = null;

const connectSerial = async () => {
  if (!('serial' in navigator)) {
    cyberToast.warning('Trình duyệt không hỗ trợ Web Serial.');
    return;
  }
  try {
    const port = await (navigator as any).serial.requestPort();
    await port.open({ baudRate: 9600 });
    activePort = port;
    serialConnected.value = true;
    serialPortName.value = 'COM Port (Connected)';
    cyberToast.success('Đã kết nối cáp Serial thành công!');
  } catch (err: any) {
    if (err.name !== 'NotFoundError') {
      cyberToast.error(`Lỗi kết nối cáp Serial: ${err.message}`);
    }
  }
};

const disconnectSerial = async () => {
  if (activePort) {
    try {
      await activePort.close();
    } catch {}
    activePort = null;
  }
  serialConnected.value = false;
  serialPortName.value = '';
  cyberToast.info('Đã ngắt kết nối cổng Serial');
};

// Network Servers with configured default Testing Unit application
const serverList = ref<any[]>([]);
const loadingServers = ref(false);

const loadServers = async () => {
  loadingServers.value = true;
  try {
    const res: any = await httpClient.get('/plugins/lorawan-chirpstack/servers');
    const raw = res?.data || res;
    const servers = Array.isArray(raw) ? raw : (raw.items || []);
    serverList.value = servers.filter((s: any) => s.status !== 'offline' && !!(s.applicationId || s.application_id));
    if (!serverList.value.some((s) => s.id === form.serverId)) {
      form.serverId = serverList.value[0]?.id || '';
    }
  } catch (err: any) {
    console.debug('[RdTestingView] Load servers failed:', err.message);
    serverList.value = [];
    form.serverId = '';
    cyberToast.error('Không tải được danh sách Network Server');
  } finally {
    loadingServers.value = false;
  }
};

// Registration Submission
const registering = ref(false);
const registrationSuccess = ref(false);
const registrationMessage = ref('');
const registrationError = ref('');

const submitRegistration = async () => {
  if (mismatchError.value) {
    registrationSuccess.value = false;
    registrationError.value = 'Thông tin thiết bị không khớp với cấu hình đã đăng ký. Từ chối đăng ký!';
    currentStep.value = 3;
    cyberToast.error(registrationError.value);
    return;
  }
  if (!form.deviceName.trim()) {
    cyberToast.warning('Vui lòng nhập tên thiết bị');
    currentStep.value = 1;
    return;
  }
  if (!readCompleted.value || !form.devEui || !form.fwVersion) {
    cyberToast.warning('Cần đọc và xác thực thiết bị qua cáp ở bước 2');
    currentStep.value = 2;
    return;
  }

  if (form.connectivity === 'LoRaWAN' && !serverList.value.some((s) => s.id === form.serverId)) {
    registrationSuccess.value = false;
    registrationError.value = 'Chọn Network Server có Application Testing Unit mặc định';
    currentStep.value = 3;
    cyberToast.error(registrationError.value);
    return;
  }
  registering.value = true;
  registrationSuccess.value = false;
  registrationError.value = '';
  try {
    const payload = {
      deviceName: form.deviceName.trim(),
      connectivity: form.connectivity,
      devEui: form.devEui.trim(),
      appEui: form.appEui.trim() || undefined,
      appKey: form.appKey.trim() || undefined,
      fwVersion: form.fwVersion.trim(),
      hwVersion: form.hwVersion.trim() || undefined,
      itemCode: form.itemCode.trim() || undefined,
      serialNumber: form.serialNumber.trim() || undefined,
      regionCode: currentRegionLabel.value,
      deviceClass: currentClassLabel.value,
      registeredBy: authStore.user?.username || 'tester',
      serverId: form.connectivity === 'LoRaWAN' ? form.serverId : undefined,
    };

    await httpClient.post('/plugins/rd-testing/register-device-flow', payload);

    registrationSuccess.value = true;
    registrationError.value = '';
    registrationMessage.value = 'Thiết bị đã được đăng ký thành công!';
    currentStep.value = 3;
    cyberToast.success('Đăng ký thiết bị R&D thành công!');
    await Promise.all([loadDevices(1), loadSelectorDevices()]);
  } catch (err: any) {
    const msg = err.response?.data?.message || err.message || 'Lỗi khi đăng ký thiết bị R&D';
    registrationSuccess.value = false;
    registrationError.value = msg;
    currentStep.value = 3;
    cyberToast.error(`Lỗi đăng ký: ${msg}`);
  } finally {
    registering.value = false;
  }
};

function resetForm() {
  currentStep.value = 1;
  readCompleted.value = false;
  statusMessage.value = '';
  mismatchError.value = '';
  showRegisterTable.value = false;
  registrationSuccess.value = false;
  registrationMessage.value = '';
  registrationError.value = '';
  form.deviceName = '';
  form.devEui = '';
  form.appEui = '';
  form.appKey = '';
  form.serialNumber = '';
  form.fwVersion = '';
  form.hwVersion = '';
  form.itemCode = '';
}

// Devices List
const devices = ref<any[]>([]);
const selectorDevices = ref<any[]>([]);
const totalDevices = ref(0);
const totalPages = ref(1);
const loadingDevices = ref(false);
const refreshingDeviceId = ref('');
const deleteDialogVisible = ref(false);
const deleteConfirmation = ref('');
const deletingDevice = ref(false);
const devicePendingDelete = ref<any>(null);
const editDialogVisible = ref(false);
const editConfirmVisible = ref(false);
const savingEdit = ref(false);
const devicePendingEdit = ref<any>(null);
const editForm = reactive({ itemCode: '', fwVersion: '', regionCode: '', deviceClass: '' });

const devicesFilter = reactive({
  page: 1,
  limit: 20,
  connectivity: '',
  q: '',
});

const loadDevices = async (page = 1) => {
  devicesFilter.page = page;
  loadingDevices.value = true;
  try {
    const params: any = {
      page: devicesFilter.page,
      limit: devicesFilter.limit,
    };
    if (devicesFilter.connectivity) params.connectivity = devicesFilter.connectivity;
    if (devicesFilter.q.trim()) params.q = devicesFilter.q.trim();

    const res: any = await httpClient.get('/plugins/rd-testing/devices', { params });
    const result = res && typeof res === 'object' && 'success' in res ? res : (res?.data || res);
    devices.value = Array.isArray(result?.data) ? result.data : (Array.isArray(result) ? result : []);
    totalDevices.value = result?.total ?? devices.value.length;
    totalPages.value = result?.totalPages || Math.ceil(totalDevices.value / devicesFilter.limit) || 1;
  } catch (err: any) {
    console.debug('[RdTestingView] Load devices failed:', err.message);
  } finally {
    loadingDevices.value = false;
  }
};

const loadSelectorDevices = async () => {
  try {
    const res: any = await httpClient.get('/plugins/rd-testing/devices', { params: { page: 1, limit: 100 } });
    const result = res && typeof res === 'object' && 'success' in res ? res : (res?.data || res);
    selectorDevices.value = Array.isArray(result?.data) ? result.data : (Array.isArray(result) ? result : []);
  } catch (err: any) {
    console.debug('[RdTestingView] Load selector devices failed:', err.message);
  }
};

const deviceStatusClass = (status?: string) => {
  const value = String(status || '').toUpperCase();
  if (value === 'ACTIVE') return 'badge-success';
  if (value === 'DISABLED' || value === 'NOT_FOUND') return 'badge-error';
  return 'badge-ghost';
};

const refreshDeviceStatus = async (device: any) => {
  refreshingDeviceId.value = device.id;
  try {
    const res: any = await httpClient.post(`/plugins/rd-testing/devices/${device.id}/refresh-status`);
    const data = res?.data || res;
    device.networkStatus = data?.data?.networkStatus || data?.networkStatus || device.status;
    device.status = device.networkStatus;
    cyberToast.success('Đã đồng bộ trạng thái thiết bị');
  } catch (err: any) {
    cyberToast.error(err.response?.data?.message || err.message || 'Không thể đồng bộ trạng thái');
  } finally {
    refreshingDeviceId.value = '';
  }
};

const openDeleteDevice = (device: any) => {
  devicePendingDelete.value = device;
  deleteConfirmation.value = '';
  deleteDialogVisible.value = true;
};

const confirmDeleteDevice = async () => {
  if (deleteConfirmation.value !== 'OK' || !devicePendingDelete.value) return;
  deletingDevice.value = true;
  try {
    const deletedDevEui = devicePendingDelete.value.devEui || devicePendingDelete.value.dev_eui;
    const selectedDeletedDevice = deletedDevEui && troubleshootEui.value.toLowerCase() === String(deletedDevEui).toLowerCase();
    const res: any = await httpClient.delete(`/plugins/rd-testing/devices/${devicePendingDelete.value.id}`);
    const result = res && typeof res === 'object' && 'success' in res ? res : (res?.data || res);
    deleteDialogVisible.value = false;
    cyberToast.success(result?.message || 'Đã xóa thiết bị');
    if (selectedDeletedDevice) {
      clearUplinkData();
    }
    await Promise.all([loadDevices(devicesFilter.page), loadSelectorDevices()]);
  } catch (err: any) {
    cyberToast.error(err.response?.data?.message || err.message || 'Không thể xóa thiết bị');
  } finally {
    deletingDevice.value = false;
  }
};

const openEditDevice = (device: any) => {
  devicePendingEdit.value = device;
  editForm.itemCode = device.itemCode || '';
  editForm.fwVersion = device.fwVersion || '';
  editForm.regionCode = device.regionCode || '';
  editForm.deviceClass = device.deviceClass || '';
  editDialogVisible.value = true;
};

const requestApplyEdit = () => {
  if (!devicePendingEdit.value) return;
  editDialogVisible.value = false;
  editConfirmVisible.value = true;
};

const confirmApplyEdit = async () => {
  if (!devicePendingEdit.value) return;
  savingEdit.value = true;
  try {
    await httpClient.put(`/plugins/rd-testing/devices/${devicePendingEdit.value.id}`, { ...editForm });
    editConfirmVisible.value = false;
    cyberToast.success('Đã cập nhật thiết bị');
    await loadDevices(devicesFilter.page);
  } catch (err: any) {
    cyberToast.error(err.response?.data?.message || err.message || 'Không thể cập nhật thiết bị');
  } finally {
    savingEdit.value = false;
  }
};

// Troubleshoot Uplinks
const uplinks = ref<any[]>([]);
const troubleshootEui = ref('');
const deviceSearchQuery = ref('');
const showDeviceDropdown = ref(false);
const devicePickerRef = ref<HTMLElement | null>(null);
const highlightedDeviceIndex = ref(-1);
const uplinkStart = ref('');
const uplinkEnd = ref('');
const uplinkPage = ref(1);
const uplinkTotal = ref(0);
const uplinkTotalPages = ref(1);
const uplinkError = ref('');
const uplinkDateError = ref('');
const uplinkTableEl = ref<HTMLElement | null>(null);
const loadingUplinks = ref(false);
const loadingMoreUplinks = ref(false);
const hasQueriedUplinks = ref(false);
const activeQueryEndIso = ref<string | null>(null);
const showFieldDropdown = ref(false);
const fieldSearchQuery = ref('');
const fieldPickerRef = ref<HTMLElement | null>(null);
const deselectedUplinkFields = ref<Set<string>>(new Set());
const topScrollBarRef = ref<HTMLElement | null>(null);
const topScrollWidth = ref(0);
let syncingHorizontalScroll = false;
let uplinkTable: Tabulator | null = null;

const RF_UPLINK_FIELDS = ['FCNT', 'RSSI', 'SNR', 'FREQ'] as const;

const decodedUplinkKeys = computed(() => {
  const rfSet = new Set<string>(RF_UPLINK_FIELDS);
  const seen = new Set<string>();
  for (const pkt of uplinks.value) {
    for (const key of Object.keys(pkt.decodedPayload || {})) {
      const upper = key.toUpperCase();
      if (!rfSet.has(upper)) {
        seen.add(key);
      }
    }
  }
  return Array.from(seen);
});

const allUplinkFieldKeys = computed(() => {
  if (uplinks.value.length === 0) return [];
  return [...RF_UPLINK_FIELDS, ...decodedUplinkKeys.value.map((k) => k.toUpperCase())];
});

const visibleUplinkFieldKeys = computed(() =>
  allUplinkFieldKeys.value.filter((f) => !deselectedUplinkFields.value.has(f))
);

const filteredUplinkFieldKeys = computed(() => {
  const kw = fieldSearchQuery.value.trim().toLowerCase();
  if (!kw) return allUplinkFieldKeys.value;
  return allUplinkFieldKeys.value.filter((f) => f.toLowerCase().includes(kw));
});

function isUplinkFieldSelected(field: string) {
  return !deselectedUplinkFields.value.has(field);
}

function toggleUplinkField(field: string) {
  const next = new Set(deselectedUplinkFields.value);
  if (next.has(field)) next.delete(field);
  else next.add(field);
  deselectedUplinkFields.value = next;
  refreshUplinkColumnsOnly();
}

function selectAllUplinkFields() {
  const next = new Set(deselectedUplinkFields.value);
  for (const f of filteredUplinkFieldKeys.value) {
    next.delete(f);
  }
  deselectedUplinkFields.value = next;
  refreshUplinkColumnsOnly();
}

function clearAllUplinkFields() {
  const next = new Set(deselectedUplinkFields.value);
  for (const f of filteredUplinkFieldKeys.value) {
    next.add(f);
  }
  deselectedUplinkFields.value = next;
  refreshUplinkColumnsOnly();
}

const filteredSelectorDevices = computed(() => {
  const kw = deviceSearchQuery.value.trim().toLowerCase();
  if (!kw) return selectorDevices.value;
  return selectorDevices.value.filter((device) => {
    const name = String(device.deviceName || device.name || '').toLowerCase();
    const eui = String(device.devEui || '').toLowerCase();
    const itemCode = String(device.itemCode || device.item_code || '').toLowerCase();
    return name.includes(kw) || eui.includes(kw) || itemCode.includes(kw) || `${name} · ${eui}`.includes(kw);
  });
});

const selectedTroubleshootDevice = computed(() => {
  const target = troubleshootEui.value.trim().toLowerCase();
  if (!target) return null;
  return selectorDevices.value.find((d) => String(d.devEui || '').toLowerCase() === target) || null;
});

function resolveNetworkServerLabel(device: any): string {
  if (!device) return '—';
  const direct =
    device.serverName ||
    device.networkServerName ||
    device.networkServer ||
    (typeof device.server === 'string' ? device.server : device.server?.name || device.server?.serverName);
  if (direct) return direct;
  const sid = device.serverId ?? (typeof device.server === 'object' ? device.server?.id : undefined);
  if (sid) {
    const srv = serverList.value.find((s) => s.id === sid);
    if (srv) return srv.name || srv.serverName || srv.id;
    return String(sid);
  }
  return device.connectivity || '—';
}

function formatDeviceLabel(device: any) {
  const name = device.deviceName || device.name || '';
  return name ? `${name} · ${device.devEui}` : String(device.devEui || '');
}

function openDeviceDropdown() {
  showDeviceDropdown.value = true;
  highlightedDeviceIndex.value = -1;
}

function onDeviceSearchInput() {
  showDeviceDropdown.value = true;
  highlightedDeviceIndex.value = -1;
  const kw = deviceSearchQuery.value.trim().toLowerCase();
  if (!kw) {
    troubleshootEui.value = '';
    return;
  }
  const exact = selectorDevices.value.find(
    (d) => String(d.devEui || '').toLowerCase() === kw || formatDeviceLabel(d).toLowerCase() === kw
  );
  troubleshootEui.value = exact ? exact.devEui : '';
}

function selectTroubleshootDevice(device: any) {
  troubleshootEui.value = device.devEui;
  deviceSearchQuery.value = formatDeviceLabel(device);
  showDeviceDropdown.value = false;
  highlightedDeviceIndex.value = -1;
  uplinkError.value = '';
}

function moveDeviceHighlight(delta: number) {
  if (!showDeviceDropdown.value) {
    showDeviceDropdown.value = true;
  }
  const len = filteredSelectorDevices.value.length;
  if (len === 0) {
    highlightedDeviceIndex.value = -1;
    return;
  }
  const next = highlightedDeviceIndex.value + delta;
  if (next < 0) highlightedDeviceIndex.value = len - 1;
  else if (next >= len) highlightedDeviceIndex.value = 0;
  else highlightedDeviceIndex.value = next;
}

function selectHighlightedDevice() {
  if (!showDeviceDropdown.value) return;
  const list = filteredSelectorDevices.value;
  if (highlightedDeviceIndex.value >= 0 && highlightedDeviceIndex.value < list.length) {
    selectTroubleshootDevice(list[highlightedDeviceIndex.value]);
  } else if (list.length === 1) {
    selectTroubleshootDevice(list[0]);
  }
}

// Calendar + Time Picker state
const activeDatePicker = ref<'start' | 'end' | null>(null);
const startPickerRef = ref<HTMLElement | null>(null);
const endPickerRef = ref<HTMLElement | null>(null);
const pickerYear = ref(new Date().getFullYear());
const pickerMonth = ref(new Date().getMonth());
const pickerSelectedDay = ref<number | null>(null);
const pickerHour = ref<number>(0);
const pickerMinute = ref<number>(0);
const pickerSecond = ref<number>(0);

const pickerLeadingBlanks = computed(() => {
  const firstDay = new Date(pickerYear.value, pickerMonth.value, 1).getDay();
  return firstDay === 0 ? 6 : firstDay - 1;
});

const pickerDaysInMonth = computed(() => {
  return new Date(pickerYear.value, pickerMonth.value + 1, 0).getDate();
});

function openDatePicker(target: 'start' | 'end') {
  activeDatePicker.value = target;
  const raw = target === 'start' ? uplinkStart.value : uplinkEnd.value;
  const parsed = parseDisplayDateTime(raw);
  const base = parsed || new Date();
  pickerYear.value = base.getFullYear();
  pickerMonth.value = base.getMonth();
  pickerSelectedDay.value = parsed ? base.getDate() : base.getDate();
  if (parsed) {
    pickerHour.value = base.getHours();
    pickerMinute.value = base.getMinutes();
    pickerSecond.value = base.getSeconds();
  } else if (target === 'start') {
    pickerHour.value = 0;
    pickerMinute.value = 0;
    pickerSecond.value = 0;
  } else {
    pickerHour.value = 23;
    pickerMinute.value = 59;
    pickerSecond.value = 59;
  }
}

function toggleDatePicker(target: 'start' | 'end') {
  if (activeDatePicker.value === target) {
    activeDatePicker.value = null;
  } else {
    openDatePicker(target);
  }
}

function shiftPickerMonth(delta: number) {
  const next = new Date(pickerYear.value, pickerMonth.value + delta, 1);
  pickerYear.value = next.getFullYear();
  pickerMonth.value = next.getMonth();
  pickerSelectedDay.value = null;
}

function commitPickerValue(day: number) {
  const pad = (v: number) => String(v).padStart(2, '0');
  const h = Math.min(23, Math.max(0, Number(pickerHour.value) || 0));
  const m = Math.min(59, Math.max(0, Number(pickerMinute.value) || 0));
  const s = Math.min(59, Math.max(0, Number(pickerSecond.value) || 0));
  pickerHour.value = h;
  pickerMinute.value = m;
  pickerSecond.value = s;
  const formatted = `${pad(day)}-${pad(pickerMonth.value + 1)}-${pickerYear.value} ${pad(h)}:${pad(m)}:${pad(s)}`;
  if (activeDatePicker.value === 'start') {
    uplinkStart.value = formatted;
  } else if (activeDatePicker.value === 'end') {
    uplinkEnd.value = formatted;
  }
}

function selectPickerDay(day: number) {
  pickerSelectedDay.value = day;
  commitPickerValue(day);
}

function applyPickerTime() {
  const day = pickerSelectedDay.value || new Date().getDate();
  pickerSelectedDay.value = day;
  commitPickerValue(day);
}

function getBaseUplinkColumns(): ColumnDefinition[] {
  return [
    {
      title: 'Timestamp',
      field: 'createdAt',
      width: 210,
      minWidth: 180,
      frozen: true,
      formatter: (cell: any) => {
        const ts = formatTime(cell.getValue());
        const err = cell.getRow()?.getData()?.decodeError;
        if (!err) return ts;
        return `<span class="inline-flex items-center gap-1.5 font-mono text-error font-semibold">${ts} <span class="badge badge-error badge-xs">DECODE ERROR</span></span>`;
      },
    },
  ];
}

function buildUplinkColumns(): ColumnDefinition[] {
  const cols: ColumnDefinition[] = [...getBaseUplinkColumns()];
  for (const rfKey of RF_UPLINK_FIELDS) {
    if (deselectedUplinkFields.value.has(rfKey)) continue;
    cols.push({
      title: rfKey,
      field: `rf_${rfKey}`,
      minWidth: 90,
      formatter: (cell: any) => {
        const val = cell.getValue();
        return val == null || val === '' ? '' : String(val);
      },
    });
  }
  decodedUplinkKeys.value.forEach((rawKey, idx) => {
    const upper = rawKey.toUpperCase();
    if (deselectedUplinkFields.value.has(upper)) return;
    cols.push({
      title: upper,
      field: `decoded_${idx}`,
      minWidth: 110,
      formatter: (cell: any) => {
        const val = cell.getValue();
        if (val == null || val === '') return '';
        return typeof val === 'object' ? JSON.stringify(val) : String(val);
      },
    });
  });
  return cols;
}

function mapUplinksToRows(packets: any[]) {
  return packets.map((pkt) => {
    const row: Record<string, any> = {
      createdAt: pkt.createdAt,
      decodeError: pkt.decodeError || '',
      rf_FCNT: pkt.fCnt ?? '',
      rf_RSSI: pkt.rssi ?? '',
      rf_SNR: pkt.snr ?? '',
      rf_FREQ: pkt.frequency ?? '',
    };
    decodedUplinkKeys.value.forEach((key, idx) => {
      row[`decoded_${idx}`] = pkt.decodedPayload?.[key] ?? '';
    });
    return row;
  });
}

function syncTopScrollWidth() {
  const holder = uplinkTableEl.value?.querySelector('.tabulator-tableholder') as HTMLElement | null;
  if (!holder) {
    topScrollWidth.value = 0;
    return;
  }
  topScrollWidth.value = holder.scrollWidth > holder.clientWidth + 1 ? holder.scrollWidth : 0;
  if (topScrollBarRef.value && topScrollBarRef.value.scrollLeft !== holder.scrollLeft) {
    syncingHorizontalScroll = true;
    topScrollBarRef.value.scrollLeft = holder.scrollLeft;
    syncingHorizontalScroll = false;
  }
}

function onTopScrollBarScroll() {
  if (syncingHorizontalScroll) return;
  const holder = uplinkTableEl.value?.querySelector('.tabulator-tableholder') as HTMLElement | null;
  if (!holder || !topScrollBarRef.value) return;
  syncingHorizontalScroll = true;
  holder.scrollLeft = topScrollBarRef.value.scrollLeft;
  syncingHorizontalScroll = false;
}

function refreshUplinkColumnsOnly() {
  if (!uplinkTable) return;
  uplinkTable.setColumns(buildUplinkColumns());
  nextTick(() => {
    uplinkTable?.redraw(true);
    syncTopScrollWidth();
  });
}

function bindUplinkScrollListener() {
  const holder = uplinkTableEl.value?.querySelector('.tabulator-tableholder') as HTMLElement | null;
  if (!holder || holder.dataset.scrollBound) {
    syncTopScrollWidth();
    return;
  }
  holder.dataset.scrollBound = '1';
  holder.addEventListener('scroll', () => {
    if (!syncingHorizontalScroll && topScrollBarRef.value && topScrollBarRef.value.scrollLeft !== holder.scrollLeft) {
      syncingHorizontalScroll = true;
      topScrollBarRef.value.scrollLeft = holder.scrollLeft;
      syncingHorizontalScroll = false;
    }
    if (loadingUplinks.value || loadingMoreUplinks.value) return;
    if (uplinkPage.value >= uplinkTotalPages.value) return;
    if (holder.scrollTop + holder.clientHeight >= holder.scrollHeight - 80) {
      loadUplinks(uplinkPage.value + 1, true);
    }
  });
  syncTopScrollWidth();
}

function ensureUplinkTable(columns: ColumnDefinition[] = getBaseUplinkColumns(), rows: any[] = []) {
  if (uplinkTable && uplinkTable.element !== uplinkTableEl.value) {
    uplinkTable.destroy();
    uplinkTable = null;
  }
  if (uplinkTable) {
    uplinkTable.setColumns(columns);
    uplinkTable.setData(rows);
    nextTick(() => {
      uplinkTable?.redraw(true);
      bindUplinkScrollListener();
    });
  } else if (uplinkTableEl.value) {
    uplinkTable = new Tabulator(uplinkTableEl.value, {
      data: rows,
      columns,
      layout: 'fitData',
      height: '500px',
      placeholder: 'Chưa có dữ liệu. Vui lòng chọn thiết bị và nhấn Show Data.',
      rowFormatter: (row: any) => {
        const data = row.getData();
        const el = row.getElement();
        if (data?.decodeError) {
          el.style.backgroundColor = 'rgba(239, 68, 68, 0.16)';
          el.classList.add('text-error');
          el.setAttribute('title', `Decode Error: ${data.decodeError}`);
        } else {
          el.style.backgroundColor = '';
          el.classList.remove('text-error');
          el.removeAttribute('title');
        }
      },
    });
    nextTick(() => {
      uplinkTable?.redraw(true);
      bindUplinkScrollListener();
    });
  }
}

const clearUplinkData = () => {
  troubleshootEui.value = '';
  deviceSearchQuery.value = '';
  showDeviceDropdown.value = false;
  highlightedDeviceIndex.value = -1;
  uplinkStart.value = '';
  uplinkEnd.value = '';
  uplinks.value = [];
  uplinkTotal.value = 0;
  uplinkTotalPages.value = 1;
  uplinkPage.value = 1;
  uplinkError.value = '';
  uplinkDateError.value = '';
  hasQueriedUplinks.value = false;
  activeDatePicker.value = null;
  activeQueryEndIso.value = null;
  showFieldDropdown.value = false;
  fieldSearchQuery.value = '';
  deselectedUplinkFields.value = new Set();
  topScrollWidth.value = 0;
  ensureUplinkTable(getBaseUplinkColumns(), []);
};

const loadUplinks = async (page = 1, append = false) => {
  activeDatePicker.value = null;
  if (!append) {
    uplinkError.value = '';
    uplinkDateError.value = '';
    showFieldDropdown.value = false;
  }
  if (!troubleshootEui.value.trim()) {
    uplinkError.value = 'Vui lòng chọn thiết bị trước khi xem dữ liệu.';
    return;
  }
  const start = parseDisplayDateTime(uplinkStart.value);
  const end = parseDisplayDateTime(uplinkEnd.value);
  if ((uplinkStart.value.trim() && !start) || (uplinkEnd.value.trim() && !end)) {
    uplinkDateError.value = 'Use format DD-MM-YYYY HH:mm:ss.';
    return;
  }
  if (start && end && start > end) {
    uplinkDateError.value = 'Start time must be earlier than or equal to End time.';
    return;
  }
  if (!append) {
    activeQueryEndIso.value = end ? end.toISOString() : new Date().toISOString();
    hasQueriedUplinks.value = true;
    loadingUplinks.value = true;
  } else {
    loadingMoreUplinks.value = true;
  }
  try {
    const params: any = { limit: 100, page, devEui: troubleshootEui.value.trim() };
    if (start) params.startTime = start.toISOString();
    if (end) params.endTime = end.toISOString();
    else if (activeQueryEndIso.value) params.endTime = activeQueryEndIso.value;
    const res: any = await httpClient.get('/plugins/rd-testing/troubleshoot/uplinks', { params });
    const result = res && typeof res === 'object' && 'success' in res ? res : (res?.data || res);
    const batch = Array.isArray(result?.data) ? result.data : (Array.isArray(result) ? result : []);
    uplinkTotal.value = result?.total ?? (append ? uplinks.value.length + batch.length : batch.length);
    uplinkTotalPages.value = result?.totalPages || 1;
    uplinkPage.value = result?.page || page;

    if (append) {
      uplinks.value = [...uplinks.value, ...batch];
      const allRows = mapUplinksToRows(uplinks.value);
      if (uplinkTable) {
        const holder = uplinkTableEl.value?.querySelector('.tabulator-tableholder') as HTMLElement | null;
        const prevTop = holder?.scrollTop || 0;
        uplinkTable.setColumns(buildUplinkColumns());
        await uplinkTable.replaceData(allRows);
        if (holder) holder.scrollTop = prevTop;
      } else {
        ensureUplinkTable(buildUplinkColumns(), allRows);
      }
    } else {
      uplinks.value = batch;
      const columns = uplinks.value.length > 0 ? buildUplinkColumns() : getBaseUplinkColumns();
      const rows = mapUplinksToRows(uplinks.value);
      ensureUplinkTable(columns, rows);
    }
  } catch (err: any) {
    if (!append) {
      uplinkError.value = err.response?.data?.message || err.message || 'Không tải được uplinks.';
      uplinks.value = [];
      ensureUplinkTable(getBaseUplinkColumns(), []);
    }
  } finally {
    loadingUplinks.value = false;
    loadingMoreUplinks.value = false;
  }
};

function parseDisplayDateTime(value: string): Date | null {
  if (!value.trim()) return null;
  const match = /^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [, day, month, year, hour, minute, second] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
  if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day) || date.getHours() !== Number(hour) || date.getMinutes() !== Number(minute) || date.getSeconds() !== Number(second)) return null;
  return date;
}

function formatTime(ts: any) {
  if (!ts) return '—';
  try {
    const date = new Date(ts);
    if (Number.isNaN(date.getTime())) return String(ts);
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  } catch {
    return String(ts);
  }
}

const handleClickOutside = (e: MouseEvent) => {
  const target = e.target as Node;
  if (itemContainerRef.value && !itemContainerRef.value.contains(target)) {
    showItemDropdown.value = false;
  }
  if (regionContainerRef.value && !regionContainerRef.value.contains(target)) {
    showRegionDropdown.value = false;
  }
  if (classContainerRef.value && !classContainerRef.value.contains(target)) {
    showClassDropdown.value = false;
  }
  const inStartPicker = startPickerRef.value && startPickerRef.value.contains(target);
  const inEndPicker = endPickerRef.value && endPickerRef.value.contains(target);
  if (!inStartPicker && !inEndPicker) {
    activeDatePicker.value = null;
  }
  if (devicePickerRef.value && !devicePickerRef.value.contains(target)) {
    showDeviceDropdown.value = false;
  }
  if (fieldPickerRef.value && !fieldPickerRef.value.contains(target)) {
    showFieldDropdown.value = false;
  }
};

onMounted(() => {
  if (route.query.devEui) {
    troubleshootEui.value = String(route.query.devEui);
    deviceSearchQuery.value = String(route.query.devEui);
  }
  applyRouteTab(route.query.tab);
  loadServers();
  loadDevices();
  loadSelectorDevices();
  loadDecoderSkus();
  document.addEventListener('click', handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
  uplinkTable?.destroy();
  uplinkTable = null;
});
</script>

<style scoped>
.rd-testing-view {
  min-height: calc(100vh - 4.5rem);
}
</style>
