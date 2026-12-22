<template>
  <div class="dis-manager-view mx-auto w-full max-w-[1720px] space-y-4 p-4 md:p-6">
    <header class="page-header mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] p-4 md:p-5">
      <div class="header-title min-w-0">
        <div class="eyebrow flex items-center gap-2 font-mono text-xs font-bold text-[var(--owl-teal)]">
          <span class="h-2 w-2 rounded-full bg-[var(--owl-primary)]" /> DIS ODOO HUB
        </div>
        <h2 class="mt-0.5 flex items-center gap-2.5 text-xl font-bold tracking-tight text-[var(--owl-text-bright)] md:text-2xl">
          <Share2 class="h-6 w-6 shrink-0 text-[var(--owl-primary)]" />
          <span>DIS (Odoo) Integration Hub</span>
        </h2>
        <p class="subtitle mt-1 text-xs text-[var(--owl-text-secondary)]">
          Giám sát kết nối DIS API Odoo, tra cứu và đồng bộ Sales Order vào iTest.
        </p>
      </div>

      <div class="header-actions flex flex-wrap items-center gap-2">
        <span
          class="gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold"
          :class="disStatus.connected
            ? 'border-[var(--owl-mint)] bg-[var(--owl-mint-dim)] text-[var(--owl-mint)]'
            : 'border-[var(--owl-coral)] bg-[var(--owl-coral-dim)] text-[var(--owl-coral)]'"
        >
          <span class="inline-block h-2 w-2 rounded-full bg-current"></span>
          {{ disStatus.connected ? 'ONLINE' : 'OFFLINE' }}
        </span>
        <span
          class="gap-1 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold"
          :class="disStatus.isMock
            ? 'border-[var(--owl-amber)] bg-[var(--owl-amber-dim)] text-[var(--owl-amber)]'
            : 'border-[var(--owl-primary)] bg-[var(--owl-primary-soft)] text-[var(--owl-teal)]'"
        >
          {{ disStatus.isMock ? 'MOCK MODE' : 'LIVE API' }}
        </span>
        <button
          type="button"
          class="inline-flex min-h-9 items-center gap-2 rounded-md bg-[var(--owl-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--owl-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
          :disabled="checkingStatus"
          @click="fetchStatus"
        >
          <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': checkingStatus }" />
          Làm mới kết nối
        </button>
      </div>
    </header>

    <div v-if="!isIsolatedView" role="tablist" aria-label="DIS Manager" class="mb-4 flex flex-wrap gap-1 rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] p-1">
      <button
        role="tab"
        type="button"
        :aria-selected="activeTab === 'diagnostics'"
        class="dis-tab inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--owl-text-secondary)] transition-colors hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-bright)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
        :class="{ 'dis-tab-active !bg-[var(--owl-primary)] !text-white': activeTab === 'diagnostics' }"
        @click="activeTab = 'diagnostics'"
      >
        <Monitor class="h-4 w-4" />
        Chẩn đoán & Cấu hình
      </button>
      <button
        role="tab"
        type="button"
        :aria-selected="activeTab === 'orders'"
        class="dis-tab inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--owl-text-secondary)] transition-colors hover:bg-[var(--owl-bg-card-hover)] hover:text-[var(--owl-text-bright)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
        :class="{ 'dis-tab-active !bg-[var(--owl-primary)] !text-white': activeTab === 'orders' }"
        @click="activeTab = 'orders'"
      >
        <List class="h-4 w-4" />
        Tra cứu & Đồng bộ SO
      </button>
    </div>

    <div v-if="activeTab === 'diagnostics'" class="space-y-4">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <section class="rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)]">
          <div class="space-y-4 p-5">
            <div class="flex items-center justify-between border-b border-[var(--owl-border)] pb-2">
              <span class="flex items-center gap-2 text-sm font-bold text-[var(--owl-teal)]">
                <Monitor class="h-4 w-4" /> Trạng thái kết nối
              </span>
              <span class="font-mono text-xs text-[var(--owl-text-muted)]">[01]</span>
            </div>
            <div class="space-y-2.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[var(--owl-text-secondary)]">Dịch vụ DIS:</span>
                <span
                  class="rounded border px-2 py-0.5 font-mono"
                  :class="disStatus.connected
                    ? 'border-[var(--owl-mint)] text-[var(--owl-mint)]'
                    : 'border-[var(--owl-coral)] text-[var(--owl-coral)]'"
                >{{ disStatus.connected ? 'Đang hoạt động' : 'Mất kết nối' }}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-[var(--owl-text-secondary)]">Chế độ vận hành:</span>
                <span
                  class="rounded border px-2 py-0.5 font-mono"
                  :class="disStatus.isMock
                    ? 'border-[var(--owl-amber)] text-[var(--owl-amber)]'
                    : 'border-[var(--owl-primary)] text-[var(--owl-teal)]'"
                >{{ disStatus.isMock ? 'Dữ liệu Mock' : 'Live Odoo API' }}</span>
              </div>
              <div class="flex flex-col gap-1 pt-1">
                <span class="text-[var(--owl-text-secondary)]">Host đích:</span>
                <code class="break-all rounded bg-[var(--owl-bg-card)] px-2 py-1 font-mono text-xs text-[var(--owl-teal)]">{{ disStatus.baseUrl }}</code>
              </div>
            </div>
          </div>
        </section>

        <section class="rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)]">
          <div class="space-y-4 p-5">
            <div class="flex items-center justify-between border-b border-[var(--owl-border)] pb-2">
              <span class="flex items-center gap-2 text-sm font-bold text-[var(--owl-primary)]">
                <Settings class="h-4 w-4" /> Bảo mật & Xác thực
              </span>
              <span class="font-mono text-xs text-[var(--owl-text-muted)]">[02]</span>
            </div>
            <div class="space-y-2.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[var(--owl-text-secondary)]">DIS Token Header:</span>
                <span
                  class="rounded border px-2 py-0.5 font-mono"
                  :class="disStatus.tokenConfigured
                    ? 'border-[var(--owl-mint)] text-[var(--owl-mint)]'
                    : 'border-[var(--owl-border)] text-[var(--owl-text-secondary)]'"
                >{{ disStatus.tokenConfigured ? 'Đã thiết lập' : 'Chưa cấu hình' }}</span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-[var(--owl-text-secondary)]">Khóa Bearer:</span>
                <code class="rounded bg-[var(--owl-bg-card)] px-2 py-0.5 font-mono text-xs text-[var(--owl-text-secondary)]">{{ disStatus.tokenMasked || '••••••••••••' }}</code>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-[var(--owl-text-secondary)]">Cơ chế xác thực:</span>
                <span class="font-mono text-[var(--owl-teal)]">Bearer Token Header</span>
              </div>
            </div>
          </div>
        </section>

        <section class="rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)]">
          <div class="space-y-4 p-5">
            <div class="flex items-center justify-between border-b border-[var(--owl-border)] pb-2">
              <span class="flex items-center gap-2 text-sm font-bold text-[var(--owl-mint)]">
                <Crosshair class="h-4 w-4" /> Thao tác & Kiểm tra
              </span>
              <span class="font-mono text-xs text-[var(--owl-text-muted)]">[03]</span>
            </div>
            <div class="space-y-2 pt-1">
              <button
                type="button"
                class="inline-flex min-h-9 w-full items-center justify-start gap-2 rounded-md border border-[var(--owl-primary)] bg-transparent px-3 py-1.5 text-xs font-semibold text-[var(--owl-teal)] transition-colors hover:bg-[var(--owl-primary-soft)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
                :disabled="checkingStatus"
                @click="fetchStatus"
              >
                <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': checkingStatus }" />
                Kiểm tra Ping Odoo Server
              </button>
              <button
                type="button"
                class="inline-flex min-h-9 w-full items-center justify-start gap-2 rounded-md border border-[var(--owl-border)] bg-transparent px-3 py-1.5 text-xs font-semibold text-[var(--owl-text-primary)] transition-colors hover:bg-[var(--owl-bg-card-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
                @click="copyEnvGuide"
              >
                <Check v-if="copiedEnv" class="h-4 w-4 text-[var(--owl-mint)]" />
                <Copy v-else class="h-4 w-4" />
                {{ copiedEnv ? 'Đã sao chép cấu hình!' : 'Sao chép biến môi trường mẫu' }}
              </button>
            </div>
          </div>
        </section>
      </div>

      <section class="rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)]">
        <div class="space-y-3 p-5">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--owl-border)] pb-3">
            <div class="flex items-center gap-2 text-sm font-bold text-[var(--owl-text-bright)]">
              <Settings class="h-4 w-4 text-[var(--owl-primary)]" />
              Hướng dẫn cấu hình biến môi trường (Dockge / Docker Compose)
            </div>
            <button
              type="button"
              class="inline-flex min-h-8 items-center gap-1 rounded border border-transparent bg-transparent px-2 py-1 text-xs font-semibold text-[var(--owl-teal)] transition-colors hover:bg-[var(--owl-primary-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
              @click="copyEnvGuide"
            >
              <Copy class="h-3.5 w-3.5" /> Sao chép
            </button>
          </div>
          <p class="text-xs leading-relaxed text-[var(--owl-text-secondary)]">
            Cấu hình kết nối DIS API Odoo trong stack <code class="font-mono text-[var(--owl-teal)]">iTest Backend</code> trên Dockge hoặc file <code class="font-mono text-[var(--owl-teal)]">.env</code>:
          </p>
          <pre class="dis-pre overflow-x-auto rounded-lg border border-[var(--owl-border)] bg-[var(--owl-bg-card)] p-4 font-mono text-xs text-[var(--owl-text-primary)]"><code># Cấu hình kết nối DIS API Odoo trong Dockge:
DIS_SO_BASE_URL=https://dis-so.daviteq.com
DIS_SO_TOKEN=your_dis_api_token_here
DIS_MOCK_MODE=false</code></pre>
        </div>
      </section>
    </div>

    <div v-else-if="activeTab === 'orders'" class="space-y-4">
      <section class="rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] p-4">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-12 md:items-end">
          <div class="form-control md:col-span-2">
            <label class="label flex min-h-6 items-center py-1"><span class="label-text text-xs font-medium text-[var(--owl-text-secondary)]">Năm</span></label>
            <input
              v-model.number="filterYear"
              type="number"
              placeholder="Tất cả năm"
              class="dis-field h-9 w-full rounded-md border border-[var(--owl-border)] bg-[var(--owl-bg-card)] px-3 font-mono text-xs text-[var(--owl-text-bright)] placeholder:text-[var(--owl-text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
              @keyup.enter="searchOrders"
            />
          </div>
          <div class="form-control md:col-span-2">
            <label class="label flex min-h-6 items-center py-1"><span class="label-text text-xs font-medium text-[var(--owl-text-secondary)]">Tháng</span></label>
            <select v-model.number="filterMonth" class="dis-field h-9 w-full rounded-md border border-[var(--owl-border)] bg-[var(--owl-bg-card)] px-2 text-xs text-[var(--owl-text-bright)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]" @change="searchOrders">
              <option :value="undefined">Tất cả tháng</option>
              <option v-for="m in 12" :key="m" :value="m">Tháng {{ m }}</option>
            </select>
          </div>
          <div class="form-control md:col-span-2">
            <label class="label flex min-h-6 items-center py-1"><span class="label-text text-xs font-medium text-[var(--owl-text-secondary)]">Trạng thái</span></label>
            <select v-model="filterState" class="dis-field h-9 w-full rounded-md border border-[var(--owl-border)] bg-[var(--owl-bg-card)] px-2 text-xs text-[var(--owl-text-bright)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]" @change="searchOrders">
              <option value="">Tất cả trạng thái</option>
              <option value="sale">Sale Order</option>
              <option value="done">Done</option>
              <option value="draft">Quotation</option>
              <option value="cancel">Cancelled</option>
            </select>
          </div>
          <div class="form-control md:col-span-4">
            <label class="label flex min-h-6 items-center py-1"><span class="label-text text-xs font-medium text-[var(--owl-text-secondary)]">Tìm kiếm SO</span></label>
            <div class="relative">
              <Search class="absolute left-3 top-2.5 h-4 w-4 text-[var(--owl-text-muted)]" />
              <input
                v-model="filterQuery"
                type="text"
                placeholder="Mã SO, khách hàng, email..."
                aria-label="Tìm kiếm Sales Order theo mã, khách hàng hoặc email"
                class="dis-field h-9 w-full rounded-md border border-[var(--owl-border)] bg-[var(--owl-bg-card)] pl-9 pr-3 text-xs text-[var(--owl-text-bright)] placeholder:text-[var(--owl-text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
                @keyup.enter="searchOrders"
              />
            </div>
          </div>
          <div class="flex items-center md:col-span-2">
            <button
              type="button"
              class="inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[var(--owl-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--owl-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
              :disabled="loadingOrders"
              @click="searchOrders"
            >
              <Search class="h-3.5 w-3.5" :class="{ 'animate-spin': loadingOrders }" /> Tìm kiếm
            </button>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <section class="overflow-hidden rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] lg:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-1 border-b border-[var(--owl-border)] p-3 text-xs font-semibold text-[var(--owl-text-bright)]">
            <div class="flex items-center gap-2">
              <List class="h-4 w-4 text-[var(--owl-primary)]" />
              <span>Danh sách Sales Order ({{ orderList.length }})</span>
            </div>
            <span class="text-[var(--owl-text-muted)]">Chọn một đơn để xem chi tiết WA</span>
          </div>
          <div class="dis-scroll max-h-[580px] overflow-auto">
            <table class="dis-table w-full text-xs">
              <thead class="sticky top-0 z-10 bg-[var(--owl-bg-card)] font-mono uppercase text-[var(--owl-text-secondary)] backdrop-blur">
                <tr>
                  <th class="w-16 text-center">ID Odoo</th>
                  <th>Mã SO</th>
                  <th>Khách hàng</th>
                  <th>Ngày đặt</th>
                  <th class="text-center">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loadingOrders && orderList.length === 0">
                  <td colspan="5" class="py-8 text-center text-[var(--owl-text-secondary)]">
                    <span class="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-[var(--owl-primary)] border-t-transparent"></span> Đang tải đơn hàng...
                  </td>
                </tr>
                <tr v-else-if="orderList.length === 0">
                  <td colspan="5" class="py-8 text-center text-[var(--owl-text-secondary)]">
                    <Search class="mx-auto mb-2 h-8 w-8 opacity-40" />
                    <div class="font-medium text-[var(--owl-text-primary)]">Chưa có Sales Order nào</div>
                    <div class="mt-1 text-xs">Thử đổi năm, tháng, trạng thái hoặc từ khóa tìm kiếm.</div>
                  </td>
                </tr>
                <tr
                  v-for="row in orderList"
                  :key="row.odoo_id || row.id"
                  class="cursor-pointer border-b border-[var(--owl-border)] transition-colors hover:bg-[var(--owl-bg-card-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
                  tabindex="0"
                  :class="{ 'bg-[var(--owl-primary-soft)]': selectedOrder && (selectedOrder.odoo_id === row.odoo_id || selectedOrder.id === row.id) }"
                  @click="selectOrder(row)"
                  @keydown.enter="selectOrder(row)"
                  @keydown.space.prevent="selectOrder(row)"
                >
                  <td class="text-center font-mono text-[var(--owl-text-muted)]">{{ row.odoo_id || row.id }}</td>
                  <td class="font-mono font-bold text-[var(--owl-teal)]">{{ row.name }}</td>
                  <td>
                    <div class="max-w-[180px] truncate font-medium text-[var(--owl-text-primary)]">{{ row.partner_name || '—' }}</div>
                    <div class="max-w-[180px] truncate text-[11px] text-[var(--owl-text-muted)]">{{ row.partner_email || row.partnerEmail || '' }}</div>
                  </td>
                  <td class="font-mono text-[var(--owl-text-secondary)]">{{ formatDate(row.date_order) }}</td>
                  <td class="text-center">
                    <span class="inline-block rounded border px-1.5 py-0.5 font-mono text-[11px]" :class="getStateBadgeClass(row.state)">{{ row.state || 'N/A' }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section class="rounded-xl border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] lg:col-span-5">
          <div v-if="!selectedOrder" class="space-y-2 p-8 text-center text-[var(--owl-text-muted)]">
            <FileText class="mx-auto h-12 w-12 text-[var(--owl-primary)] opacity-40" />
            <div class="text-sm font-medium text-[var(--owl-text-primary)]">Chưa chọn Sales Order</div>
            <div class="text-xs">Chọn một đơn ở danh sách để xem thiết bị theo Work Authorization.</div>
          </div>

          <template v-else>
            <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--owl-border)] p-4">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="break-all font-mono text-lg font-bold text-[var(--owl-teal)]">{{ selectedOrder.name }}</span>
                  <span class="inline-block rounded border px-1.5 py-0.5 font-mono text-[11px]" :class="getStateBadgeClass(selectedOrder.state)">{{ selectedOrder.state }}</span>
                </div>
                <div class="mt-1 text-xs font-medium text-[var(--owl-text-primary)]">{{ selectedOrder.partner_name || 'Khách hàng ẩn danh' }}</div>
                <div v-if="selectedOrder.partner_email || selectedOrder.partnerEmail" class="break-all font-mono text-[11px] text-[var(--owl-text-muted)]">
                  {{ selectedOrder.partner_email || selectedOrder.partnerEmail }}
                </div>
              </div>
              <button
                type="button"
                class="inline-flex min-h-9 items-center gap-2 rounded-md bg-[var(--owl-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--owl-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--owl-border-focus)]"
                :disabled="syncingOrder || !hasWa"
                :title="!hasWa ? 'SO chưa sẵn sàng để đồng bộ: Chưa có Work Authorization cho đơn hàng này' : 'Đồng bộ vào iTest'"
                @click="syncCurrentOrder"
              >
                <Download class="h-4 w-4" :class="{ 'animate-spin': syncingOrder }" /> Đồng bộ vào iTest
              </button>
            </div>

            <div v-if="loadingLines" class="p-8 text-center text-xs text-[var(--owl-text-secondary)]">
              <span class="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-[var(--owl-primary)] border-t-transparent"></span> Đang tải chi tiết...
            </div>

            <div v-else-if="!hasWaDetail" class="space-y-2 p-8 text-center">
              <ShieldAlert class="mx-auto h-10 w-10 text-[var(--owl-amber)]" />
              <div class="text-sm font-semibold text-[var(--owl-text-bright)]">SO chưa sẵn sàng để đồng bộ</div>
              <div class="text-xs text-[var(--owl-text-secondary)]">Chưa có Work Authorization cho đơn hàng này</div>
              <div class="text-xs text-[var(--owl-text-secondary)]">
                Đơn này chưa có WA hợp lệ. Các dòng phí/sản phẩm của SO không được hiển thị làm thiết bị.
              </div>
              <div v-if="detailFallbackNotice" class="rounded border border-[var(--owl-amber)] bg-[var(--owl-amber-dim)] px-3 py-2 text-[11px] text-[var(--owl-amber)]">
                {{ detailFallbackNotice }}
              </div>
            </div>

            <div v-else class="space-y-4 p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-semibold text-[var(--owl-text-primary)]">Thiết bị theo Work Authorization</span>
                <span class="rounded border border-[var(--owl-primary)] bg-[var(--owl-primary-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--owl-teal)]">
                  {{ orderWaList.length }} WA · {{ orderLineList.length }} dòng thiết bị
                </span>
              </div>

              <article
                v-for="wa in orderWaList"
                :key="wa.wa_code || wa.id || wa.name"
                class="overflow-hidden rounded-lg border border-[var(--owl-border)] bg-[var(--owl-bg-card)]"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--owl-border)] px-3 py-2">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs font-bold text-[var(--owl-teal)]">{{ wa.wa_code || wa.name || wa.code || '—' }}</span>
                    <span class="rounded border border-[var(--owl-border)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--owl-text-secondary)]">{{ wa.state || 'active' }}</span>
                  </div>
                  <span class="text-[11px] text-[var(--owl-text-muted)]">{{ wa.lines.length }} dòng thiết bị</span>
                </div>
                <div class="dis-scroll overflow-x-auto">
                  <table class="dis-table w-full text-xs">
                    <thead class="bg-[var(--owl-bg-surface)] font-mono text-[11px] uppercase text-[var(--owl-text-secondary)]">
                      <tr>
                        <th>Item code</th>
                        <th>Tên thiết bị</th>
                        <th class="text-right">SL</th>
                        <th>Serial number</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(line, idx) in wa.lines" :key="line.rowKey || idx" class="border-b border-[var(--owl-border)] last:border-0">
                        <td class="whitespace-nowrap font-mono font-bold text-[var(--owl-teal)]">{{ line.ordering_code || line.item_code || '—' }}</td>
                        <td class="min-w-[140px] text-[var(--owl-text-primary)]">{{ line.product_name || '—' }}</td>
                        <td class="text-right font-mono font-bold text-[var(--owl-primary)]">{{ line.quantity ?? 0 }}</td>
                        <td class="min-w-[150px]">
                          <div v-if="line.serials.length" class="flex flex-wrap gap-1 py-1">
                            <span
                              v-for="serial in line.serials"
                              :key="serial"
                              class="rounded border border-[var(--owl-border)] bg-[var(--owl-bg-surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--owl-text-bright)]"
                            >{{ serial }}</span>
                          </div>
                          <span v-else class="font-mono text-[var(--owl-text-muted)]">Chưa có serial</span>
                        </td>
                        <td class="whitespace-nowrap font-mono text-[11px] text-[var(--owl-text-secondary)]">{{ line.warranty_status || line.state || '—' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </article>
              <div v-if="detailFallbackNotice" class="rounded border border-[var(--owl-amber)] bg-[var(--owl-amber-dim)] px-3 py-2 text-[11px] text-[var(--owl-amber)]">
                {{ detailFallbackNotice }}
              </div>
            </div>
          </template>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import {
  Share2,
  Monitor,
  Settings,
  Crosshair,
  Search,
  Download,
  List,
  FileText,
  ShieldAlert,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-vue-next';
import { cyberToast } from '@/cyber/hud';

const route = useRoute();
const isIsolatedView = computed(() => route.query.from === 'menu' || route.query.isolated === 'true');
const activeTab = ref<'diagnostics' | 'orders'>('diagnostics');
watch(() => route.query.tab, (value) => {
  if (typeof value === 'string' && ['diagnostics', 'orders'].includes(value)) activeTab.value = value as typeof activeTab.value;
}, { immediate: true });
const checkingStatus = ref(false);
const copiedEnv = ref(false);

const disStatus = reactive({
  connected: false,
  isMock: true,
  baseUrl: 'https://dis-so.daviteq.com',
  tokenConfigured: false,
  tokenMasked: '' as string,
  latency: null as number | null,
});

const filterYear = ref<number | undefined>(undefined);
const filterMonth = ref<number | undefined>(undefined);
const filterState = ref('');
const filterQuery = ref('');
const loadingOrders = ref(false);
const orderList = ref<any[]>([]);

const selectedOrder = ref<any>(null);
const orderLineList = ref<any[]>([]);
const orderWaList = ref<any[]>([]);
const loadingLines = ref(false);
const syncingOrder = ref(false);
const detailFallbackNotice = ref('');

const hasWa = computed(() => orderWaList.value.length > 0);
const hasWaDetail = computed(() => hasWa.value && orderLineList.value.length > 0);

const getAuthHeaders = () => {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('vi-VN');
  } catch {
    return dateStr;
  }
};

const getStateBadgeClass = (state: string) => {
  switch (state) {
    case 'sale': return 'border-[var(--owl-mint)] text-[var(--owl-mint)]';
    case 'done': return 'border-[var(--owl-teal)] text-[var(--owl-teal)]';
    case 'draft': return 'border-[var(--owl-amber)] text-[var(--owl-amber)]';
    case 'cancel': return 'border-[var(--owl-coral)] text-[var(--owl-coral)]';
    default: return 'border-[var(--owl-border)] text-[var(--owl-text-secondary)]';
  }
};

const copyEnvGuide = async () => {
  const envContent = `# Cấu hình kết nối DIS API Odoo trong Dockge:
DIS_SO_BASE_URL=https://dis-so.daviteq.com
DIS_SO_TOKEN=your_dis_api_token_here
DIS_MOCK_MODE=false`;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(envContent);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = envContent;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    copiedEnv.value = true;
    cyberToast.success('Đã sao chép cấu hình mẫu Dockge vào clipboard!');
    setTimeout(() => { copiedEnv.value = false; }, 2500);
  } catch (err: any) {
    cyberToast.error('Không thể tự động sao chép: ' + err.message);
  }
};

const fetchStatus = async () => {
  checkingStatus.value = true;
  try {
    let res = await fetch('/api/plugins/dis-manager/status', { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch('/api/plugins/device-traceability/dis/status', { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch('/api/dis/status', { headers: getAuthHeaders() });

    if (res.ok) {
      const data = await res.json();
      const disObj = data.dis || {};
      disStatus.connected = typeof data.connected === 'boolean' ? data.connected : (typeof disObj.enabled === 'boolean' ? disObj.enabled : true);
      disStatus.isMock = typeof data.isMock === 'boolean' ? data.isMock : (typeof disObj.mockMode === 'boolean' ? disObj.mockMode : false);
      disStatus.baseUrl = data.baseUrl || disObj.baseUrl || 'https://dis-so.daviteq.com';
      disStatus.tokenConfigured = typeof data.tokenConfigured === 'boolean' ? data.tokenConfigured : (typeof disObj.tokenConfigured === 'boolean' ? disObj.tokenConfigured : true);
      disStatus.tokenMasked = data.tokenMasked || disObj.tokenMasked || '';
      disStatus.latency = data.latency ?? null;
      cyberToast.success('Đã cập nhật trạng thái kết nối DIS!');
    } else {
      disStatus.connected = false;
      cyberToast.warning('Không thể kết nối đến DIS API Endpoint.');
    }
  } catch (err) {
    console.error('Lỗi khi fetchStatus:', err);
    disStatus.connected = false;
    cyberToast.error('Lỗi kết nối kiểm tra trạng thái.');
  } finally {
    checkingStatus.value = false;
  }
};

const searchOrders = async () => {
  loadingOrders.value = true;
  selectedOrder.value = null;
  orderLineList.value = [];
  orderWaList.value = [];
  detailFallbackNotice.value = '';

  try {
    const params = new URLSearchParams();
    if (filterYear.value) params.append('year', String(filterYear.value));
    if (filterMonth.value) params.append('month', String(filterMonth.value));
    if (filterState.value) params.append('state', filterState.value);
    if (filterQuery.value) params.append('q', filterQuery.value.trim());

    let res = await fetch(`/api/plugins/dis-manager/orders?${params.toString()}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/plugins/device-traceability/dis/sales-orders/search?${params.toString()}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/plugins/device-traceability/dis/so/search?${params.toString()}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/dis/sales-orders/search?${params.toString()}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/dis/so/search?${params.toString()}`, { headers: getAuthHeaders() });

    if (res.ok) {
      const data = await res.json();
      const rawList = Array.isArray(data) ? data : (data.orders || data.items || []);
      orderList.value = rawList.map((item: any) => ({
        ...item,
        partner_email: item.partner_email || item.partnerEmail || item.customer_email || item.customerEmail || item.email || item.customer?.email || item.partner?.email || item.partner_id?.email || '',
      }));
    } else {
      orderList.value = [];
      cyberToast.warning('Không tải được danh sách Sales Orders.');
    }
  } catch (err) {
    console.error('Lỗi khi searchOrders:', err);
    orderList.value = [];
    cyberToast.error('Lỗi kết nối khi tải danh sách đơn hàng.');
  } finally {
    loadingOrders.value = false;
  }
};

const normalizeSerials = (line: any): string[] => {
  const lots = Array.isArray(line?.lots) ? line.lots : [];
  const serials = lots
    .map((lot: any) => String(lot?.serial_number ?? lot?.serial ?? '').trim())
    .filter(Boolean);
  return Array.from(new Set<string>(serials));
};

const normalizeWaLines = (wa: any): any[] => {
  const rawLines = Array.isArray(wa?.lines) ? wa.lines : [];
  return rawLines
    .map((line: any, idx: number) => {
      const itemCode = String(line?.ordering_code || line?.item_code || '').trim();
      if (!itemCode) return null;
      return {
        rowKey: `${wa?.wa_code || wa?.id || 'wa'}-${idx}-${itemCode}`,
        ordering_code: String(line.ordering_code || '').trim(),
        item_code: String(line.item_code || '').trim(),
        product_name: line.product_name || line.name || line.description || '',
        quantity: line.quantity ?? line.product_uom_qty ?? 0,
        state: line.state || '',
        warranty_status: line.warranty_status || '',
        serials: normalizeSerials(line),
      };
    })
    .filter(Boolean) as any[];
};

const selectOrder = async (row: any) => {
  selectedOrder.value = row;
  orderLineList.value = [];
  orderWaList.value = [];
  detailFallbackNotice.value = '';
  loadingLines.value = true;

  const odooId = row.odoo_id || row.id;
  try {
    let res = await fetch(`/api/plugins/dis-manager/orders/${odooId}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/plugins/device-traceability/dis/sales-orders/${odooId}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/plugins/device-traceability/dis/so/${odooId}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/dis/sales-orders/${odooId}`, { headers: getAuthHeaders() });
    if (!res.ok) res = await fetch(`/api/dis/so/${odooId}`, { headers: getAuthHeaders() });

    if (res.ok) {
      const detail = await res.json();
      const email = detail.partner_email || detail.partnerEmail || detail.customer_email || detail.customerEmail || detail.email || detail.customer?.email || detail.partner?.email || detail.partner_id?.email || '';
      if (email) {
        row.partner_email = email;
        row.partnerEmail = email;
      }
      selectedOrder.value = {
        ...row,
        ...detail,
        partner_email: email || selectedOrder.value?.partner_email || '',
        partnerEmail: email || selectedOrder.value?.partnerEmail || '',
      };

      const rawWas = detail.wa || detail.work_authorizations || detail.workAuthorizations || [];
      const rawWaArray = Array.isArray(rawWas) ? rawWas : [];
      const normalizedWas = rawWaArray
        .map((wa: any) => ({
          ...wa,
          wa_code: wa?.wa_code || wa?.name || wa?.code || '',
          lines: normalizeWaLines(wa),
        }))
        .filter((wa: any) => wa.lines.length > 0);

      orderWaList.value = normalizedWas;
      orderLineList.value = normalizedWas.flatMap((wa: any) => wa.lines.map((line: any) => ({ ...line, wa_code: wa.wa_code })));

      if (normalizedWas.length === 0) {
        const rawLines = detail.lines || detail.items || detail.order_line || [];
        if (Array.isArray(rawLines) && rawLines.length > 0) {
          detailFallbackNotice.value = 'API chỉ trả dòng SO, không có WA hợp lệ. Dòng phí/sản phẩm đã bị bỏ qua.';
        }
      }
    } else {
      orderLineList.value = [];
      orderWaList.value = [];
    }
  } catch (err) {
    console.error('Lỗi lấy chi tiết đơn hàng:', err);
    orderLineList.value = [];
    orderWaList.value = [];
  } finally {
    loadingLines.value = false;
  }
};

const syncCurrentOrder = async () => {
  if (!selectedOrder.value) return;
  syncingOrder.value = true;
  const odooId = selectedOrder.value.odoo_id || selectedOrder.value.id;

  try {
    let res = await fetch(`/api/plugins/dis-manager/sync/${odooId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ autoCreateWa: true }),
    });
    if (!res.ok) res = await fetch(`/api/plugins/device-traceability/dis/sales-orders/${odooId}/sync`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ autoCreateWa: true }) });
    if (!res.ok) res = await fetch(`/api/plugins/device-traceability/dis/so/${odooId}/sync`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ autoCreateWa: true }) });
    if (!res.ok) res = await fetch(`/api/dis/sales-orders/${odooId}/sync`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ autoCreateWa: true }) });
    if (!res.ok) res = await fetch(`/api/dis/so/${odooId}/sync`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ autoCreateWa: true }) });

    if (res.ok) {
      const result = await res.json();
      cyberToast.success(result.message || `Đã đồng bộ đơn hàng ${selectedOrder.value.name} thành công!`);
    } else {
      const err = await res.json().catch(() => ({}));
      cyberToast.error(err.message || 'Lỗi khi đồng bộ đơn hàng.');
    }
  } catch (err) {
    console.error('Lỗi khi syncCurrentOrder:', err);
    cyberToast.error('Lỗi kết nối khi đồng bộ.');
  } finally {
    syncingOrder.value = false;
  }
};

onMounted(async () => {
  await fetchStatus();
  await searchOrders();
});
</script>

<style scoped>
.dis-field { color-scheme: dark; }
.dis-field option { background: var(--owl-bg-card); color: var(--owl-text-bright); }
.dis-tab-active { color: #fff !important; }
.dis-table th { padding: 0.5rem 0.75rem; text-align: left; font-weight: 600; white-space: nowrap; }
.dis-table td { padding: 0.5rem 0.75rem; vertical-align: top; }
.dis-scroll { scrollbar-width: thin; scrollbar-color: var(--owl-primary) transparent; }
.dis-pre { white-space: pre; }
</style>
