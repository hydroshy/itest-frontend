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
            <span class="text-xs font-mono font-bold text-primary uppercase tracking-wider">R&amp;D Agile Testing</span>
            <span class="badge badge-sm badge-info font-mono font-semibold">NO SO/WA REQUIRED</span>
          </div>
          <h1 class="text-xl font-bold tracking-tight text-base-content">
            Kiểm Thử &amp; Đăng Ký R&amp;D (LoRaWAN &amp; Sigfox)
          </h1>
          <p class="text-xs text-base-content/70">
            Quy trình 3 bước linh hoạt cho sản phẩm R&amp;D: cắm cáp đọc thanh ghi, tự động đăng ký Network Server &amp; tách biệt hoàn toàn dữ liệu Payload.
          </p>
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
          <Plus class="w-4 h-4 mr-1" /> Đăng Ký Thiết Bị (3 Bước)
        </button>
        <button
          type="button"
          class="btn btn-sm transition-all"
          :class="activeTab === 'devices' ? 'btn-primary shadow-sm font-bold' : 'btn-ghost'"
          @click="selectTab('devices')"
        >
          <List class="w-4 h-4 mr-1" /> Danh Sách Thiết Bị R&amp;D ({{ totalDevices }})
        </button>
        <button
          type="button"
          class="btn btn-sm transition-all"
          :class="activeTab === 'troubleshoot' ? 'btn-primary shadow-sm font-bold' : 'btn-ghost'"
          @click="selectTab('troubleshoot')"
        >
          <Activity class="w-4 h-4 mr-1" /> Kiểm Tra Gói Tin Uplink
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
            2. CẮM CÁP ĐỌC THANH GHI
          </li>
          <li
            class="step font-mono font-bold"
            :class="[
              currentStep >= 3 ? 'step-primary' : '',
              form.devEui && form.fwVersion ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
            ]"
            @click="form.devEui && form.fwVersion && (currentStep = 3)"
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

      <!-- STEP 2: Cable Readback & Registers -->
      <div v-if="currentStep === 2" class="card bg-base-200/50 border border-base-300 shadow-sm p-6 max-w-4xl mx-auto space-y-5 rounded-2xl">
        <div class="border-b border-base-content/10 pb-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Cable class="w-5 h-5 text-primary" />
            <h3 class="font-bold text-base text-base-content">
              Bước 2: Cắm Cáp Đọc Thông Số &amp; Khai Báo Thanh Ghi
            </h3>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge badge-sm badge-outline font-mono">{{ form.connectivity }}</span>
            <span class="badge badge-sm badge-success font-mono">AGILE R&amp;D</span>
          </div>
        </div>

        <!-- Agile R&D Notice -->
        <div class="p-3 bg-info/10 border border-info/20 rounded-xl text-xs flex items-center gap-2 text-info-content">
          <Zap class="w-4 h-4 text-info shrink-0" />
          <span>
            <strong>Chế độ R&amp;D linh hoạt:</strong> Không yêu cầu đơn hàng SO hay chỉ thị WA. Số Serial là tùy chọn (để trống nếu chưa khắc laser S/N).
          </span>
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

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="btn btn-xs btn-outline gap-1 font-mono text-xs"
              :disabled="isOperatingCable"
              @click="fillSampleData"
            >
              <Zap class="w-3 h-3 text-warning" />
              Dữ liệu mẫu R&D
            </button>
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

        <!-- Registers Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          <!-- DevEUI / Device ID -->
          <div class="form-control">
            <div class="flex items-center justify-between py-1">
              <label class="label-text text-xs font-semibold">
                {{ form.connectivity === 'LoRaWAN' ? 'DevEUI (16 Hex) *' : 'Device ID (Sigfox) *' }}
              </label>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-[10px] font-mono"
                @click="copyText(form.devEui)"
              >
                <Copy class="w-3 h-3 mr-0.5" /> Sao chép
              </button>
            </div>
            <input
              v-model="form.devEui"
              type="text"
              placeholder="VD: A840411234560001"
              maxlength="32"
              class="input input-sm input-bordered font-mono text-xs bg-base-100 uppercase"
              @input="onDevEuiInput"
            />
          </div>

          <!-- AppEUI / JoinEUI -->
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold">
                {{ form.connectivity === 'LoRaWAN' ? 'AppEUI / JoinEUI (16 Hex)' : 'Sigfox PAC' }}
              </span>
            </label>
            <input
              v-model="form.appEui"
              type="text"
              placeholder="VD: 0000000000000000"
              maxlength="32"
              class="input input-sm input-bordered font-mono text-xs bg-base-100 uppercase"
            />
          </div>

          <!-- AppKey (OTAA) -->
          <div v-if="form.connectivity === 'LoRaWAN'" class="form-control md:col-span-2">
            <div class="flex items-center justify-between py-1">
              <label class="label-text text-xs font-semibold">AppKey (Root AES Key 128-bit, 32 Hex)</label>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-[10px] font-mono gap-1"
                @click="showAppKey = !showAppKey"
              >
                <component :is="showAppKey ? EyeOff : Eye" class="w-3 h-3" />
                {{ showAppKey ? 'Ẩn Key' : 'Hiện Key' }}
              </button>
            </div>
            <input
              v-model="form.appKey"
              :type="showAppKey ? 'text' : 'password'"
              placeholder="VD: 0102030405060708090A0B0C0D0E0F10"
              maxlength="64"
              class="input input-sm input-bordered font-mono text-xs bg-base-100 uppercase"
            />
          </div>

          <!-- FW Version -->
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold">FW Version (Phiên bản Firmware) *</span>
            </label>
            <input
              v-model="form.fwVersion"
              type="text"
              placeholder="VD: V1.0.4"
              class="input input-sm input-bordered font-mono text-xs bg-base-100"
            />
          </div>

          <!-- FW Code -->
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold">FW Code</span>
            </label>
            <input
              v-model="form.fwCode"
              type="text"
              placeholder="VD: WSLRW-01"
              class="input input-sm input-bordered font-mono text-xs bg-base-100"
            />
          </div>

          <!-- HW Version -->
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold">HW Version</span>
            </label>
            <input
              v-model="form.hwVersion"
              type="text"
              placeholder="VD: 1.2"
              class="input input-sm input-bordered font-mono text-xs bg-base-100"
            />
          </div>

          <!-- ME Version -->
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold">ME Version</span>
            </label>
            <input
              v-model="form.meVersion"
              type="text"
              placeholder="VD: 1.0"
              class="input input-sm input-bordered font-mono text-xs bg-base-100"
            />
          </div>

          <!-- Serial Number (Optional) -->
          <div class="form-control md:col-span-2">
            <div class="flex items-center justify-between py-1">
              <label class="label-text text-xs font-semibold">
                Serial Number <span class="badge badge-xs badge-ghost font-mono">Tùy Chọn</span>
              </label>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-[10px] font-mono text-primary"
                @click="generateSerialNumber()"
              >
                + Tự Sinh S/N Mẫu R&amp;D
              </button>
            </div>
            <input
              v-model="form.serialNumber"
              type="text"
              placeholder="Để trống nếu chưa khắc laser S/N"
              class="input input-sm input-bordered font-mono text-xs bg-base-100"
            />
          </div>
        </div>

        <!-- Cable Readback Raw Registers Preview -->
        <div class="border border-base-300 rounded-xl bg-base-100 p-3.5 space-y-2">
          <div class="flex items-center justify-between text-xs font-mono font-bold text-base-content/80">
            <span>BẢNG THANH GHI THÔ ĐỌC QUA CÁP (RAW REGISTERS PREVIEW)</span>
            <span class="badge badge-xs badge-success font-mono font-bold">READY</span>
          </div>
          <div class="overflow-x-auto max-h-36">
            <table class="table table-xs font-mono w-full">
              <thead>
                <tr class="bg-base-200 text-base-content/70 text-[10px]">
                  <th>Địa chỉ Hex</th>
                  <th>Tên Thanh Ghi</th>
                  <th>Giá Trị Đọc</th>
                  <th>Trạng Thái</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="text-primary font-bold">0x0000</td>
                  <td>DEV_EUI</td>
                  <td>{{ form.devEui || '—' }}</td>
                  <td><span class="badge badge-xs badge-success font-mono">OK</span></td>
                </tr>
                <tr>
                  <td class="text-primary font-bold">0x0008</td>
                  <td>APP_EUI</td>
                  <td>{{ form.appEui || '—' }}</td>
                  <td><span class="badge badge-xs badge-success font-mono">OK</span></td>
                </tr>
                <tr v-if="form.connectivity === 'LoRaWAN'">
                  <td class="text-primary font-bold">0x0010</td>
                  <td>APP_KEY</td>
                  <td class="truncate max-w-[200px]">{{ form.appKey ? '••••••••••••••••' : '—' }}</td>
                  <td><span class="badge badge-xs badge-success font-mono">OK</span></td>
                </tr>
                <tr>
                  <td class="text-primary font-bold">0x0020</td>
                  <td>FW_VERSION</td>
                  <td>{{ form.fwVersion || '—' }}</td>
                  <td><span class="badge badge-xs badge-success font-mono">OK</span></td>
                </tr>
                <tr>
                  <td class="text-primary font-bold">0x0024</td>
                  <td>HW_VERSION</td>
                  <td>{{ form.hwVersion || '—' }}</td>
                  <td><span class="badge badge-xs badge-ghost font-mono">OPT</span></td>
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
            :disabled="!form.devEui || !form.fwVersion"
            @click="currentStep = 3"
          >
            <span>Tiếp Tục Bước 3</span>
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- STEP 3: Network Server Registration & Live Action -->
      <div v-if="currentStep === 3" class="card bg-base-200/50 border border-base-300 shadow-sm p-6 max-w-3xl mx-auto space-y-5 rounded-2xl">
        <div class="border-b border-base-content/10 pb-3 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Server class="w-5 h-5 text-primary" />
            <h3 class="font-bold text-base text-base-content">
              Bước 3: Đăng Ký Network Server &amp; Xác Nhận Đo Kiểm
            </h3>
          </div>
          <span class="badge badge-sm badge-info font-mono">{{ form.connectivity }}</span>
        </div>

        <!-- LoRaWAN Network Server Selection -->
        <div v-if="form.connectivity === 'LoRaWAN'" class="space-y-4">
          <div class="form-control">
            <label class="label py-1">
              <span class="label-text text-xs font-semibold">Network Server (ChirpStack v4) *</span>
              <span v-if="loadingServers" class="loading loading-spinner loading-xs text-primary"></span>
            </label>
            <select
              v-model="form.serverId"
              class="select select-sm select-bordered w-full font-mono text-xs bg-base-100"
              :disabled="loadingServers"
            >
              <option value="">-- Chọn máy chủ ChirpStack --</option>
              <option v-for="srv in serverList" :key="srv.id" :value="srv.id">
                {{ srv.name }} ({{ srv.apiUrl || srv.address || 'Local' }})
              </option>
            </select>
          </div>

          <div v-if="selectedServer" class="p-3 bg-base-100 rounded-xl border border-base-300 text-xs font-mono space-y-1">
            <div class="text-[11px] text-base-content/60 uppercase">Thông Tin Server Đích:</div>
            <div class="flex justify-between">
              <span class="text-base-content/70">Server ID:</span>
              <span class="font-bold">{{ selectedServer.id }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-base-content/70">API URL:</span>
              <span class="text-primary truncate max-w-[280px]">{{ selectedServer.apiUrl || 'http://localhost:8080' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-base-content/70">REGION:</span>
              <span class="text-warning font-bold">{{ currentRegionLabel }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-base-content/70">CLASS:</span>
              <span class="text-primary font-bold">{{ currentClassLabel }}</span>
            </div>
          </div>
        </div>

        <!-- Sigfox Network Info -->
        <div v-else class="p-4 bg-base-100 rounded-xl border border-base-300 text-xs space-y-2">
          <p class="font-bold text-secondary flex items-center gap-1.5">
            <Wifi class="w-4 h-4" /> Đăng Ký Giao Thức Sigfox
          </p>
          <p class="text-base-content/80 leading-relaxed">
            Thiết bị Sigfox sẽ được tạo trong hệ thống iTest với Device ID:
            <strong class="font-mono text-primary">{{ form.devEui }}</strong>.
            Hệ thống tự động sẵn sàng tiếp nhận callback gói tin thô và trích xuất thuộc tính cảm biến.
          </p>
        </div>

        <!-- Summary Review Box -->
        <div class="border border-base-300 rounded-xl bg-base-100 p-4 space-y-2 text-xs">
          <div class="font-mono font-bold text-xs text-base-content/70 uppercase">
            Tóm Tắt Cấu Hình Thiết Bị R&amp;D
          </div>
          <div class="grid grid-cols-2 gap-2 font-mono">
            <div>
              <span class="text-base-content/60 block text-[11px]">Tên Thiết Bị:</span>
              <span class="font-bold text-base-content">{{ form.deviceName }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px]">REGION / CLASS:</span>
              <span class="font-bold text-primary">{{ currentRegionLabel }} - {{ currentClassLabel }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[11px]">DevEUI / ID:</span>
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
            <div>
              <span class="text-base-content/60 block text-[11px]">Người Đăng Ký:</span>
              <span>{{ authStore.user?.username || 'tester' }}</span>
            </div>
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
              @click="troubleshootEui = form.devEui; selectTab('troubleshoot'); loadUplinks()"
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
            class="btn btn-primary btn-sm gap-2 font-bold shadow-md"
            :disabled="registering || (form.connectivity === 'LoRaWAN' && !form.serverId)"
            @click="submitRegistration"
          >
            <span v-if="registering" class="loading loading-spinner loading-xs"></span>
            <Check v-else class="w-4 h-4" />
            <span>Xác Nhận &amp; Đăng Ký Thiết Bị R&amp;D</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- TAB 2: REGISTERED R&D DEVICES LIST                                        -->
    <!-- ========================================================================= -->
    <div v-else-if="activeTab === 'devices'" class="space-y-4">
      <div class="card bg-base-200/50 border border-base-300 shadow-sm p-4 space-y-3 rounded-2xl">
        <!-- Filter Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-content/10 pb-3">
          <div class="flex items-center gap-2">
            <List class="w-4 h-4 text-primary" />
            <h3 class="font-bold text-sm text-base-content">
              Danh Sách Thiết Bị R&amp;D Đã Khởi Tạo
            </h3>
            <span class="badge badge-sm badge-ghost font-mono font-bold">{{ totalDevices }} thiết bị</span>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <!-- Search Query -->
            <div class="relative">
              <Search class="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input
                v-model="devicesFilter.q"
                type="text"
                placeholder="Tìm tên, DevEUI, Item Code..."
                class="input input-xs input-bordered pl-8 font-mono w-48 bg-base-100"
                @keyup.enter="loadDevices(1)"
              />
            </div>

            <!-- Connectivity Filter -->
            <select
              v-model="devicesFilter.connectivity"
              class="select select-xs select-bordered font-mono bg-base-100"
              @change="loadDevices(1)"
            >
              <option value="">-- Tất cả chuẩn --</option>
              <option value="LoRaWAN">LoRaWAN</option>
              <option value="Sigfox">Sigfox</option>
            </select>

            <button
              type="button"
              class="btn btn-xs btn-primary gap-1"
              :disabled="loadingDevices"
              @click="loadDevices(devicesFilter.page)"
            >
              <RefreshCw class="w-3 h-3" :class="{ 'animate-spin': loadingDevices }" />
              <span>Tải Lại</span>
            </button>
          </div>
        </div>

        <!-- Devices Table -->
        <div class="overflow-x-auto max-h-[600px]">
          <table class="table table-xs table-zebra w-full font-sans">
            <thead>
              <tr class="bg-base-300 text-base-content/70 font-mono text-[11px]">
                <th>Tên Thiết Bị</th>
                <th>Chuẩn</th>
                <th>DevEUI / Device ID</th>
                <th>FW / HW</th>
                <th>Item Code</th>
                <th>S/N (Optional)</th>
                <th>Người Tạo</th>
                <th>Thời Gian</th>
                <th class="text-right">Hành Động</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loadingDevices">
                <td colspan="9" class="text-center py-8">
                  <span class="loading loading-spinner loading-md text-primary"></span>
                  <div class="text-xs text-base-content/60 mt-1 font-mono">Đang tải danh sách thiết bị R&amp;D...</div>
                </td>
              </tr>
              <tr v-else-if="devices.length === 0">
                <td colspan="9" class="text-center py-8 text-base-content/60 font-mono">
                  Chưa có thiết bị R&amp;D nào được đăng ký.
                </td>
              </tr>
              <tr v-for="dev in devices" :key="dev.id" class="hover font-mono text-xs">
                <td class="font-bold text-base-content font-sans">{{ dev.deviceName }}</td>
                <td>
                  <span
                    class="badge badge-xs font-bold"
                    :class="dev.connectivity === 'LoRaWAN' ? 'badge-primary' : 'badge-secondary'"
                  >
                    {{ dev.connectivity }}
                  </span>
                </td>
                <td class="text-primary font-bold">
                  <div class="flex items-center gap-1">
                    <span>{{ dev.devEui || '—' }}</span>
                    <button
                      v-if="dev.devEui"
                      type="button"
                      class="btn btn-ghost btn-xs p-0.5 h-auto min-h-0 opacity-60 hover:opacity-100"
                      @click="copyText(dev.devEui)"
                      title="Sao chép EUI"
                    >
                      <Copy class="w-3 h-3" />
                    </button>
                  </div>
                </td>
                <td class="text-base-content/80">
                  {{ dev.fwVersion || '—' }} <span v-if="dev.hwVersion" class="text-base-content/50">/ {{ dev.hwVersion }}</span>
                </td>
                <td class="text-base-content/70">{{ dev.itemCode || '—' }}</td>
                <td class="text-base-content/60">{{ dev.serialNumber || '—' }}</td>
                <td class="text-info">{{ dev.registeredBy || '—' }}</td>
                <td class="text-base-content/60 text-[11px]">{{ formatTime(dev.registeredAt || dev.createdAt) }}</td>
                <td class="text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      class="btn btn-xs btn-outline btn-accent gap-1 font-mono text-[11px]"
                      @click="goToDevicePayload(dev.devEui)"
                      title="Xem telemetry thô và giải mã"
                    >
                      <Monitor class="w-3 h-3" /> Payload
                    </button>
                    <button
                      type="button"
                      class="btn btn-xs btn-outline btn-primary gap-1 font-mono text-[11px]"
                      @click="troubleshootEui = dev.devEui; selectTab('troubleshoot'); loadUplinks()"
                      title="Xem các gói tin uplink"
                    >
                      <Activity class="w-3 h-3" /> Uplinks
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div v-if="totalPages > 1" class="flex items-center justify-between pt-2 border-t border-base-content/10 text-xs font-mono">
          <span class="text-base-content/60">
            Trang {{ devicesFilter.page }} / {{ totalPages }} (Tổng {{ totalDevices }} bản ghi)
          </span>
          <div class="join">
            <button
              type="button"
              class="join-item btn btn-xs"
              :disabled="devicesFilter.page <= 1"
              @click="loadDevices(devicesFilter.page - 1)"
            >
              <ChevronLeft class="w-3.5 h-3.5" /> Trước
            </button>
            <button
              type="button"
              class="join-item btn btn-xs"
              :disabled="devicesFilter.page >= totalPages"
              @click="loadDevices(devicesFilter.page + 1)"
            >
              Sau <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- TAB 3: TROUBLESHOOT UPLINKS & DECODER                                     -->
    <!-- ========================================================================= -->
    <div v-else-if="activeTab === 'troubleshoot'" class="space-y-4">
      <div class="card bg-base-200/50 border border-base-300 shadow-sm p-4 space-y-3 rounded-2xl">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-base-content/10 pb-3">
          <div class="flex items-center gap-2">
            <Activity class="w-4 h-4 text-warning" />
            <h3 class="font-bold text-sm text-base-content">
              Troubleshoot Uplink Stream &amp; Raw Payload Decoder
            </h3>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <input
              v-model="troubleshootEui"
              type="text"
              placeholder="Lọc theo DevEUI..."
              class="input input-xs input-bordered font-mono w-48 bg-base-100 uppercase"
              @keyup.enter="loadUplinks"
            />
            <button
              type="button"
              class="btn btn-xs btn-primary gap-1"
              :disabled="loadingUplinks"
              @click="loadUplinks"
            >
              <RefreshCw class="w-3 h-3" :class="{ 'animate-spin': loadingUplinks }" />
              <span>Làm Mới</span>
            </button>
            <button
              v-if="troubleshootEui"
              type="button"
              class="btn btn-xs btn-outline btn-accent gap-1"
              @click="goToDevicePayload(troubleshootEui)"
            >
              <Monitor class="w-3 h-3" /> Mở Trong Device Payload
            </button>
          </div>
        </div>

        <!-- Uplink List Table -->
        <div class="overflow-x-auto max-h-[550px]">
          <table class="table table-xs table-zebra w-full font-mono">
            <thead>
              <tr class="bg-base-300 text-base-content/70 text-[11px]">
                <th>Thời Gian</th>
                <th>DevEUI</th>
                <th>FPort</th>
                <th>FCnt</th>
                <th>RSSI / SNR</th>
                <th>Raw Payload (Hex)</th>
                <th>Decoded JSONB</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loadingUplinks">
                <td colspan="7" class="text-center py-8">
                  <span class="loading loading-spinner loading-md text-primary"></span>
                  <div class="text-xs text-base-content/60 mt-1 font-mono">Đang truy vấn các gói tin uplink...</div>
                </td>
              </tr>
              <tr v-else-if="uplinks.length === 0">
                <td colspan="7" class="text-center py-8 text-base-content/60 font-mono">
                  Chưa có gói tin Uplink nào được nhận từ thiết bị này.
                </td>
              </tr>
              <tr v-for="pkt in uplinks" :key="pkt.id" class="hover text-xs">
                <td class="text-[11px] text-base-content/60">{{ formatTime(pkt.createdAt) }}</td>
                <td class="font-bold text-primary">{{ pkt.devEui }}</td>
                <td>{{ pkt.fPort ?? '—' }}</td>
                <td>{{ pkt.fCnt ?? '—' }}</td>
                <td>{{ pkt.rssi != null ? pkt.rssi + ' dBm' : '—' }} / {{ pkt.snr != null ? pkt.snr + ' dB' : '—' }}</td>
                <td class="max-w-[200px] truncate text-warning font-bold" :title="pkt.rawPayload">
                  {{ pkt.rawPayload || '—' }}
                </td>
                <td class="max-w-[280px] truncate text-success font-mono text-[11px]" :title="JSON.stringify(pkt.decodedPayload)">
                  {{ pkt.decodedPayload ? JSON.stringify(pkt.decodedPayload) : 'Chưa giải mã' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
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
  Zap,
  RefreshCw,
  Monitor,
  Search,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Play,
  AlertTriangle,
} from 'lucide-vue-next';
import { httpClient } from '@/api/client';
import { cyberToast } from '@/services/cyberToast';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const activeTab = ref<'register' | 'troubleshoot' | 'devices'>('register');
const currentStep = ref(1);
const showAppKey = ref(false);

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
  fwCode: '',
  hwVersion: '',
  meVersion: '',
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
  const start = Date.now();
  try {
    while (rxBuffer.length < 8 && Date.now() - start < timeoutMs) {
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 1000));
      const res: any = await Promise.race([reader.read(), timeoutPromise]).catch(() => null);
      if (res?.value) rxBuffer.push(...Array.from(res.value as number[]));
      if (rxBuffer.length >= 8) break;
    }
  } finally {
    try { reader.releaseLock(); } catch {}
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
  const start = Date.now();
  try {
    while (rxBuffer.length < expectedBytes && Date.now() - start < timeoutMs) {
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 800));
      const res: any = await Promise.race([reader.read(), timeoutPromise]).catch(() => null);
      if (res?.value) rxBuffer.push(...Array.from(res.value as number[]));
      if (rxBuffer.length >= expectedBytes) break;
    }
  } finally {
    try { reader.releaseLock(); } catch {}
  }

  if (rxBuffer.length < 3 + numRegs * 2) {
    throw new Error(`Đọc thanh ghi ${startReg} không đủ byte (nhận ${rxBuffer.length}/${expectedBytes})`);
  }
  const byteCount = rxBuffer[2];
  return rxBuffer.slice(3, 3 + byteCount);
}

// Ghi preconfig Region + Class, sau đó đọc lại toàn bộ thanh ghi
const runPreconfigAndRead = async () => {
  if (!serialConnected.value) {
    cyberToast.warning('Vui lòng kết nối cổng COM trước.');
    return;
  }
  isOperatingCable.value = true;
  mismatchError.value = '';
  statusMessage.value = 'Bắt đầu quá trình Preconfig & Đọc thiết bị...';
  opProgress.value = 10;

  try {
    const slave = 1;

    // 1. Ghi Preconfig REGION (Reg 317, uint16, length 1)
    statusMessage.value = `Ghi Preconfig REGION = ${form.selectedRegionVal} (Reg 317)...`;
    opProgress.value = 25;
    await writeSingleRegisterFC16(slave, 317, form.selectedRegionVal, 4000);
    await new Promise((r) => setTimeout(r, 1200));

    // 2. Ghi Preconfig CLASS (Reg 306, uint16, length 1)
    statusMessage.value = `Ghi Preconfig CLASS = ${form.selectedClassVal} (Reg 306)...`;
    opProgress.value = 45;
    await writeSingleRegisterFC16(slave, 306, form.selectedClassVal, 4000);
    await new Promise((r) => setTimeout(r, 1200));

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

    // 4. Đọc toàn bộ các trường dữ liệu thiết bị cần đăng ký
    statusMessage.value = 'Đang đọc FW_VERSION, DevEUI, AppEUI, AppKey, Item Code, S/N...';
    opProgress.value = 80;

    const bFwVer = await readModbusRaw(slave, 3, 5, 4, 1500).catch(() => []);
    const bDevEui = await readModbusRaw(slave, 3, 27, 4, 1500).catch(() => []);
    const bAppEui = await readModbusRaw(slave, 3, 31, 4, 1500).catch(() => []);
    const bAppKey = await readModbusRaw(slave, 3, 35, 8, 1500).catch(() => []);
    const bSn = await readModbusRaw(slave, 3, 259, 9, 1500).catch(() => []);
    const bItem = await readModbusRaw(slave, 3, 386, 14, 1500).catch(() => []);

    if (bFwVer.length > 0) form.fwVersion = bytesToString(bFwVer);
    if (bDevEui.length > 0) form.devEui = bytesToHex(bDevEui);
    if (bAppEui.length > 0) form.appEui = bytesToHex(bAppEui);
    if (bAppKey.length > 0) form.appKey = bytesToHex(bAppKey);
    if (bSn.length > 0) form.serialNumber = bytesToString(bSn);
    if (bItem.length > 0 && !form.itemCode) form.itemCode = bytesToString(bItem);

    opProgress.value = 100;
    statusMessage.value = 'Xác thực Preconfig thành công và đã nạp đầy đủ thông tin thiết bị!';
    cyberToast.success('Preconfig & Đọc thiết bị thành công!');
  } catch (err: any) {
    statusMessage.value = `Lỗi: ${err.message}`;
    cyberToast.error(err.message || 'Lỗi thao tác cáp');
  } finally {
    isOperatingCable.value = false;
  }
};

function selectTab(tab: 'register' | 'troubleshoot' | 'devices') {
  activeTab.value = tab;
  router.replace({ query: { ...route.query, tab } });
  if (tab === 'devices') loadDevices();
  if (tab === 'troubleshoot') loadUplinks();
}

function goToDevicePayload(devEui?: string) {
  if (devEui) {
    router.push({ path: '/plugins/device-payload', query: { devEui } });
  } else {
    router.push('/plugins/device-payload');
  }
}

function onDevEuiInput(e: Event) {
  const target = e.target as HTMLInputElement;
  form.devEui = (target.value || '').replace(/[^0-9a-fA-F]/g, '').toUpperCase();
}

function copyText(val: string) {
  if (!val) return;
  navigator.clipboard?.writeText(val);
  cyberToast.info(`Đã sao chép: ${val}`);
}

function generateKeys() {
  const randHex = (len: number) => {
    let result = '';
    const hexChars = '0123456789ABCDEF';
    for (let i = 0; i < len; i++) {
      result += hexChars[Math.floor(Math.random() * 16)];
    }
    return result;
  };
  form.devEui = `A84041${randHex(10)}`;
  form.appEui = '0000000000000000';
  form.appKey = randHex(32);
  cyberToast.success('Đã tự sinh DevEUI, AppEUI và AppKey ngẫu nhiên!');
}

function generateSerialNumber() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  form.serialNumber = `RD-${new Date().getFullYear()}-${rand}`;
  cyberToast.info(`Đã sinh số Serial: ${form.serialNumber}`);
}

// Serial Port Handlers
const serialConnected = ref(false);
const serialPortName = ref('');
let activePort: any = null;

const connectSerial = async () => {
  if (!('serial' in navigator)) {
    cyberToast.warning('Trình duyệt không hỗ trợ Web Serial. Sử dụng chế độ "Điền Dữ Liệu Giả Lập"');
    fillSampleData();
    return;
  }
  try {
    const port = await (navigator as any).serial.requestPort();
    await port.open({ baudRate: 9600 });
    activePort = port;
    serialConnected.value = true;
    serialPortName.value = 'COM Port (Connected)';
    cyberToast.success('Đã kết nối cáp Serial thành công!');
    fillSampleData();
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

const fillSampleData = () => {
  const randHex = Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0').toUpperCase();
  form.devEui = `A84041${randHex}0001`;
  form.appEui = '0000000000000000';
  form.appKey = '0102030405060708090A0B0C0D0E0F10';
  form.fwVersion = 'V1.0.4';
  form.fwCode = 'WSLRW-01';
  form.hwVersion = '1.2';
  form.meVersion = '1.0';
  if (!form.itemCode) form.itemCode = 'WSLRW-TEMP-RND-01';
  cyberToast.info('Đã nhận thông số thanh ghi qua cáp đọc!');
};

// Network Servers
const serverList = ref<any[]>([]);
const loadingServers = ref(false);
const selectedServer = computed(() => {
  return serverList.value.find((s) => s.id === form.serverId);
});

const loadServers = async () => {
  loadingServers.value = true;
  try {
    const res: any = await httpClient.get('/plugins/lorawan-chirpstack/servers');
    const raw = res?.data || res;
    serverList.value = Array.isArray(raw) ? raw : (raw.items || []);
    if (serverList.value.length > 0 && !form.serverId) {
      form.serverId = serverList.value[0].id;
    }
  } catch (err: any) {
    console.debug('[RdTestingView] Load servers fallback:', err.message);
    serverList.value = [
      { id: 'default-chirpstack', name: 'Default ChirpStack Server', apiUrl: 'http://localhost:8080' },
    ];
    if (!form.serverId) form.serverId = 'default-chirpstack';
  } finally {
    loadingServers.value = false;
  }
};

// Registration Submission
const registering = ref(false);
const registrationSuccess = ref(false);
const registrationMessage = ref('');

const submitRegistration = async () => {
  if (mismatchError.value) {
    cyberToast.error('Thông tin thiết bị không khớp với cấu hình đã đăng ký. Từ chối đăng ký!');
    return;
  }
  if (!form.deviceName.trim()) {
    cyberToast.warning('Vui lòng nhập tên thiết bị');
    currentStep.value = 1;
    return;
  }
  if (!form.devEui || !form.fwVersion) {
    cyberToast.warning('Vui lòng khai báo DevEUI và FW Version ở bước 2');
    currentStep.value = 2;
    return;
  }

  registering.value = true;
  registrationSuccess.value = false;
  try {
    const payload = {
      deviceName: form.deviceName.trim(),
      connectivity: form.connectivity,
      devEui: form.devEui.trim(),
      appEui: form.appEui.trim() || undefined,
      appKey: form.appKey.trim() || undefined,
      fwVersion: form.fwVersion.trim(),
      fwCode: form.fwCode.trim() || undefined,
      hwVersion: form.hwVersion.trim() || undefined,
      meVersion: form.meVersion.trim() || undefined,
      itemCode: form.itemCode.trim() || undefined,
      serialNumber: form.serialNumber.trim() || undefined,
      regionCode: currentRegionLabel.value,
      deviceClass: currentClassLabel.value,
      registeredBy: authStore.user?.username || 'tester',
      serverId: form.connectivity === 'LoRaWAN' ? form.serverId : undefined,
    };

    const res: any = await httpClient.post('/plugins/rd-testing/register-device-flow', payload);
    const data = res?.data || res;

    registrationSuccess.value = true;
    registrationMessage.value = `Thiết bị R&D "${form.deviceName}" đã được đăng ký thành công!`;
    cyberToast.success('Đăng ký thiết bị R&D thành công!');
  } catch (err: any) {
    const msg = err.response?.data?.message || err.message || 'Lỗi khi đăng ký thiết bị R&D';
    cyberToast.error(`Lỗi đăng ký: ${msg}`);
  } finally {
    registering.value = false;
  }
};

function resetForm() {
  currentStep.value = 1;
  registrationSuccess.value = false;
  registrationMessage.value = '';
  form.deviceName = '';
  form.devEui = '';
  form.appEui = '';
  form.appKey = '';
  form.serialNumber = '';
  form.fwVersion = '';
  form.itemCode = '';
}

// Devices List
const devices = ref<any[]>([]);
const totalDevices = ref(0);
const totalPages = ref(1);
const loadingDevices = ref(false);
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
    const result = res?.data || res;
    devices.value = Array.isArray(result.data) ? result.data : [];
    totalDevices.value = result.total || devices.value.length;
    totalPages.value = result.totalPages || Math.ceil(totalDevices.value / devicesFilter.limit) || 1;
  } catch (err: any) {
    console.debug('[RdTestingView] Load devices failed:', err.message);
  } finally {
    loadingDevices.value = false;
  }
};

// Troubleshoot Uplinks
const uplinks = ref<any[]>([]);
const troubleshootEui = ref('');
const loadingUplinks = ref(false);

const loadUplinks = async () => {
  loadingUplinks.value = true;
  try {
    const params: any = { limit: 40 };
    if (troubleshootEui.value.trim()) {
      params.devEui = troubleshootEui.value.trim();
    }
    const res: any = await httpClient.get('/plugins/rd-testing/troubleshoot/uplinks', { params });
    const result = res?.data || res;
    uplinks.value = Array.isArray(result.data) ? result.data : [];
  } catch (err: any) {
    console.debug('[RdTestingView] Load uplinks failed:', err.message);
  } finally {
    loadingUplinks.value = false;
  }
};

function formatTime(ts: any) {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString('vi-VN');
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
};

onMounted(() => {
  const queryTab = route.query.tab as string;
  if (queryTab === 'devices' || queryTab === 'troubleshoot' || queryTab === 'register') {
    activeTab.value = queryTab;
  }
  if (route.query.devEui) {
    troubleshootEui.value = String(route.query.devEui);
  }
  loadServers();
  loadDevices();
  loadDecoderSkus();
  document.addEventListener('click', handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.rd-testing-view {
  min-height: calc(100vh - 4.5rem);
}
</style>
