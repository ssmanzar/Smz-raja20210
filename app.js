/* ============================================
   PharmaCare ERP — Application JavaScript
   Java REST API compatible (H2 Database)
   ============================================ */

'use strict';

// ===== API CONFIG =====
const API_BASE = 'http://localhost:8080/api';

// ===== STATE =====
let inventoryData = [
    { id:1,  name:'Amoxicillin 500mg',   category:'Antibiotic', batch:'B2024-092', mfg:'2024-01-15', exp:'2026-01-15', stock:45,  reorder:100, price:120  },
    { id:2,  name:'Paracetamol 650mg',   category:'Analgesic',  batch:'B2024-091', mfg:'2024-02-10', exp:'2026-02-10', stock:320, reorder:100, price:45   },
    { id:3,  name:'Metformin 500mg',     category:'Diabetes',   batch:'B2024-090', mfg:'2024-03-05', exp:'2026-03-05', stock:18,  reorder:80,  price:80   },
    { id:4,  name:'Atorvastatin 10mg',   category:'Cardiac',    batch:'B2024-089', mfg:'2024-04-20', exp:'2026-04-20', stock:210, reorder:80,  price:95   },
    { id:5,  name:'Omeprazole 20mg',     category:'GI',         batch:'B2024-088', mfg:'2024-05-12', exp:'2026-05-12', stock:12,  reorder:60,  price:55   },
    { id:6,  name:'Ciprofloxacin 250mg', category:'Antibiotic', batch:'B2024-087', mfg:'2024-06-08', exp:'2026-06-08', stock:150, reorder:80,  price:110  },
    { id:7,  name:'Amlodipine 5mg',      category:'Cardiac',    batch:'B2024-086', mfg:'2024-07-01', exp:'2026-07-01', stock:280, reorder:100, price:35   },
    { id:8,  name:'Cetirizine 10mg',     category:'Analgesic',  batch:'B2024-085', mfg:'2024-07-20', exp:'2026-07-20', stock:400, reorder:150, price:25   },
    { id:9,  name:'Pantoprazole 40mg',   category:'GI',         batch:'B2024-084', mfg:'2024-08-14', exp:'2026-08-14', stock:95,  reorder:80,  price:70   },
    { id:10, name:'Vitamin D3 60K',      category:'Vitamin',    batch:'B2024-083', mfg:'2024-09-01', exp:'2027-09-01', stock:60,  reorder:50,  price:180  },
];

let salesData = [
    { id:'SO-2024-0128', customer:'City Hospital',    date:'2024-09-19', rep:'Rahul Sharma',  items:5, amount:85000,  status:'Dispatched' },
    { id:'SO-2024-0127', customer:'MediCare Pharmacy',date:'2024-09-18', rep:'Priya Patel',   items:3, amount:42000,  status:'Completed'  },
    { id:'SO-2024-0126', customer:'Apollo Clinic',    date:'2024-09-17', rep:'Rahul Sharma',  items:8, amount:128000, status:'Completed'  },
    { id:'SO-2024-0125', customer:'HealthPlus Store', date:'2024-09-16', rep:'Amit Kumar',    items:2, amount:18500,  status:'Pending'    },
    { id:'SO-2024-0124', customer:'City Hospital',    date:'2024-09-14', rep:'Neha Singh',    items:6, amount:94000,  status:'Completed'  },
    { id:'SO-2024-0123', customer:'Sunrise Pharmacy', date:'2024-09-12', rep:'Priya Patel',   items:4, amount:56000,  status:'Pending'    },
    { id:'SO-2024-0122', customer:'Metro Clinic',     date:'2024-09-10', rep:'Rahul Sharma',  items:7, amount:105000, status:'Completed'  },
    { id:'SO-2024-0121', customer:'RxPlus Chain',     date:'2024-09-08', rep:'Amit Kumar',    items:3, amount:38000,  status:'Dispatched' },
];

const staffSalesMap = {
    all:           { total:'Rs. 12,84,500', orders:128, avg:'Rs. 10,035', low:'3 items', chartData:[28,35,42,31,38,45,52,41] },
    'Rahul Sharma':{ total:'Rs. 4,82,000',  orders:48,  avg:'Rs. 10,042', low:'3 items', chartData:[10,14,16,12,14,18,20,15] },
    'Priya Patel': { total:'Rs. 3,56,000',  orders:36,  avg:'Rs. 9,889',  low:'3 items', chartData:[8,10,12,9,11,14,15,12] },
    'Amit Kumar':  { total:'Rs. 2,40,000',  orders:24,  avg:'Rs. 10,000', low:'3 items', chartData:[5,7,8,6,7,9,10,8] },
    'Neha Singh':  { total:'Rs. 1,06,500',  orders:12,  avg:'Rs. 8,875',  low:'3 items', chartData:[2,3,4,3,4,5,5,4] },
    'Suresh Gupta':{ total:'Rs. 0',         orders:8,   avg:'Rs. 0',      low:'3 items', chartData:[1,1,2,1,2,2,2,1] },
};

let charts = {};
let startTime = Date.now();

// ===== DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
    initSidebar();
    initNavigation();
    initNotifications();
    initDateTime();
    initCharts();
    renderInventory();
    renderSales();
    renderInvoices();
    renderTransactions();
    renderExpenses();
    initCRMCustomers();
    startUptimeCounter();
});

// ============================================
// SIDEBAR
// ============================================
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle  = document.getElementById('sidebarToggle');
    const wrapper = document.getElementById('mainWrapper');
    const mobToggle = document.getElementById('mobToggle');

    toggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        wrapper.classList.toggle('expanded');
    });

    mobToggle.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
    });

    // Close on outside click (mobile)
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 &&
            sidebar.classList.contains('mobile-open') &&
            !sidebar.contains(e.target) &&
            !mobToggle.contains(e.target)) {
            sidebar.classList.remove('mobile-open');
        }
    });
}

function toggleSubmenu(id) {
    const el = document.getElementById(id);
    if (el) {
        el.classList.toggle('open');
    }
}

// ============================================
// NAVIGATION
// ============================================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-module]');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const moduleName = item.dataset.module;
            showModule(moduleName);
        });
    });
}

function showModule(name) {
    if (name === 'sales') name = 'sales-dashboard';

    // Hide all modules
    document.querySelectorAll('.module-page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.submenu-item').forEach(s => s.classList.remove('active'));

    // Show selected
    const page = document.getElementById('module-' + name);
    const nav  = document.getElementById('nav-' + name);
    const subNav = document.querySelector(`.submenu-item[data-module="${name}"]`);
    if (page) page.classList.add('active');
    if (nav)  nav.classList.add('active');
    if (subNav) {
        subNav.classList.add('active');
        const group = subNav.closest('.nav-item-group');
        if (group) group.classList.add('open');
    }

    // Update breadcrumb
    const breadcrumb = document.getElementById('breadcrumbCurrent');
    const labels = {
        dashboard: 'Dashboard', admin: 'Administration', hr: 'HR Management',
        purchase: 'Purchase', 'purchase-orders': 'Purchase Orders', 'raw-materials': 'Raw Materials', vendors: 'Vendors', grn: 'Goods Received Notes (GRN)',
        inventory: 'Inventory', stock: 'Inventory › Stock', 'stock-in': 'Inventory › Stock In', 'stock-out': 'Inventory › Stock Out', 'stock-alerts': 'Stock Alerts', production: 'Production', formulations: 'Formulations', 'batch-records': 'Batch Records (BMR)',
        'production-planning': 'Production Planning', 'sales-dashboard': 'Sales Dashboard', customers: 'Customers', 'sales-orders': 'Sales Orders', 'price-list': 'Price List',
        distribution: 'Distribution', 'main-invoices': 'Main Invoices', 'dispatch': 'Dispatch',
        'sales-men': 'Medical Reps › Sales Men', 'daily-visits': 'Medical Reps › Daily Visits', 'mr-targets': 'Medical Reps › Targets',
        qc: 'Quality Control',
        qa: 'Quality Assurance', 'accounts-overview': 'Accounts Overview', receipts: 'Finance › Receipts', payments: 'Finance › Payments', expenses: 'Expenses', 'finance-reports': 'Finance Reports', crm: 'CRM', 'live-gps': 'Live GPS Tracking',
        reports: 'Reports & Analytics', 'sales-report': 'Reports & Tracking › Sales Report', 'client-ledger': 'Reports & Tracking › Client Ledger', 'stock-report': 'Reports & Tracking › Stock Report'
    };
    if (breadcrumb) breadcrumb.textContent = labels[name] || name;

    // Close mobile sidebar
    if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('mobile-open');
    }

    // Init module-specific charts
    setTimeout(() => {
        if (name === 'production')      initProdChart();
        if (name === 'stock')           initStockModule();
        if (name === 'stock-in')        initStockInModule();
        if (name === 'stock-out')       initStockOutModule();
        if (name === 'sales-dashboard') initSalesDashboard();
        if (name === 'sales-men')       initSalesMenModule();
        if (name === 'daily-visits')    initDailyVisitsModule();
        if (name === 'mr-targets')      initMRTargetsModule();
        if (name === 'crm')             initCRMCustomers();
        if (name === 'live-gps')        initLiveGPSModule();
        if (name === 'receipts')        initReceiptsModule();
        if (name === 'payments')        initPaymentsModule();
        if (name === 'sales-report')    initSalesReportModule();
        if (name === 'client-ledger')   initClientLedgerModule();
        if (name === 'stock-report')    initStockReportModule();
        if (name === 'reports')         initReportChart();
        if (name === 'dashboard')       refreshDashboard();
    }, 100);

    // Scroll to top
    document.getElementById('contentArea').scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// NOTIFICATIONS
// ============================================
function initNotifications() {
    const btn   = document.getElementById('notifBtn');
    const panel = document.getElementById('notifPanel');
    const close = document.getElementById('notifClose');

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        panel.classList.toggle('open');
    });
    close.addEventListener('click', () => panel.classList.remove('open'));
    document.addEventListener('click', (e) => {
        if (!panel.contains(e.target) && !btn.contains(e.target)) {
            panel.classList.remove('open');
        }
    });
}

// ============================================
// DATE-TIME
// ============================================
function initDateTime() {
    function update() {
        const el = document.getElementById('currentDateTime');
        if (el) {
            const now = new Date();
            el.textContent = now.toLocaleString('en-IN', {
                weekday: 'short', day: '2-digit', month: 'short',
                year: 'numeric', hour: '2-digit', minute: '2-digit'
            });
        }
    }
    update();
    setInterval(update, 60000);
}

function startUptimeCounter() {
    setInterval(() => {
        const el = document.getElementById('uptimeVal');
        if (!el) return;
        const ms = Date.now() - startTime;
        const s = Math.floor(ms / 1000);
        const m = Math.floor(s / 60) % 60;
        const h = Math.floor(s / 3600) % 24;
        const d = Math.floor(s / 86400);
        el.textContent = `${d}d ${h}h ${m}m`;
    }, 30000);
}

// ============================================
// CHART.JS HELPERS
// ============================================
const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#1e293b',
            borderColor: '#364d66',
            borderWidth: 1,
            titleColor: '#f1f5f9',
            bodyColor: '#94a3b8',
            padding: 10,
            cornerRadius: 8,
        }
    },
    scales: {
        x: { grid: { color: '#2d3f55', drawBorder: false }, ticks: { color: '#64748b', font: { size: 11 } } },
        y: { grid: { color: '#2d3f55', drawBorder: false }, ticks: { color: '#64748b', font: { size: 11 } } }
    }
};

function makeGradient(ctx, color1, color2) {
    const g = ctx.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, color1);
    g.addColorStop(1, color2);
    return g;
}

function destroyChart(id) {
    if (charts[id]) { charts[id].destroy(); delete charts[id]; }
}

// ============================================
// INIT ALL CHARTS
// ============================================
function initCharts() {
    initProductionChart();
    initQCChart();
    initSalesChart();
    initStaffChart('all');
}

function initProductionChart() {
    destroyChart('production');
    const ctx = document.getElementById('productionChart');
    if (!ctx) return;
    const c = ctx.getContext('2d');
    const grad = makeGradient(c, 'rgba(99,102,241,0.4)', 'rgba(99,102,241,0.02)');

    charts.production = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Units Produced',
                data: [12400, 15200, 13800, 17600, 16200, 14500, 18900],
                borderColor: '#6366f1',
                backgroundColor: grad,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointRadius: 4,
                pointHoverRadius: 6,
                borderWidth: 2.5,
            }, {
                label: 'Target',
                data: [15000, 15000, 15000, 15000, 15000, 15000, 15000],
                borderColor: 'rgba(245,158,11,0.6)',
                borderDash: [6, 4],
                fill: false,
                pointRadius: 0,
                borderWidth: 1.5,
            }]
        },
        options: {
            ...chartDefaults,
            plugins: {
                ...chartDefaults.plugins,
                legend: { display: true, labels: { color: '#94a3b8', font: { size: 11 } } }
            }
        }
    });
}

function initQCChart() {
    destroyChart('qc');
    const ctx = document.getElementById('qcChart');
    if (!ctx) return;

    charts.qc = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Passed', 'Pending', 'Failed'],
            datasets: [{
                data: [68, 20, 12],
                backgroundColor: ['#10b981', '#f97316', '#ef4444'],
                borderColor: '#1e2d3e',
                borderWidth: 3,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '68%',
            plugins: {
                legend: { display: false },
                tooltip: { ...chartDefaults.plugins.tooltip }
            }
        }
    });
}

function initSalesChart() {
    destroyChart('sales');
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;
    const c = ctx.getContext('2d');
    const grad = makeGradient(c, 'rgba(16,185,129,0.35)', 'rgba(16,185,129,0.02)');

    charts.sales = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
            datasets: [{
                label: 'Revenue (Rs.  Lakhs)',
                data: [8.2, 9.4, 11.2, 10.8, 13.5, 14.2, 12.8, 15.6, 24.8, 0, 0, 0],
                backgroundColor: grad,
                borderColor: '#10b981',
                borderWidth: 2,
                borderRadius: 6,
                borderSkipped: false,
            }]
        },
        options: {
            ...chartDefaults,
            plugins: {
                ...chartDefaults.plugins,
                legend: { display: false }
            }
        }
    });
}

function initStaffChart(staff) {
    destroyChart('staffChart');
    const ctx = document.getElementById('staffChart');
    if (!ctx) return;
    const c = ctx.getContext('2d');
    const grad = makeGradient(c, 'rgba(139,92,246,0.4)', 'rgba(139,92,246,0.02)');
    const d = staffSalesMap[staff] || staffSalesMap['all'];

    charts.staffChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['W1','W2','W3','W4','W5','W6','W7','W8'],
            datasets: [{
                data: d.chartData,
                borderColor: '#8b5cf6',
                backgroundColor: grad,
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                borderWidth: 2,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: chartDefaults.plugins.tooltip },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 10 } } },
                y: { grid: { color: '#2d3f55' }, ticks: { color: '#64748b', font: { size: 10 } } }
            }
        }
    });
}

function initProdChart() {
    destroyChart('prodOutputChart');
    const ctx = document.getElementById('prodOutputChart');
    if (!ctx) return;

    charts.prodOutputChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
            datasets: [
                { label:'Line A', data:[3200,3800,2900,4100,3700,3200,4500], backgroundColor:'rgba(99,102,241,.7)', borderRadius:4, borderSkipped:false },
                { label:'Line B', data:[4100,4500,3800,5200,4800,4100,5600], backgroundColor:'rgba(16,185,129,.7)', borderRadius:4, borderSkipped:false },
                { label:'Line C', data:[1200,1500,1100,1800,1600,1200,2100], backgroundColor:'rgba(245,158,11,.7)', borderRadius:4, borderSkipped:false },
            ]
        },
        options: {
            ...chartDefaults,
            plugins: {
                ...chartDefaults.plugins,
                legend: { display: true, labels: { color: '#94a3b8', font: { size: 11 } } }
            }
        }
    });
}

function initSalesDetailChart() {
    destroyChart('salesDetailChart');
    const ctx = document.getElementById('salesDetailChart');
    if (!ctx) return;
    const c = ctx.getContext('2d');
    const grad = makeGradient(c, 'rgba(99,102,241,0.4)', 'rgba(99,102,241,0.02)');

    charts.salesDetailChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Sep 1','Sep 5','Sep 9','Sep 13','Sep 17','Sep 21','Sep 25','Sep 29'],
            datasets: [{
                label: 'Daily Revenue (Rs. )',
                data: [48000, 72000, 56000, 95000, 84000, 110000, 78000, 125000],
                borderColor: '#6366f1',
                backgroundColor: grad,
                fill: true, tension: 0.4,
                pointBackgroundColor: '#6366f1', pointRadius: 4, borderWidth: 2.5,
            }]
        },
        options: { ...chartDefaults }
    });
}

function initReportChart() {
    destroyChart('reportSalesChart');
    const ctx = document.getElementById('reportSalesChart');
    if (!ctx) return;
    const c = ctx.getContext('2d');
    const grad = makeGradient(c, 'rgba(99,102,241,0.3)', 'rgba(99,102,241,0.02)');

    charts.reportSalesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep'],
            datasets: [{
                label: 'Revenue',
                data: [820000, 940000, 1120000, 1080000, 1350000, 1420000, 1280000, 1560000, 2480000],
                borderColor: '#6366f1',
                backgroundColor: grad,
                fill: true, tension: 0.4,
                pointBackgroundColor: '#6366f1', pointRadius: 4, borderWidth: 2.5,
            }]
        },
        options: { ...chartDefaults }
    });
}

// ============================================
// CHART RANGE SWITCH
// ============================================
function setChartRange(range, btn) {
    document.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const datasets = {
        week:    { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], data: [12400,15200,13800,17600,16200,14500,18900] },
        month:   { labels: ['W1','W2','W3','W4'], data: [85000,97000,105000,112000] },
        quarter: { labels: ['Jul','Aug','Sep'], data: [320000,390000,420000] }
    };

    if (charts.production && datasets[range]) {
        charts.production.data.labels = datasets[range].labels;
        charts.production.data.datasets[0].data = datasets[range].data;
        charts.production.update();
    }
}

// ============================================
// INVENTORY
// ============================================
function renderInventory(data) {
    data = data || inventoryData;
    const tbody = document.getElementById('inventoryBody');
    if (!tbody) return;

    tbody.innerHTML = data.map(p => {
        const stock = parseInt(p.stock);
        const reorder = parseInt(p.reorder);
        let statusClass = 'badge-success', statusText = 'Good';
        if (stock <= reorder * 0.2) { statusClass = 'badge-danger'; statusText = 'Critical'; }
        else if (stock < reorder)    { statusClass = 'badge-danger'; statusText = 'Low'; }

        return `<tr>
            <td><strong>${p.name}</strong></td>
            <td><span class="badge badge-blue">${p.category}</span></td>
            <td><code style="background:var(--bg-surface);padding:.15rem .4rem;border-radius:4px;font-size:.72rem">${p.batch}</code></td>
            <td>${p.mfg}</td>
            <td>${p.exp}</td>
            <td><strong>${stock.toLocaleString('en-IN')}</strong></td>
            <td>${reorder.toLocaleString('en-IN')}</td>
            <td><span class="badge ${statusClass}">${statusText}</span></td>
            <td>
                <button class="btn-icon" onclick="editProduct(${p.id})" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon danger" onclick="deleteProduct(${p.id})" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');

    // Update KPIs
    const low = data.filter(p => p.stock < p.reorder).length;
    const total = data.reduce((s, p) => s + parseInt(p.stock), 0);
    setEl('invTotalProducts', data.length);
    setEl('invTotalStock', total.toLocaleString('en-IN'));
    setEl('invLowStock', low);
    setEl('lowStockBadge', low);

    // Update dashboard snapshot
    updateInventorySnapshot(data.slice(0,5));
}

function updateInventorySnapshot(data) {
    const tbody = document.getElementById('inventorySnapshotBody');
    if (!tbody) return;
    tbody.innerHTML = data.map(p => {
        const low = p.stock < p.reorder;
        return `<tr><td>${p.name}</td><td>${parseInt(p.stock).toLocaleString('en-IN')} units</td><td><span class="badge ${low ? 'badge-danger' : 'badge-success'}">${low ? 'Low' : 'Good'}</span></td></tr>`;
    }).join('');
}

function filterInventory() {
    const search = document.getElementById('invSearch').value.toLowerCase();
    const status = document.getElementById('invStatusFilter').value.toLowerCase();
    const cat    = document.getElementById('invCategoryFilter').value;

    const filtered = inventoryData.filter(p => {
        const matchSearch = !search ||
            p.name.toLowerCase().includes(search) ||
            p.batch.toLowerCase().includes(search) ||
            p.category.toLowerCase().includes(search);

        const isLow = p.stock < p.reorder;
        const isCritical = p.stock <= p.reorder * 0.2;
        const matchStatus = !status ||
            (status === 'low' && isLow && !isCritical) ||
            (status === 'good' && !isLow) ||
            (status === 'critical' && isCritical);

        const matchCat = !cat || p.category === cat;

        return matchSearch && matchStatus && matchCat;
    });

    renderInventory(filtered);
}

function showFinishedGoods() {
    showModule('inventory');
    const statusFilter = document.getElementById('invStatusFilter');
    if (statusFilter) {
        statusFilter.value = '';
        filterInventory();
    }
}

function showStockAlerts() {
    showModule('stock-alerts');
}

function openAddProductModal() {
    // Auto-generate batch number
    const nextBatch = 'B2024-' + String(inventoryData.length + 93).padStart(3, '0');
    const batchEl = document.getElementById('newBatchNo');
    if (batchEl) batchEl.value = nextBatch;
    openModal('addProductModal');
}

function saveProduct() {
    const code     = document.getElementById('newProductCode').value.trim();
    const name     = document.getElementById('newProductName').value.trim();
    const genName  = document.getElementById('newGenericName').value.trim();
    const category = document.getElementById('newProductCategory').value;
    const strength = document.getElementById('newStrength').value.trim();
    const packSize = document.getElementById('newPackSize').value.trim();
    const mrp      = document.getElementById('newMRP').value.trim();
    const status   = document.getElementById('newStatus').value;

    if (!code || !name) {
        showToast('Product Code and Name are required', 'danger');
        return;
    }

    const tbody = document.getElementById('productsBody');
    if (tbody) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="width: 32px; height: 32px; border-radius: 6px; background: rgba(16, 185, 129, 0.2); color: #10b981; display: flex; align-items: center; justify-content: center;"><i class="fa-solid fa-box-open"></i></div>
                    <div>
                        <div style="font-weight: 600; color: var(--text-primary);">${name}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${code}</div>
                    </div>
                </div>
            </td>
            <td style="color: var(--text-secondary);">${genName || '-'}</td>
            <td><span style="background: rgba(255,255,255,0.05); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; color: var(--text-secondary);">${category || '-'}</span></td>
            <td>
                <div style="color: var(--text-secondary);">${strength || '-'}</div>
                <div style="font-size: 0.7rem; color: var(--text-muted);">${packSize || '-'}</div>
            </td>
            <td style="font-weight: 600;">$ ${mrp || '0.00'}</td>
            <td><span class="badge badge-${status === 'active' ? 'success' : 'danger'}" style="background: ${status === 'active' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}; color: ${status === 'active' ? '#10b981' : '#ef4444'};">${status === 'active' ? 'Active' : 'Inactive'}</span></td>
            <td style="text-align: right;">
                <button class="btn-icon" onclick="openEditCatalogProduct('${code}', '${name}', '${genName}', '${category}', '${strength}', '${packSize}', '${mrp}', '${ptr}', '${pts}', '${hsn}', '${gst}', '${shelfLife}', '${storage}', '${registration}', '${status}')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon danger" onclick="this.closest('tr').remove(); updateCatalogProductCount(); showToast('Product removed', 'error')"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);
        
        // Update product count
        const subtitle = document.querySelector('#module-products .page-subtitle');
        if (subtitle) {
            const count = tbody.querySelectorAll('tr').length;
            subtitle.textContent = `${count} total products`;
        }
    }

    closeModal('addProductModal');
    resetForm(['newProductCode', 'newProductName', 'newGenericName', 'newProductCategory', 'newStrength', 'newPackSize', 'newMRP', 'newPTR', 'newPTS', 'newHSN', 'newGST', 'newShelfLife', 'newStorage', 'newRegistration']);
    showToast(`Product "${name}" added successfully!`, 'success');
}

function saveVendor() {
    const code = document.getElementById('newVendorCode').value.trim();
    const company = document.getElementById('newVendorCompany').value.trim();
    const contact = document.getElementById('newVendorContact').value.trim();
    const category = document.getElementById('newVendorCategory').value;
    const email = document.getElementById('newVendorEmail').value.trim();
    const phone = document.getElementById('newVendorPhone').value.trim();
    const city = document.getElementById('newVendorCity').value.trim();
    const country = document.getElementById('newVendorCountry').value.trim();
    const rating = document.getElementById('newVendorRating').value.trim() || '4.5';
    const status = document.getElementById('newVendorStatus').value || 'Pending';

    if (!code || !company) {
        showToast('Vendor Code and Company Name are required', 'danger');
        return;
    }

    const tbody = document.getElementById('vendorsBody');
    if (tbody) {
        const locationText = [city, country].filter(Boolean).join(', ') || 'Pakistan';
        const isApproved = status.toLowerCase() === 'approved';
        const isRejected = status.toLowerCase() === 'rejected';
        const badgeClass = isApproved ? 'badge-success' : (isRejected ? 'badge-danger' : 'badge-warning');
        const badgeBg = isApproved ? 'rgba(16, 185, 129, 0.2)' : (isRejected ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)');
        const badgeColor = isApproved ? '#10b981' : (isRejected ? '#ef4444' : '#f59e0b');

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="width: 32px; height: 32px; border-radius: 6px; background: rgba(99, 102, 241, 0.2); color: #6366f1; display: flex; align-items: center; justify-content: center;"><i class="fa-solid fa-building"></i></div>
                    <div>
                        <div style="font-weight: 600; color: var(--text-primary);">${company}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${code}</div>
                    </div>
                </div>
            </td>
            <td>
                <div style="color: var(--text-secondary);">${contact || '-'}</div>
                <div style="font-size: 0.7rem; color: var(--text-muted);">${email || phone || '-'}</div>
            </td>
            <td style="color: var(--text-secondary);">${category || '-'}</td>
            <td>
                <div style="color: var(--text-secondary);"><i class="fa-solid fa-location-dot" style="color: var(--text-muted); margin-right: 4px;"></i> ${locationText}</div>
            </td>
            <td><div style="color: var(--text-primary); font-weight: 600;"><i class="fa-solid fa-star" style="color: #eab308; margin-right: 4px;"></i>${parseFloat(rating).toFixed(1)}</div></td>
            <td><span class="badge ${badgeClass}" style="background: ${badgeBg}; color: ${badgeColor};">${status}</span></td>
            <td><button class="btn-icon"><i class="fa-solid fa-ellipsis"></i></button></td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);

        // Update vendor count
        const subtitle = document.querySelector('#module-vendors .page-subtitle');
        if (subtitle) {
            const count = tbody.querySelectorAll('tr').length;
            subtitle.textContent = `${count} total vendors`;
        }
    }

    closeModal('addVendorModal');
    resetForm(['newVendorCode', 'newVendorCompany', 'newVendorContact', 'newVendorCategory', 'newVendorEmail', 'newVendorPhone', 'newVendorAddress', 'newVendorCity', 'newVendorCountry', 'newVendorGST', 'newVendorDrugLicense', 'newVendorPaymentTerms', 'newVendorRating']);
    showToast(`Vendor "${company}" created successfully!`, 'success');
}

function calcPOTotal() {
    const sub = parseFloat(document.getElementById('newPOSubtotal').value) || 0;
    const tax = parseFloat(document.getElementById('newPOTax').value) || 0;
    document.getElementById('newPOTotal').value = (sub + tax).toFixed(2);
}

function savePurchaseOrder() {
    const poNumber = document.getElementById('newPONumber').value.trim();
    const vendor = document.getElementById('newPOVendor').value;
    const orderDate = document.getElementById('newPOOrderDate').value;
    const expectedDate = document.getElementById('newPOExpectedDate').value;
    const subtotal = parseFloat(document.getElementById('newPOSubtotal').value) || 0;
    const tax = parseFloat(document.getElementById('newPOTax').value) || 0;
    const total = parseFloat(document.getElementById('newPOTotal').value) || (subtotal + tax);
    const status = document.getElementById('newPOStatus').value || 'Draft';

    if (!poNumber || !vendor) {
        showToast('PO Number and Vendor are required', 'danger');
        return;
    }

    const tbody = document.getElementById('purchaseOrdersBody');
    if (tbody) {
        if (tbody.innerHTML.includes('No purchase orders found')) {
            tbody.innerHTML = '';
        }

        let badgeStyle = 'background: rgba(148, 163, 184, 0.2); color: #94a3b8;';
        if (status === 'Approved' || status === 'Completed') {
            badgeStyle = 'background: rgba(16, 185, 129, 0.2); color: #10b981;';
        } else if (status === 'Pending') {
            badgeStyle = 'background: rgba(245, 158, 11, 0.2); color: #f59e0b;';
        } else if (status === 'Cancelled') {
            badgeStyle = 'background: rgba(239, 68, 68, 0.2); color: #ef4444;';
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="font-weight: 600; color: var(--text-primary);">${poNumber}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${vendor}</div>
            </td>
            <td style="color: var(--text-secondary);">${orderDate || '-'}</td>
            <td style="color: var(--text-secondary);">${expectedDate || '-'}</td>
            <td style="font-weight: 600; color: var(--text-primary);">Rs. ${total.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
            <td><span class="badge" style="${badgeStyle}">${status}</span></td>
            <td style="text-align: right;">
                <button class="btn-icon" onclick="openEditPO('${poNumber}', '${vendor}', '${orderDate}', '${expectedDate}', '${subtotal}', '${tax}', '${total}', '${status}', '')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon danger" onclick="this.closest('tr').remove(); updatePOCount(); showToast('PO removed', 'error')"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);

        const subtitle = document.querySelector('#module-purchase-orders .page-subtitle');
        if (subtitle) {
            const count = tbody.querySelectorAll('tr').length;
            subtitle.textContent = `${count} total order${count === 1 ? '' : 's'}`;
        }
    }

    closeModal('createPOModal');
    resetForm(['newPONumber', 'newPOVendor', 'newPOOrderDate', 'newPOExpectedDate', 'newPOSubtotal', 'newPOTax', 'newPOTotal', 'newPONotes']);
    showToast(`Purchase Order "${poNumber}" created successfully!`, 'success');
}

function printPurchaseOrders() {
    window.print();
}

function saveGRN() {
    const grnNo = document.getElementById('newGRNNumber').value.trim();
    const poRef = document.getElementById('newGRNPONumber').value.trim();
    const supplier = document.getElementById('newGRNSupplier').value;
    const date = document.getElementById('newGRNDate').value || new Date().toISOString().split('T')[0];
    const material = document.getElementById('newGRNMaterial').value.trim();
    const batch = document.getElementById('newGRNBatch').value.trim();
    const qty = document.getElementById('newGRNQty').value.trim();
    const unit = document.getElementById('newGRNUnit').value;
    const invoice = document.getElementById('newGRNInvoice').value.trim();
    const qcStatus = document.getElementById('newGRNQCStatus').value || 'Pending QC';

    if (!grnNo || !poRef || !supplier || !material) {
        showToast('GRN No, PO Ref, Supplier and Material are required', 'danger');
        return;
    }

    const tbody = document.getElementById('grnTableBody');
    if (tbody) {
        let badgeBg = 'rgba(245, 158, 11, 0.2)';
        let badgeColor = '#f59e0b';
        let badgeClass = 'badge-warning';

        if (qcStatus === 'QC Passed') {
            badgeBg = 'rgba(16, 185, 129, 0.2)';
            badgeColor = '#10b981';
            badgeClass = 'badge-success';
        } else if (qcStatus === 'Rejected') {
            badgeBg = 'rgba(239, 68, 68, 0.2)';
            badgeColor = '#ef4444';
            badgeClass = 'badge-danger';
        } else if (qcStatus === 'Quarantine') {
            badgeBg = 'rgba(168, 85, 247, 0.2)';
            badgeColor = '#a855f7';
            badgeClass = 'badge-purple';
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="font-weight: 600; color: var(--text-primary);">${grnNo}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${batch ? 'Batch: ' + batch : '-'}</div>
            </td>
            <td><span style="background: rgba(255,255,255,0.05); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem;">${poRef}</span></td>
            <td>
                <div style="color: var(--text-primary); font-weight: 500;">${supplier}</div>
            </td>
            <td style="color: var(--text-secondary);">${date}</td>
            <td>
                <div style="color: var(--text-primary); font-weight: 500;">${material}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${qty ? qty + ' ' + unit : '-'}</div>
            </td>
            <td style="color: var(--text-secondary);">${invoice || '-'}</td>
            <td><span class="badge ${badgeClass}" style="background: ${badgeBg}; color: ${badgeColor};">${qcStatus}</span></td>
            <td style="white-space: nowrap;">
                <button class="btn-icon" onclick="printGRNSlip(this)" title="Print GRN Slip" style="margin-right: 0.35rem; color: #0d9488;"><i class="fa-solid fa-print"></i></button>
                <button class="btn-icon" onclick="viewGRNReceipt(this)" title="View Details"><i class="fa-solid fa-eye"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);

        // Update counts
        const totalEl = document.getElementById('grnTotalCount');
        if (totalEl) totalEl.textContent = tbody.querySelectorAll('tr').length;
        if (qcStatus === 'QC Passed') {
            const passEl = document.getElementById('grnPassedCount');
            if (passEl) passEl.textContent = parseInt(passEl.textContent || 0) + 1;
        } else if (qcStatus === 'Pending QC') {
            const pendEl = document.getElementById('grnPendingCount');
            if (pendEl) pendEl.textContent = parseInt(pendEl.textContent || 0) + 1;
        }
    }

    closeModal('createGRNModal');
    resetForm(['newGRNNumber', 'newGRNPONumber', 'newGRNSupplier', 'newGRNDate', 'newGRNMaterial', 'newGRNBatch', 'newGRNQty', 'newGRNInvoice', 'newGRNReceivedBy', 'newGRNNotes']);
    showToast(`GRN "${grnNo}" created successfully!`, 'success');
}

function filterGRN() {
    const search = (document.getElementById('grnSearchInput')?.value || '').toLowerCase();
    const status = document.getElementById('grnStatusFilter')?.value || '';
    const rows = document.querySelectorAll('#grnTableBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const matchesSearch = !search || text.includes(search);
        const matchesStatus = !status || text.includes(status);
        row.style.display = (matchesSearch && matchesStatus) ? '' : 'none';
    });
}

function getRowGRNData(btn) {
    const tr = btn.closest('tr');
    if (!tr) return null;
    const tds = tr.querySelectorAll('td');
    return {
        grnNo: tds[0]?.querySelector('div:first-child')?.textContent?.trim() || 'GRN-2024-001',
        batch: tds[0]?.querySelector('div:nth-child(2)')?.textContent?.replace('Batch:', '').trim() || 'BT-8891',
        poRef: tds[1]?.textContent?.trim() || 'PO-2024-0456',
        supplier: tds[2]?.querySelector('div:first-child')?.textContent?.trim() || 'ChemBase Corp',
        date: tds[3]?.textContent?.trim() || '2024-09-18',
        material: tds[4]?.querySelector('div:first-child')?.textContent?.trim() || 'Paracetamol API',
        qty: tds[4]?.querySelector('div:nth-child(2)')?.textContent?.trim() || '500 kg',
        invoice: tds[5]?.textContent?.trim() || 'INV-8910',
        status: tds[6]?.textContent?.trim() || 'QC Passed'
    };
}

function openGRNSlipModal(data) {
    const content = document.getElementById('grnSlipContent');
    if (!content) return;

    content.innerHTML = `
        <div style="border: 1px solid var(--border); border-radius: 8px; padding: 1.5rem; background: var(--bg-surface); font-family: inherit;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid var(--border); padding-bottom: 1rem; margin-bottom: 1.25rem;">
                <div>
                    <h2 style="margin: 0; font-size: 1.3rem; font-weight: 800; color: #0d9488; letter-spacing: -0.02em;">PharmaCare Labs Ltd.</h2>
                    <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.2rem;">Plot 42, Biotech Pharma Park, Mumbai 400076</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">Drug Lic: DL-MH-102934 | GSTIN: 27AAAAA0000A1Z5</div>
                </div>
                <div style="text-align: right;">
                    <div style="background: rgba(13, 148, 136, 0.15); color: #0d9488; font-weight: 800; font-size: 0.85rem; padding: 0.35rem 0.85rem; border-radius: 6px; display: inline-block;">GOODS RECEIVED NOTE</div>
                    <div style="font-weight: 700; font-size: 1.1rem; color: var(--text-primary); margin-top: 0.4rem;">${data.grnNo}</div>
                    <div style="font-size: 0.78rem; color: var(--text-secondary);">Date: <strong>${data.date}</strong></div>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; background: var(--bg-card2); padding: 1rem; border-radius: 6px; margin-bottom: 1.25rem; font-size: 0.82rem;">
                <div>
                    <div style="color: var(--text-muted); font-size: 0.72rem; text-transform: uppercase; font-weight: 600;">Supplier / Vendor</div>
                    <div style="font-weight: 700; color: var(--text-primary); font-size: 0.95rem; margin-top: 0.15rem;">${data.supplier}</div>
                    <div style="color: var(--text-secondary); font-size: 0.75rem;">Verified Approved Vendor</div>
                </div>
                <div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
                        <span style="color: var(--text-muted);">PO Reference:</span>
                        <strong style="color: var(--text-primary);">${data.poRef}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.3rem;">
                        <span style="color: var(--text-muted);">Invoice / Challan:</span>
                        <strong style="color: var(--text-primary);">${data.invoice}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: var(--text-muted);">QC Disposition:</span>
                        <span class="badge" style="background: ${data.status.includes('Passed') ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}; color: ${data.status.includes('Passed') ? '#10b981' : '#f59e0b'};">${data.status}</span>
                    </div>
                </div>
            </div>

            <table class="data-table" style="margin-bottom: 1.5rem;">
                <thead>
                    <tr>
                        <th style="font-size: 0.75rem;">MATERIAL DESCRIPTION</th>
                        <th style="font-size: 0.75rem;">BATCH / LOT NO</th>
                        <th style="font-size: 0.75rem;">QUANTITY</th>
                        <th style="font-size: 0.75rem;">CONTAINER STATUS</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>${data.material}</strong></td>
                        <td><code>${data.batch}</code></td>
                        <td><strong style="color: #0d9488;">${data.qty}</strong></td>
                        <td><span style="color: #10b981; font-weight: 600;">Sealed / Intact</span></td>
                    </tr>
                </tbody>
            </table>

            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; margin-top: 2rem; padding-top: 1.5rem; border-top: 1px dashed var(--border); text-align: center; font-size: 0.75rem;">
                <div>
                    <div style="border-bottom: 1px solid var(--border); height: 35px; margin-bottom: 0.35rem;"></div>
                    <div style="color: var(--text-muted);">Store Incharge</div>
                </div>
                <div>
                    <div style="border-bottom: 1px solid var(--border); height: 35px; margin-bottom: 0.35rem;"></div>
                    <div style="color: var(--text-muted);">Quality Inspector</div>
                </div>
                <div>
                    <div style="border-bottom: 1px solid var(--border); height: 35px; margin-bottom: 0.35rem;"></div>
                    <div style="color: var(--text-muted);">Warehouse Manager</div>
                </div>
            </div>
        </div>
    `;

    openModal('grnSlipModal');
}

function printGRNSlip(btn) {
    const data = getRowGRNData(btn);
    if (data) {
        openGRNSlipModal(data);
        setTimeout(() => {
            window.print();
        }, 300);
    }
}

function viewGRNReceipt(btn) {
    const data = getRowGRNData(btn);
    if (data) {
        openGRNSlipModal(data);
    }
}

function triggerGRNPrint() {
    window.print();
}

function saveRawMaterial() {
    const code = document.getElementById('newRMCode').value.trim();
    const name = document.getElementById('newRMName').value.trim();
    const category = document.getElementById('newRMCategory').value || 'API';
    const unit = document.getElementById('newRMUnit').value || 'kg';
    const stock = parseFloat(document.getElementById('newRMStock').value) || 0;
    const min = parseFloat(document.getElementById('newRMMin').value) || 0;
    const reorder = parseFloat(document.getElementById('newRMReorder').value) || 0;
    const price = parseFloat(document.getElementById('newRMPrice').value) || 0;
    const status = document.getElementById('newRMStatus').value || 'Active';

    if (!code || !name) {
        showToast('Material Code and Name are required', 'danger');
        return;
    }

    const tbody = document.getElementById('rawMaterialsBody');
    if (tbody) {
        const isLow = stock <= min;
        const statusBadge = isLow
            ? `<span class="badge badge-warning" style="background: rgba(245, 158, 11, 0.2); color: #f59e0b;">Low Stock</span>`
            : (status === 'Active'
                ? `<span class="badge badge-success" style="background: rgba(16, 185, 129, 0.2); color: #10b981;">Active</span>`
                : `<span class="badge badge-danger" style="background: rgba(239, 68, 68, 0.2); color: #ef4444;">Inactive</span>`);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="width: 32px; height: 32px; border-radius: 6px; background: rgba(13, 148, 136, 0.2); color: #0d9488; display: flex; align-items: center; justify-content: center;"><i class="fa-solid fa-flask"></i></div>
                    <div>
                        <div style="font-weight: 600; color: var(--text-primary);">${name}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${code}</div>
                    </div>
                </div>
            </td>
            <td><span style="background: rgba(255,255,255,0.05); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem;">${category}</span></td>
            <td><strong style="color: ${isLow ? '#f59e0b' : '#10b981'};">${stock.toLocaleString()} ${unit}</strong></td>
            <td style="color: var(--text-secondary);">Min: ${min} | Reorder: ${reorder}</td>
            <td style="font-weight: 600; color: var(--text-primary);">Rs. ${price.toFixed(2)}</td>
            <td>${statusBadge}</td>
            <td><button class="btn-icon"><i class="fa-solid fa-ellipsis"></i></button></td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);

        const subtitle = document.querySelector('#module-raw-materials .page-subtitle');
        if (subtitle) {
            const count = tbody.querySelectorAll('tr').length;
            subtitle.textContent = `${count} total raw materials`;
        }
    }

    closeModal('addRawMaterialModal');
    resetForm(['newRMCode', 'newRMName', 'newRMCategory', 'newRMUnit', 'newRMStock', 'newRMMin', 'newRMReorder', 'newRMPrice', 'newRMShelfLife', 'newRMStorage']);
    showToast(`Raw Material "${name}" created successfully!`, 'success');
}

function filterRawMaterials() {
    const search = (document.getElementById('rmSearchInput')?.value || '').toLowerCase();
    const rows = document.querySelectorAll('#rawMaterialsBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = (!search || text.includes(search)) ? '' : 'none';
    });
}

// ============================================
// FORMULATIONS
// ============================================
function addIngredientRow() {
    const container = document.getElementById('ingredientRows');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'form-row';
    row.style.alignItems = 'flex-end';
    row.innerHTML = `
        <div class="form-group" style="flex: 2;"><label>Ingredient Name</label><input type="text" placeholder="e.g. Lactose" class="form-control frm-ingredient-name"></div>
        <div class="form-group" style="flex: 1;"><label>Category</label>
            <select class="form-control frm-ingredient-cat">
                <option>API</option><option>Diluent</option><option>Binder</option><option>Disintegrant</option><option>Lubricant</option><option>Coating</option><option>Preservative</option><option>Sweetener</option><option>Solvent</option>
            </select>
        </div>
        <div class="form-group" style="flex: 0.8;"><label>Qty per unit</label><input type="text" placeholder="50 mg" class="form-control frm-ingredient-qty"></div>
        <div class="form-group" style="flex: 0.5;"><label>% w/w</label><input type="text" placeholder="8.33" class="form-control frm-ingredient-pct"></div>
        <button class="btn-icon danger" onclick="this.closest('.form-row').remove()" style="margin-bottom: 0.85rem; flex-shrink: 0;" title="Remove"><i class="fa-solid fa-trash"></i></button>
    `;
    container.appendChild(row);
}

function saveFormulation() {
    const code = document.getElementById('newFRMCode').value.trim();
    const name = document.getElementById('newFRMName').value.trim();
    const product = document.getElementById('newFRMProduct').value;
    const form = document.getElementById('newFRMForm').value;
    const batchSize = document.getElementById('newFRMBatchSize').value.trim();
    const version = document.getElementById('newFRMVersion').value.trim() || 'v1.0';
    const status = document.getElementById('newFRMStatus').value || 'Draft';

    if (!code || !name || !product || !form) {
        showToast('Code, Name, Product and Dosage Form are required', 'danger');
        return;
    }

    // Collect ingredients
    const ingredientNames = document.querySelectorAll('.frm-ingredient-name');
    const ingredients = [];
    ingredientNames.forEach(el => {
        const val = el.value.trim();
        if (val) ingredients.push(val);
    });

    const tbody = document.getElementById('formulationsBody');
    if (tbody) {
        const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];
        const color = colors[tbody.querySelectorAll('tr').length % colors.length];

        let badgeBg, badgeColor, badgeClass;
        if (status === 'Approved') {
            badgeBg = 'rgba(16, 185, 129, 0.2)'; badgeColor = '#10b981'; badgeClass = 'badge-success';
        } else if (status === 'Under Review') {
            badgeBg = 'rgba(245, 158, 11, 0.2)'; badgeColor = '#f59e0b'; badgeClass = 'badge-warning';
        } else {
            badgeBg = 'rgba(148, 163, 184, 0.2)'; badgeColor = '#94a3b8'; badgeClass = 'badge-blue';
        }

        // Build ingredient tags
        let ingredientHTML = '';
        if (ingredients.length > 0) {
            ingredientHTML += `<span style="background: rgba(99,102,241,0.1); color: #818cf8; font-size: 0.68rem; padding: 0.15rem 0.4rem; border-radius: 4px;">${ingredients[0]}</span>`;
            if (ingredients.length > 1) {
                ingredientHTML += `<span style="background: rgba(99,102,241,0.1); color: #818cf8; font-size: 0.68rem; padding: 0.15rem 0.4rem; border-radius: 4px;">+${ingredients.length - 1} more</span>`;
            }
        } else {
            ingredientHTML = '<span style="color: var(--text-muted); font-size: 0.75rem;">—</span>';
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="width: 32px; height: 32px; border-radius: 6px; background: ${color}33; color: ${color}; display: flex; align-items: center; justify-content: center;"><i class="fa-solid fa-flask-vial"></i></div>
                    <div>
                        <div style="font-weight: 600; color: var(--text-primary);">${name}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${code}</div>
                    </div>
                </div>
            </td>
            <td style="color: var(--text-secondary);">${product}</td>
            <td><span style="background: ${color}1a; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; color: ${color};">${form}</span></td>
            <td style="font-weight: 600; color: var(--text-primary);">${batchSize || '—'}</td>
            <td><div style="display: flex; gap: 0.3rem; flex-wrap: wrap;">${ingredientHTML}</div></td>
            <td><span style="background: rgba(255,255,255,0.05); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem;">${version}</span></td>
            <td><span class="badge ${badgeClass}" style="background: ${badgeBg}; color: ${badgeColor};">${status}</span></td>
            <td style="white-space: nowrap;">
                <button class="btn-icon" onclick="viewFormulationDetail(this)" title="View Details"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon" title="Edit" onclick="openEditFormulation('${code}', '${name}', '${product}', '${form}', '${batchSize}', '${version}', '${status}', '24')" style="margin-left: 0.25rem;"><i class="fa-solid fa-pen"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);

        // Update counts
        const totalEl = document.getElementById('formulationTotalCount');
        if (totalEl) totalEl.textContent = tbody.querySelectorAll('tr').length;
        const subtitle = document.querySelector('#module-formulations .page-subtitle');
        if (subtitle) {
            const count = tbody.querySelectorAll('tr').length;
            subtitle.textContent = `${count} total formulation${count === 1 ? '' : 's'}`;
        }
    }

    closeModal('createFormulationModal');
    // Reset ingredient rows to just one
    const ingredientContainer = document.getElementById('ingredientRows');
    if (ingredientContainer) {
        ingredientContainer.innerHTML = `
            <div class="form-row" style="align-items: flex-end;">
                <div class="form-group" style="flex: 2;"><label>Ingredient Name</label><input type="text" placeholder="Paracetamol IP" class="form-control frm-ingredient-name"></div>
                <div class="form-group" style="flex: 1;"><label>Category</label>
                    <select class="form-control frm-ingredient-cat">
                        <option>API</option><option>Diluent</option><option>Binder</option><option>Disintegrant</option><option>Lubricant</option><option>Coating</option><option>Preservative</option><option>Sweetener</option><option>Solvent</option>
                    </select>
                </div>
                <div class="form-group" style="flex: 0.8;"><label>Qty per unit</label><input type="text" placeholder="500 mg" class="form-control frm-ingredient-qty"></div>
                <div class="form-group" style="flex: 0.5;"><label>% w/w</label><input type="text" placeholder="83.33" class="form-control frm-ingredient-pct"></div>
                <button class="btn-icon danger" onclick="this.closest('.form-row').remove()" style="margin-bottom: 0.85rem; flex-shrink: 0;" title="Remove"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
    }
    resetForm(['newFRMCode', 'newFRMName', 'newFRMProduct', 'newFRMForm', 'newFRMBatchSize', 'newFRMVersion', 'newFRMShelfLife', 'newFRMNotes']);
    showToast(`Formulation "${name}" created successfully!`, 'success');
}

function filterFormulations() {
    const search = (document.getElementById('formulationSearchInput')?.value || '').toLowerCase();
    const status = document.getElementById('formulationStatusFilter')?.value || '';
    const form = document.getElementById('formulationFormFilter')?.value || '';
    const rows = document.querySelectorAll('#formulationsBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const matchesSearch = !search || text.includes(search);
        const matchesStatus = !status || text.includes(status.toLowerCase());
        const matchesForm = !form || text.includes(form.toLowerCase());
        row.style.display = (matchesSearch && matchesStatus && matchesForm) ? '' : 'none';
    });
}

function viewFormulationDetail(btn) {
    const tr = btn.closest('tr');
    if (!tr) return;
    const tds = tr.querySelectorAll('td');
    const name = tds[0]?.querySelector('div div:first-child')?.textContent?.trim() || 'Formulation';
    const code = tds[0]?.querySelector('div div:nth-child(2)')?.textContent?.trim() || 'FRM-XXX';
    viewRowDetail(btn, `Formulation — ${name} (${code})`);
}

// ============================================
// BATCH RECORDS
// ============================================
function saveBatchRecord() {
    const batchNo = document.getElementById('newBatchNo').value.trim();
    const formulation = document.getElementById('newBatchFormulation').value;
    const size = document.getElementById('newBatchSize').value.trim();
    const startDate = document.getElementById('newBatchStartDate').value;

    if (!batchNo || !formulation || !size) {
        showToast('Batch Number, Formulation Ref, and Target Size are required', 'danger');
        return;
    }

    const tbody = document.getElementById('batchRecordsBody');
    if (tbody) {
        // Extract product name and form ref from the dropdown string
        // e.g. "FRM-001 - Paracetamol 650mg"
        const parts = formulation.split(' - ');
        const ref = parts[0] || formulation;
        const product = parts[1] || 'Unknown Product';
        const displayDate = startDate || new Date().toISOString().split('T')[0];

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div style="width: 28px; height: 28px; border-radius: 6px; background: rgba(148, 163, 184, 0.15); color: #94a3b8; display: flex; align-items: center; justify-content: center;"><i class="fa-solid fa-hashtag"></i></div>
                    <span style="font-weight: 600; color: var(--text-primary);">${batchNo}</span>
                </div>
            </td>
            <td>
                <div style="color: var(--text-primary); font-weight: 500;">${product}</div>
            </td>
            <td><span style="background: rgba(255,255,255,0.05); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.75rem; color: var(--text-muted);">${ref}</span></td>
            <td style="font-weight: 500;">${size}</td>
            <td style="color: var(--text-secondary);">${displayDate}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem;">
                    <div style="flex: 1; height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;"><div style="width: 0%; height: 100%; background: #94a3b8;"></div></div>
                    <span style="color: var(--text-muted);">0%</span>
                </div>
            </td>
            <td><span class="badge" style="background: rgba(148, 163, 184, 0.15); color: #cbd5e1;">Draft</span></td>
            <td style="white-space: nowrap;">
                <button class="btn-icon" title="Edit" onclick="openEditBatchRecord('${batchNo}', '${product}', '${ref}', '${size}', '${displayDate}', '0', 'Draft')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon" title="Start Batch" style="margin-left: 0.25rem;" onclick="showToast('Starting ${batchNo}...','success')"><i class="fa-solid fa-play"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);

        const totalEl = document.getElementById('batchRecordTotalCount');
        if (totalEl) totalEl.textContent = tbody.querySelectorAll('tr').length;
    }

    closeModal('newBatchRecordModal');
    resetForm(['newBatchNo', 'newBatchFormulation', 'newBatchSize', 'newBatchLine', 'newBatchStartDate', 'newBatchManager']);
    showToast(`Batch Record ${batchNo} created successfully`, 'success');
}

function filterBatchRecords() {
    const search = (document.getElementById('batchRecordSearchInput')?.value || '').toLowerCase();
    const status = document.getElementById('batchRecordStatusFilter')?.value || '';
    const rows = document.querySelectorAll('#batchRecordsBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const matchesSearch = !search || text.includes(search);
        const matchesStatus = !status || text.includes(status.toLowerCase());
        row.style.display = (matchesSearch && matchesStatus) ? '' : 'none';
    });
}

function openEditBatchRecord(batchNo, product, formRef, size, date, progress, status) {
    document.getElementById('editBatchNo').value = batchNo || '';
    document.getElementById('editBatchProduct').value = product || '';
    document.getElementById('editBatchSize').value = size || '';
    document.getElementById('editBatchProgress').value = progress || '0';
    // Set formulation select
    const frmSel = document.getElementById('editBatchFormulation');
    if (frmSel) {
        const opt = Array.from(frmSel.options).find(o => o.value === formRef || o.text === formRef);
        if (opt) opt.selected = true;
        else frmSel.options[0].selected = true;
    }
    // Set status select
    const stSel = document.getElementById('editBatchStatus');
    if (stSel) {
        const stOpt = Array.from(stSel.options).find(o => o.value === status);
        if (stOpt) stOpt.selected = true;
    }
    // Pre-fill date if valid
    const editDateEl = document.getElementById('editBatchDate');
    if (editDateEl && date && date !== '—') editDateEl.value = date;
    else if (editDateEl) editDateEl.value = '';
    openModal('editBatchRecordModal');
}

function saveEditBatchRecord() {
    const batchNo = document.getElementById('editBatchNo').value;
    const status = document.getElementById('editBatchStatus').value;
    // Update row in table if found
    const rows = document.querySelectorAll('#batchRecordsBody tr');
    rows.forEach(row => {
        const batchSpan = row.querySelector('span[style*="font-weight: 600"]');
        if (batchSpan && batchSpan.textContent.trim() === batchNo) {
            const statusTd = row.querySelector('td:nth-child(7) span');
            if (statusTd) statusTd.textContent = status;
        }
    });
    closeModal('editBatchRecordModal');
    showToast(`Batch Record ${batchNo} updated successfully`, 'success');
}

// ============================================
// PRODUCTION PLANNING
// ============================================
function saveProductionPlan() {
    const productSelection = document.getElementById('newPlanProduct').value;
    const qty = document.getElementById('newPlanQty').value.trim();
    const line = document.getElementById('newPlanLine').value;
    const startDate = document.getElementById('newPlanStart').value;
    const endDate = document.getElementById('newPlanEnd').value;

    if (!productSelection || !qty || !startDate || !endDate) {
        showToast('Please fill all required fields.', 'danger');
        return;
    }

    const tbody = document.getElementById('productionPlanBody');
    if (tbody) {
        // Simple extraction for demo: "Paracetamol 650mg (FRM-001)"
        const product = productSelection.split(' (')[0] || productSelection;
        const ref = productSelection.split(' (')[1]?.replace(')','') || 'FRM-XXX';
        
        // Calculate days difference
        const sDate = new Date(startDate);
        const eDate = new Date(endDate);
        const diffTime = Math.abs(eDate - sDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusive

        // Format dates as "Sep 24"
        const formatOptions = { month: 'short', day: 'numeric' };
        const displayStart = sDate.toLocaleDateString('en-US', formatOptions);
        const displayEnd = eDate.toLocaleDateString('en-US', formatOptions);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div style="font-weight: 600; color: var(--text-primary); font-size: 0.85rem;">${displayStart} - ${displayEnd}</div>
                <div style="font-size: 0.72rem; color: var(--text-muted);">${diffDays} Days</div>
            </td>
            <td><span style="background: rgba(59,130,246,0.1); color: #3b82f6; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; font-size: 0.8rem;">${line}</span></td>
            <td>
                <div style="color: var(--text-primary); font-weight: 500; font-size: 0.9rem;">${product}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${ref}</div>
            </td>
            <td style="font-weight: 600;">${qty}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.4rem;">
                    <i class="fa-solid fa-circle-check" style="color: #10b981;"></i> <span style="font-size: 0.8rem;">100% Available</span>
                </div>
            </td>
            <td><span class="badge badge-blue">Scheduled</span></td>
            <td style="white-space: nowrap;">
                <button class="btn-icon" title="View Plan" onclick="viewRowDetail(this,'Production Plan')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon" title="Edit Plan" onclick="openEditMPSPlan('${displayStart} - ${displayEnd}','${diffDays}','${line}','${product}','${ref}','${qty}','Scheduled')" style="margin-left: 0.25rem;"><i class="fa-solid fa-pen"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);

        const totalEl = document.getElementById('plannedBatchesCount');
        if (totalEl) {
            totalEl.textContent = parseInt(totalEl.textContent || '12') + 1;
        }
    }

    closeModal('scheduleProductionModal');
    resetForm(['newPlanProduct', 'newPlanQty', 'newPlanLine', 'newPlanStart', 'newPlanEnd', 'newPlanNotes']);
    showToast(`Production Plan scheduled successfully on ${line}`, 'success');
}

function filterProductionPlan() {
    const line = document.getElementById('planLineFilter')?.value || '';
    const status = document.getElementById('planStatusFilter')?.value || '';
    const rows = document.querySelectorAll('#productionPlanBody tr');

    rows.forEach(row => {
        const text = row.textContent;
        const matchesLine = !line || text.includes(line);
        const matchesStatus = !status || text.includes(status);
        row.style.display = (matchesLine && matchesStatus) ? '' : 'none';
    });
}

function openEditMPSPlan(dateRange, days, line, product, formRef, qty, status) {
    document.getElementById('editMPSDateRange').value = dateRange || '';
    document.getElementById('editMPSDays').value = days || '';
    document.getElementById('editMPSQty').value = qty || '';
    // Set Line select
    const lineSel = document.getElementById('editMPSLine');
    if (lineSel) {
        const lineOpt = Array.from(lineSel.options).find(o => o.text === line || o.value === line);
        if (lineOpt) lineOpt.selected = true;
    }
    // Set Product select
    const prodSel = document.getElementById('editMPSProduct');
    if (prodSel) {
        const prodOpt = Array.from(prodSel.options).find(o => o.text === product || o.value === product);
        if (prodOpt) prodOpt.selected = true;
    }
    // Set Formulation Ref select
    const frmSel = document.getElementById('editMPSFormRef');
    if (frmSel) {
        const frmOpt = Array.from(frmSel.options).find(o => o.text === formRef || o.value === formRef);
        if (frmOpt) frmOpt.selected = true;
    }
    // Set Status select
    const stSel = document.getElementById('editMPSStatus');
    if (stSel) {
        const stOpt = Array.from(stSel.options).find(o => o.value === status);
        if (stOpt) stOpt.selected = true;
    }
    document.getElementById('editMPSNotes').value = '';
    openModal('editMPSPlanModal');
}

function saveEditMPSPlan() {
    const line = document.getElementById('editMPSLine').value;
    const product = document.getElementById('editMPSProduct').value;
    const status = document.getElementById('editMPSStatus').value;
    closeModal('editMPSPlanModal');
    showToast(`Production plan for ${product} on ${line} updated — Status: ${status}`, 'success');
}

// ============================================
// CUSTOMERS
// ============================================
function saveCustomer() {
    const name = document.getElementById('newCustName').value.trim();
    const contact = document.getElementById('newCustContact').value.trim();
    const region = document.getElementById('newCustRegion').value;
    const status = document.getElementById('newCustStatus').value;

    if (!name || !contact) {
        showToast('Please provide Customer Name and Contact Number.', 'danger');
        return;
    }

    const tbody = document.getElementById('customersBody');
    if (tbody) {
        const id = 'CUST-' + Math.floor(Math.random() * 900 + 100);
        const tr = document.createElement('tr');
        const badgeClass = status === 'Active' ? 'badge-success' : 'badge-warning';
        
        tr.innerHTML = `
            <td>${id}</td>
            <td style="font-weight: 500;">${name}</td>
            <td>${contact}</td>
            <td>${region}</td>
            <td><span class="badge ${badgeClass}">${status}</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="View Detail" onclick="showToast('Viewing ${name}','info')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon" title="Edit" onclick="openEditCustomer('${id}','${name}','${contact}','${region}','${status}')" style="margin-left:0.25rem;"><i class="fa-solid fa-pen"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);
    }

    closeModal('newCustomerModal');
    resetForm(['newCustName', 'newCustContact', 'newCustEmail', 'newCustAddress', 'newCustCredit']);
    showToast(`Customer ${name} saved successfully`, 'success');
}

function filterCustomers() {
    const search = (document.getElementById('customerSearchInput')?.value || '').toLowerCase();
    const region = (document.getElementById('customerRegionFilter')?.value || '').toLowerCase();
    const status = (document.getElementById('customerStatusFilter')?.value || '').toLowerCase();
    const rows = document.querySelectorAll('#customersBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const matchSearch = !search || text.includes(search);
        const matchRegion = !region || text.includes(region);
        const matchStatus = !status || text.includes(status);
        row.style.display = (matchSearch && matchRegion && matchStatus) ? '' : 'none';
    });
}

function openEditCustomer(id, name, contact, region, status) {
    document.getElementById('editCustIdDisplay').textContent = id + ' — ' + name;
    document.getElementById('editCustName').value = name || '';
    document.getElementById('editCustContact').value = contact || '';
    document.getElementById('editCustEmail').value = '';
    document.getElementById('editCustAddress').value = '';
    document.getElementById('editCustCredit').value = '';
    // Set Region select
    const regSel = document.getElementById('editCustRegion');
    if (regSel) {
        const opt = Array.from(regSel.options).find(o => o.value === region);
        if (opt) opt.selected = true;
    }
    // Set Status select
    const stSel = document.getElementById('editCustStatus');
    if (stSel) {
        const opt = Array.from(stSel.options).find(o => o.value === status);
        if (opt) opt.selected = true;
    }
    openModal('editCustomerModal');
}

function saveEditCustomer() {
    const name = document.getElementById('editCustName').value.trim();
    const contact = document.getElementById('editCustContact').value.trim();
    if (!name || !contact) {
        showToast('Customer Name and Contact are required.', 'danger');
        return;
    }
    closeModal('editCustomerModal');
    showToast(`Customer "${name}" updated successfully.`, 'success');
}

// ============================================
// SALES ORDERS
// ============================================
function saveSaleOrder() {
    const customer = document.getElementById('newSaleCustomer').value;
    const rep = document.getElementById('newSaleRep').value;
    const product = document.getElementById('newSaleProduct').value;
    const qty = document.getElementById('newSaleQty').value.trim();
    const price = document.getElementById('newSalePrice').value.trim();
    const date = document.getElementById('newSaleDate').value;

    if (!customer || !product || !qty) {
        showToast('Please provide Customer, Product and Quantity.', 'danger');
        return;
    }

    const tbody = document.getElementById('salesOrdersBody');
    if (tbody) {
        const orderId = 'SO-24-' + Math.floor(Math.random() * 900 + 1000);
        const totalAmount = (parseFloat(qty) * parseFloat(price || '0')).toLocaleString();
        
        const displayDate = date || new Date().toISOString().split('T')[0];

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${orderId}</td>
            <td style="font-weight: 500;">${customer}</td>
            <td>${displayDate}</td>
            <td>$${totalAmount}</td>
            <td><span class="badge badge-blue">Processing</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="View Detail" onclick="showToast('Viewing ${orderId}','info')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon" title="Edit" onclick="openEditSaleOrder(this,'${orderId}','${customer}','${displayDate}','${totalAmount}','Processing')" style="margin-left:0.25rem;"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon" title="Delete" onclick="deleteSaleOrderRow(this,'${orderId}')" style="margin-left:0.25rem; color:#ef4444;"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.insertBefore(tr, tbody.firstChild);
    }

    closeModal('newSaleModal');
    resetForm(['newSaleCustomer', 'newSaleRep', 'newSaleProduct', 'newSaleQty', 'newSalePrice', 'newSaleDate']);
    showToast(`Sale Order successfully created!`, 'success');
}

function openEditSaleOrder(btn, orderId, customer, date, amount, status) {
    // Store reference to the row for inline update after save
    document.getElementById('editSaleOrderModal')._editRow = btn ? btn.closest('tr') : null;
    document.getElementById('editSOIdDisplay').textContent = orderId;
    // Set Customer
    const custSel = document.getElementById('editSOCustomer');
    const custOpt = Array.from(custSel.options).find(o => o.text === customer);
    if (custOpt) custOpt.selected = true;
    // Set Status
    const stSel = document.getElementById('editSOStatus');
    const stOpt = Array.from(stSel.options).find(o => o.value === status);
    if (stOpt) stOpt.selected = true;
    // Set Date
    document.getElementById('editSODate').value = date || '';
    // Set Amount
    document.getElementById('editSOAmount').value = amount || '';
    document.getElementById('editSONotes').value = '';
    openModal('editSaleOrderModal');
}

function saveEditSaleOrder() {
    const customer = document.getElementById('editSOCustomer').value;
    const status = document.getElementById('editSOStatus').value;
    const amount = document.getElementById('editSOAmount').value;
    const date = document.getElementById('editSODate').value;
    const modal = document.getElementById('editSaleOrderModal');
    const row = modal._editRow;

    if (row) {
        // Update customer cell
        row.cells[1].textContent = customer;
        // Update date cell
        if (date) row.cells[2].textContent = date;
        // Update amount cell
        if (amount) row.cells[3].textContent = '$' + parseFloat(amount).toLocaleString();
        // Update status badge
        const badgeMap = { 'Processing':'badge-blue', 'Dispatched':'badge-success', 'Delivered':'badge-success', 'Cancelled':'badge-danger', 'On Hold':'badge-warning' };
        row.cells[4].innerHTML = `<span class="badge ${badgeMap[status] || 'badge-blue'}">${status}</span>`;
    }

    closeModal('editSaleOrderModal');
    showToast(`Sale Order updated — ${customer} | ${status}`, 'success');
}

function deleteSaleOrderRow(btn, orderId) {
    if (!confirm(`Delete Sale Order ${orderId}? This cannot be undone.`)) return;
    const row = btn.closest('tr');
    row.style.transition = 'opacity 0.3s';
    row.style.opacity = '0';
    setTimeout(() => row.remove(), 300);
    showToast(`Sale Order ${orderId} deleted.`, 'danger');
}

function deleteProduct(id) {
    const product = inventoryData.find(p => p.id === id);
    if (!product) return;
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;

    inventoryData = inventoryData.filter(p => p.id !== id);
    renderInventory();
    showToast(`"${product.name}" deleted`, 'info');
    updateDashboardKPIs();
    apiCall('DELETE', `/inventory/${id}`);
}

function editProduct(id) {
    const p = inventoryData.find(x => x.id === id);
    if (!p) return;
    
    document.getElementById('editProductId').value = p.id;
    document.getElementById('editProductName').value = p.name;
    document.getElementById('editProductCategory').value = p.category;
    document.getElementById('editProductBatch').value = p.batch;
    document.getElementById('editProductPrice').value = p.price;
    document.getElementById('editProductStock').value = p.stock;
    document.getElementById('editProductReorder').value = p.reorder;
    document.getElementById('editProductMfg').value = p.mfg;
    document.getElementById('editProductExp').value = p.exp;
    
    openModal('editProductModal');
}

function saveProductEdit() {
    const id = parseInt(document.getElementById('editProductId').value);
    const p = inventoryData.find(x => x.id === id);
    if (!p) return;
    
    p.name = document.getElementById('editProductName').value.trim();
    p.category = document.getElementById('editProductCategory').value;
    p.price = parseFloat(document.getElementById('editProductPrice').value) || p.price;
    p.stock = parseInt(document.getElementById('editProductStock').value) || 0;
    p.reorder = parseInt(document.getElementById('editProductReorder').value) || 0;
    p.mfg = document.getElementById('editProductMfg').value || p.mfg;
    p.exp = document.getElementById('editProductExp').value || p.exp;
    
    closeModal('editProductModal');
    renderInventory();
    updateDashboardKPIs();
    showToast(`"${p.name}" updated successfully`, 'success');
}

function exportInventory() {
    const rows = [['Product','Category','Batch','Stock','Reorder','Status']];
    inventoryData.forEach(p => {
        const status = p.stock < p.reorder ? 'Low' : 'Good';
        rows.push([p.name, p.category, p.batch, p.stock, p.reorder, status]);
    });
    downloadCSV(rows, 'Inventory_Report.csv');
    showToast('Inventory exported as CSV', 'success');
}

// ============================================
// SALES
// ============================================
function renderSales(data) {
    data = data || salesData;
    const tbody = document.getElementById('salesBody');
    if (tbody) {
        tbody.innerHTML = data.map(s => {
            const statusClass = {
                'Completed': 'badge-success',
                'Pending':   'badge-warning',
                'Dispatched':'badge-blue'
            }[s.status] || 'badge-warning';

            return `<tr>
                <td><strong>${s.id}</strong></td>
                <td>${s.customer}</td>
                <td>${s.date}</td>
                <td>${s.rep}</td>
                <td>${s.items}</td>
                <td><strong>Rs. ${s.amount.toLocaleString('en-IN')}</strong></td>
                <td><span class="badge ${statusClass}">${s.status}</span></td>
                <td>
                    <button class="btn-icon" title="View"><i class="fa-solid fa-eye"></i></button>
                    <button class="btn-icon" title="Invoice"><i class="fa-solid fa-file-invoice"></i></button>
                    ${s.status === 'Pending' ? `<button class="btn-icon success" onclick="dispatchOrder('${s.id}', this)" title="Dispatch"><i class="fa-solid fa-truck"></i></button>` : ''}
                </td>
            </tr>`;
        }).join('');
    }
    renderSalesDashboardTable(data);
}

function filterSales() {
    const search = document.getElementById('salesSearch').value.toLowerCase();
    const staff  = document.getElementById('salesStaffFilter').value;
    const status = document.getElementById('salesStatusFilter').value;

    const filtered = salesData.filter(s => {
        const matchSearch = !search ||
            s.id.toLowerCase().includes(search) ||
            s.customer.toLowerCase().includes(search) ||
            s.rep.toLowerCase().includes(search);
        const matchStaff  = !staff  || s.rep === staff;
        const matchStatus = !status || s.status === status;
        return matchSearch && matchStaff && matchStatus;
    });

    renderSales(filtered);
}

function showNewSaleModal()  { openModal('newSaleModal'); }
function showAddUserModal()  { openModal('addUserModal'); }

function saveSaleOrder() {
    const customer = document.getElementById('newSaleCustomer').value;
    const rep      = document.getElementById('newSaleRep').value;
    const product  = document.getElementById('newSaleProduct').value;
    const qty      = parseInt(document.getElementById('newSaleQty').value) || 0;
    const price    = parseFloat(document.getElementById('newSalePrice').value) || 0;
    const date     = document.getElementById('newSaleDate').value || new Date().toISOString().slice(0,10);

    if (!customer || !rep || !product || qty <= 0) {
        showToast('Please fill all required fields', 'danger');
        return;
    }

    const newOrder = {
        id: 'SO-2024-' + String(salesData.length + 129).padStart(4, '0'),
        customer, date, rep, items: 1,
        amount: qty * price,
        status: 'Pending'
    };

    salesData.unshift(newOrder);
    renderSales();
    closeModal('newSaleModal');
    showToast(`Order ${newOrder.id} created for ${customer}`, 'success');
    apiCall('POST', '/sales/orders', newOrder);
}

function dispatchOrder(id, btn) {
    const order = salesData.find(s => s.id === id);
    if (order) { order.status = 'Dispatched'; }
    renderSales();
    showToast(`Order ${id} dispatched!`, 'info');
}

function exportSales() {
    const rows = [['Order ID','Customer','Date','Sales Rep','Items','Amount','Status']];
    salesData.forEach(s => rows.push([s.id, s.customer, s.date, s.rep, s.items, s.amount, s.status]));
    downloadCSV(rows, 'Sales_Report.csv');
    showToast('Sales report exported', 'success');
}

// ============================================
// MAIN INVOICES
// ============================================
let invoiceData = [
    { id: 'INV-2026-001', customer: 'City Hospital',     date: '2026-09-20', dueDate: '2026-10-20', subtotal: 54000, discount: 0,  discountType: 'pct',  discountAmount: 0,    total: 54000, paid: 54000, status: 'Paid' },
    { id: 'INV-2026-002', customer: 'MediCare Pharmacy', date: '2026-09-21', dueDate: '2026-10-21', subtotal: 35000, discount: 2500, discountType: 'flat', discountAmount: 2500, total: 32500, paid: 10000, status: 'Pending' },
    { id: 'INV-2026-003', customer: 'Apollo Clinic',     date: '2026-08-15', dueDate: '2026-09-15', subtotal: 14000, discount: 10, discountType: 'pct',  discountAmount: 1400, total: 12600, paid: 0,     status: 'Overdue' }
];

function _computeInvoiceAmounts(subtotal, discountVal, discountType) {
    const sub  = Math.max(0, parseFloat(subtotal) || 0);
    const disc = Math.max(0, parseFloat(discountVal) || 0);
    let discountAmount = discountType === 'flat' ? disc : (sub * disc / 100);
    if (discountAmount > sub) discountAmount = sub;
    const netTotal = Math.max(0, sub - discountAmount);
    return {
        subtotal: Math.round(sub * 100) / 100,
        discount: disc,
        discountType: discountType === 'flat' ? 'flat' : 'pct',
        discountAmount: Math.round(discountAmount * 100) / 100,
        total: Math.round(netTotal * 100) / 100
    };
}

function calcInvoiceNetTotal(prefix) {
    const subEl      = document.getElementById(prefix + 'InvSubtotal');
    const discEl     = document.getElementById(prefix + 'InvDiscount');
    const discTypeEl = document.getElementById(prefix + 'InvDiscountType');
    const totalEl    = document.getElementById(prefix + 'InvTotal');

    const res = _computeInvoiceAmounts(
        subEl ? subEl.value : 0,
        discEl ? discEl.value : 0,
        discTypeEl ? discTypeEl.value : 'pct'
    );

    if (totalEl) totalEl.value = res.total.toFixed(2);
    setEl(prefix + 'InvSumSub', 'Rs. ' + res.subtotal.toLocaleString('en-IN'));
    setEl(prefix + 'InvSumDisc', '- Rs. ' + res.discountAmount.toLocaleString('en-IN') + (res.discount > 0 && res.discountType === 'pct' ? ` (${res.discount}%)` : ''));
    setEl(prefix + 'InvSumNet', 'Rs. ' + res.total.toLocaleString('en-IN'));
    return res;
}

function openCreateInvoiceModal() {
    resetForm(['newInvNo', 'newInvCustomer', 'newInvSubtotal', 'newInvDiscount', 'newInvTotal', 'newInvPaid']);
    const nextNo = 'INV-2026-' + String(invoiceData.length + 1).padStart(3, '0');
    const noEl = document.getElementById('newInvNo');
    if (noEl) noEl.value = nextNo;
    const today = new Date().toISOString().slice(0, 10);
    const dEl = document.getElementById('newInvDate');
    const dueEl = document.getElementById('newInvDueDate');
    if (dEl) dEl.value = today;
    if (dueEl) dueEl.value = today;
    const dtEl = document.getElementById('newInvDiscountType');
    if (dtEl) dtEl.value = 'pct';
    calcInvoiceNetTotal('new');
    openModal('addInvoiceModal');
}

function _formatDiscountLabel(inv) {
    const discAmt = inv.discountAmount || 0;
    if (discAmt <= 0) return '<span style="color:var(--text-muted);">—</span>';
    const suffix = inv.discountType === 'pct' && inv.discount ? ` (${inv.discount}%)` : '';
    return `<span style="color:#f59e0b; font-weight:600;">- Rs. ${discAmt.toLocaleString('en-IN')}${suffix}</span>`;
}

function renderInvoices() {
    const tbody = document.getElementById('invoicesBody');
    if (!tbody) return;
    tbody.innerHTML = invoiceData.map((inv, idx) => {
        let badge = 'badge-warning';
        if (inv.status === 'Paid') badge = 'badge-success';
        else if (inv.status === 'Overdue') badge = 'badge-danger';

        const subtotal = typeof inv.subtotal === 'number' ? inv.subtotal : inv.total;

        return `<tr>
            <td><strong>${inv.id}</strong><br><small style="color:var(--text-muted)">${inv.customer}</small></td>
            <td>${inv.date}</td>
            <td>${inv.dueDate}</td>
            <td>Rs. ${subtotal.toLocaleString('en-IN')}</td>
            <td>${_formatDiscountLabel(inv)}</td>
            <td><strong>Rs. ${inv.total.toLocaleString('en-IN')}</strong></td>
            <td>Rs. ${inv.paid.toLocaleString('en-IN')}</td>
            <td><span class="badge ${badge}">${inv.status}</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="Edit Invoice" onclick="openEditInvoice(${idx})" style="color:#10b981;"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon" title="Print Invoice" onclick="printInvoice(${idx})" style="margin-left:0.25rem; color:#6366f1;"><i class="fa-solid fa-print"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function saveInvoice() {
    const invNo    = document.getElementById('newInvNo').value.trim();
    const customer = document.getElementById('newInvCustomer').value.trim();
    const date     = document.getElementById('newInvDate').value;
    const dueDate  = document.getElementById('newInvDueDate').value;
    const paid     = parseFloat(document.getElementById('newInvPaid').value) || 0;
    const status   = document.getElementById('newInvStatus').value;

    const calc = calcInvoiceNetTotal('new');

    if (!invNo || !customer || !date || calc.subtotal <= 0) {
        showToast('Please fill Invoice No, Customer, Date, and Subtotal.', 'danger');
        return;
    }

    const newInv = {
        id: invNo,
        customer,
        date,
        dueDate,
        subtotal: calc.subtotal,
        discount: calc.discount,
        discountType: calc.discountType,
        discountAmount: calc.discountAmount,
        total: calc.total,
        paid,
        status
    };

    invoiceData.unshift(newInv);
    renderInvoices();
    closeModal('addInvoiceModal');
    showToast(`Invoice ${invNo} created (Net: Rs. ${calc.total.toLocaleString('en-IN')})`, 'success');
}

function openEditInvoice(idx) {
    const inv = invoiceData[idx];
    if (!inv) return;
    document.getElementById('editInvIdDisplay').textContent = inv.id;
    document.getElementById('editInvIndex').value = idx;
    document.getElementById('editInvNo').value = inv.id;
    document.getElementById('editInvCustomer').value = inv.customer;
    document.getElementById('editInvDate').value = inv.date;
    document.getElementById('editInvDueDate').value = inv.dueDate;
    document.getElementById('editInvSubtotal').value = typeof inv.subtotal === 'number' ? inv.subtotal : inv.total;
    document.getElementById('editInvDiscount').value = inv.discount || 0;
    document.getElementById('editInvDiscountType').value = inv.discountType || 'pct';
    document.getElementById('editInvPaid').value = inv.paid;
    document.getElementById('editInvNotes').value = inv.notes || '';
    const stSel = document.getElementById('editInvStatus');
    const stOpt = Array.from(stSel.options).find(o => o.value === inv.status);
    if (stOpt) stOpt.selected = true;
    calcInvoiceNetTotal('edit');
    openModal('editInvoiceModal');
}

function saveEditInvoice() {
    const idx      = parseInt(document.getElementById('editInvIndex').value);
    const customer = document.getElementById('editInvCustomer').value.trim();
    const date     = document.getElementById('editInvDate').value;
    const dueDate  = document.getElementById('editInvDueDate').value;
    const paid     = parseFloat(document.getElementById('editInvPaid').value) || 0;
    const status   = document.getElementById('editInvStatus').value;
    const notes    = document.getElementById('editInvNotes').value.trim();

    const calc = calcInvoiceNetTotal('edit');

    if (!customer || !date) {
        showToast('Customer and Date are required.', 'danger');
        return;
    }

    if (invoiceData[idx]) {
        invoiceData[idx] = {
            ...invoiceData[idx],
            customer,
            date,
            dueDate,
            subtotal: calc.subtotal,
            discount: calc.discount,
            discountType: calc.discountType,
            discountAmount: calc.discountAmount,
            total: calc.total,
            paid,
            status,
            notes
        };
        renderInvoices();
    }
    closeModal('editInvoiceModal');
    showToast(`Invoice ${invoiceData[idx]?.id || ''} updated successfully.`, 'success');
}

function printInvoice(idx) {
    const inv = invoiceData[idx];
    if (!inv) return;

    const subtotal = typeof inv.subtotal === 'number' ? inv.subtotal : inv.total;
    const discAmt  = inv.discountAmount || 0;
    const balance  = Math.max(0, inv.total - inv.paid);
    const fmt = (n) => 'Rs. ' + Number(n || 0).toLocaleString('en-IN');
    const statusColors = { 'Paid': '#10b981', 'Pending': '#f59e0b', 'Overdue': '#ef4444' };

    document.getElementById('printInvId').textContent = inv.id;
    document.getElementById('printInvCustomer').textContent = inv.customer;
    document.getElementById('printInvDate').textContent = inv.date;
    document.getElementById('printInvDue').textContent = inv.dueDate;
    document.getElementById('printInvSubtotal').textContent = fmt(subtotal);
    document.getElementById('printInvDiscount').textContent = discAmt > 0
        ? `- ${fmt(discAmt)}${inv.discountType === 'pct' && inv.discount ? ` (${inv.discount}%)` : ''}`
        : 'Rs. 0';
    document.getElementById('printInvTotal').textContent = fmt(inv.total);
    document.getElementById('printInvPaid').textContent = fmt(inv.paid);
    document.getElementById('printInvBalance').textContent = fmt(balance);
    const stEl = document.getElementById('printInvStatus');
    stEl.textContent = inv.status;
    stEl.style.background = (statusColors[inv.status] || '#6b7280') + '22';
    stEl.style.color = statusColors[inv.status] || '#6b7280';
    stEl.style.border = '1px solid ' + (statusColors[inv.status] || '#6b7280') + '55';

    // Print using a new window
    const content = document.getElementById('printInvoiceTemplate').innerHTML;
    const win = window.open('', '_blank', 'width=800,height=700');
    win.document.write(`<!DOCTYPE html><html><head><title>Invoice ${inv.id}</title><style>
        body { margin: 0; background: #fff; }
        @media print { body { -webkit-print-color-adjust: exact; } }
    </style></head><body>${content}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
    showToast(`Printing Invoice ${inv.id}...`, 'success');
}

// ============================================
// FINANCE TRANSACTIONS
// ============================================
let transactionData = [
    { date: '2026-09-21', desc: 'Payment from City Hospital', type: 'Income', amount: 54000, status: 'Completed' },
    { date: '2026-09-20', desc: 'Raw Material Purchase - Vendor A', type: 'Expense', amount: 22500, status: 'Completed' },
    { date: '2026-09-18', desc: 'Office Supplies', type: 'Expense', amount: 4200, status: 'Pending' }
];

function renderTransactions() {
    const tbody = document.getElementById('transactionsBody');
    if (!tbody) return;
    tbody.innerHTML = transactionData.map((tx, idx) => {
        let typeBadge = tx.type === 'Income' ? 'badge-success' : 'badge-danger';
        let statusBadge = tx.status === 'Completed' ? 'badge-success' : 'badge-warning';

        return `<tr>
            <td>${tx.date}</td>
            <td>${tx.desc}</td>
            <td><span class="badge ${typeBadge}">${tx.type}</span></td>
            <td>Rs. ${tx.amount.toLocaleString('en-IN')}</td>
            <td><span class="badge ${statusBadge}">${tx.status}</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="Print Receipt" onclick="printTransaction(${idx})"><i class="fa-solid fa-print"></i></button>
                <button class="btn-icon" title="Delete" onclick="deleteTransaction(${idx})" style="margin-left:0.25rem; color:#ef4444;"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function deleteTransaction(index) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactionData.splice(index, 1);
        renderTransactions();
        showToast('Transaction deleted successfully.', 'danger');
    }
}

function printTransaction(index) {
    const tx = transactionData[index];
    const win = window.open('', '_blank');
    win.document.write(`
        <html>
        <head>
            <title>Transaction Receipt</title>
            <style>
                body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; }
                .receipt { max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
                .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 20px; }
                .title { font-size: 24px; font-weight: bold; margin: 0; color: #0f172a; }
                .subtitle { color: #64748b; font-size: 14px; margin-top: 5px; }
                .row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 16px; }
                .label { color: #64748b; font-weight: 500; }
                .value { font-weight: 600; color: #0f172a; }
                .amount-box { background: #f8fafc; padding: 20px; border-radius: 6px; margin-top: 20px; text-align: center; }
                .amount-val { font-size: 32px; font-weight: bold; color: ${tx.type === 'Income' ? '#10b981' : '#ef4444'}; }
                .footer { text-align: center; margin-top: 40px; color: #94a3b8; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="receipt">
                <div class="header">
                    <h1 class="title">Transaction Receipt</h1>
                    <p class="subtitle">Kitcc ERP System - Finance Module</p>
                </div>
                <div class="row">
                    <span class="label">Date:</span>
                    <span class="value">${tx.date}</span>
                </div>
                <div class="row">
                    <span class="label">Description:</span>
                    <span class="value">${tx.desc}</span>
                </div>
                <div class="row">
                    <span class="label">Type:</span>
                    <span class="value">${tx.type}</span>
                </div>
                <div class="row">
                    <span class="label">Status:</span>
                    <span class="value">${tx.status}</span>
                </div>
                
                <div class="amount-box">
                    <div style="font-size: 14px; color: #64748b; margin-bottom: 8px;">TOTAL AMOUNT</div>
                    <div class="amount-val">Rs. ${tx.amount.toLocaleString('en-IN')}</div>
                </div>
                
                <div class="footer">
                    Generated on ${new Date().toLocaleString()}
                </div>
            </div>
            <script>
                window.onload = function() { window.print(); }
            </script>
        </body>
        </html>
    `);
    win.document.close();
    showToast(`Printing receipt for ${tx.desc}...`, 'success');
}

function saveTransaction() {
    const date = document.getElementById('newTxDate').value;
    const type = document.getElementById('newTxType').value;
    const desc = document.getElementById('newTxDesc').value.trim();
    const amount = parseFloat(document.getElementById('newTxAmount').value) || 0;
    const status = document.getElementById('newTxStatus').value;

    if (!date || !desc || amount <= 0) {
        showToast('Please fill all required fields correctly', 'danger');
        return;
    }

    const newTx = { date, desc, type, amount, status };
    transactionData.unshift(newTx);
    renderTransactions();
    closeModal('addTransactionModal');
    showToast(`Transaction added successfully`, 'success');
}

// ============================================
// EXPENSES
// ============================================
let expenseData = [
    { id: 'EXP-001', date: '2026-09-20', category: 'Raw Materials', desc: 'Raw Material Purchase - Vendor A', amount: 22500, status: 'Paid' },
    { id: 'EXP-002', date: '2026-09-18', category: 'Office Supplies', desc: 'Office Supplies', amount: 4200, status: 'Pending' },
    { id: 'EXP-003', date: '2026-09-15', category: 'Utilities', desc: 'Electricity Bill', amount: 8500, status: 'Paid' }
];

function renderExpenses() {
    const tbody = document.getElementById('expensesBody');
    if (!tbody) return;
    tbody.innerHTML = expenseData.map((exp, idx) => {
        const badge = exp.status === 'Paid' ? 'badge-success' : 'badge-warning';
        return `<tr>
            <td><strong>${exp.id}</strong></td>
            <td>${exp.date}</td>
            <td>${exp.category}</td>
            <td>${exp.desc}</td>
            <td>Rs. ${exp.amount.toLocaleString('en-IN')}</td>
            <td><span class="badge ${badge}">${exp.status}</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="Edit" onclick="openEditExpense(${idx})"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon" title="Print" onclick="printExpense(${idx})" style="margin-left:0.25rem;"><i class="fa-solid fa-print"></i></button>
                <button class="btn-icon" title="Delete" onclick="deleteExpense(${idx})" style="margin-left:0.25rem; color:#ef4444;"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function saveExpense() {
    const date = document.getElementById('newExpDate').value;
    const category = document.getElementById('newExpCategory').value;
    const desc = document.getElementById('newExpDesc').value.trim();
    const amount = parseFloat(document.getElementById('newExpAmount').value) || 0;
    const status = document.getElementById('newExpStatus').value;

    if (!date || !desc || amount <= 0) {
        showToast('Please fill all required fields correctly', 'danger');
        return;
    }

    const newExp = {
        id: 'EXP-' + String(expenseData.length + 1).padStart(3, '0'),
        date, category, desc, amount, status
    };

    expenseData.unshift(newExp);
    renderExpenses();
    closeModal('addExpenseModal');
    showToast(`Expense ${newExp.id} added`, 'success');
}

let currentEditExpenseIdx = -1;

function openEditExpense(idx) {
    currentEditExpenseIdx = idx;
    const exp = expenseData[idx];
    
    document.getElementById('editExpIdDisplay').textContent = exp.id;
    document.getElementById('editExpDate').value = exp.date;
    document.getElementById('editExpCategory').value = exp.category;
    document.getElementById('editExpDesc').value = exp.desc;
    document.getElementById('editExpAmount').value = exp.amount;
    document.getElementById('editExpStatus').value = exp.status;
    
    openModal('editExpenseModal');
}

function saveEditExpense() {
    if (currentEditExpenseIdx === -1) return;
    
    const date = document.getElementById('editExpDate').value;
    const category = document.getElementById('editExpCategory').value;
    const desc = document.getElementById('editExpDesc').value.trim();
    const amount = parseFloat(document.getElementById('editExpAmount').value) || 0;
    const status = document.getElementById('editExpStatus').value;

    if (!date || !desc || amount <= 0) {
        showToast('Please fill all required fields correctly', 'danger');
        return;
    }

    expenseData[currentEditExpenseIdx] = {
        ...expenseData[currentEditExpenseIdx],
        date, category, desc, amount, status
    };
    
    renderExpenses();
    closeModal('editExpenseModal');
    showToast(`Expense ${expenseData[currentEditExpenseIdx].id} updated`, 'success');
}

function deleteExpense(idx) {
    if (confirm(`Are you sure you want to delete Expense ${expenseData[idx].id}?`)) {
        expenseData.splice(idx, 1);
        renderExpenses();
        showToast('Expense deleted successfully', 'danger');
    }
}

function printExpense(idx) {
    const exp = expenseData[idx];
    const win = window.open('', '_blank');
    win.document.write(`
        <html>
        <head>
            <title>Expense Voucher - ${exp.id}</title>
            <style>
                body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; }
                .voucher { max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
                .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 20px; }
                .title { font-size: 24px; font-weight: bold; margin: 0; color: #0f172a; }
                .subtitle { color: #64748b; font-size: 14px; margin-top: 5px; }
                .row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 16px; }
                .label { color: #64748b; font-weight: 500; }
                .value { font-weight: 600; color: #0f172a; }
                .amount-box { background: #f8fafc; padding: 20px; border-radius: 6px; margin-top: 20px; text-align: center; border-left: 4px solid #3b82f6; }
                .amount-val { font-size: 32px; font-weight: bold; color: #3b82f6; }
                .footer { text-align: center; margin-top: 40px; color: #94a3b8; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="voucher">
                <div class="header">
                    <h1 class="title">Expense Voucher</h1>
                    <p class="subtitle">Voucher No: ${exp.id}</p>
                </div>
                <div class="row">
                    <span class="label">Date:</span>
                    <span class="value">${exp.date}</span>
                </div>
                <div class="row">
                    <span class="label">Category:</span>
                    <span class="value">${exp.category}</span>
                </div>
                <div class="row">
                    <span class="label">Description:</span>
                    <span class="value">${exp.desc}</span>
                </div>
                <div class="row">
                    <span class="label">Status:</span>
                    <span class="value">${exp.status}</span>
                </div>
                
                <div class="amount-box">
                    <div style="font-size: 14px; color: #64748b; margin-bottom: 8px;">TOTAL AMOUNT</div>
                    <div class="amount-val">Rs. ${exp.amount.toLocaleString('en-IN')}</div>
                </div>
                
                <div class="footer">
                    Generated on ${new Date().toLocaleString()} by Kitcc ERP
                </div>
            </div>
            <script>
                window.onload = function() { window.print(); }
            </script>
        </body>
        </html>
    `);
    win.document.close();
    showToast(`Printing voucher ${exp.id}...`, 'success');
}


// ============================================
// FINANCE REPORTS
// ============================================
function generateFinanceReport() {
    const type = document.getElementById('finReportType').value;
    const fromDate = document.getElementById('finReportFrom').value;
    const toDate = document.getElementById('finReportTo').value;
    
    if (!type) {
        showToast('Please select a report type', 'danger');
        return;
    }
    
    const tbody = document.getElementById('financeReportsBody');
    const tfoot = document.getElementById('financeReportsFooter');
    
    // In a real app, this data would be fetched from the backend and filtered by dates.
    // For demo, using dummy data based on report type.
    
    let reportData = [];
    
    if (type === 'pnl' || type === 'cashflow') {
        reportData = [
            { date: '2026-09-01', desc: 'Product Sales', type: 'Credit', amount: 450000 },
            { date: '2026-09-05', desc: 'Raw Material Purchase', type: 'Debit', amount: -150000 },
            { date: '2026-09-15', desc: 'Utility Bills', type: 'Debit', amount: -25000 },
            { date: '2026-09-20', desc: 'Consulting Service', type: 'Credit', amount: 80000 }
        ];
    } else if (type === 'expense') {
        if (typeof expenseData !== 'undefined') {
            reportData = expenseData.map(e => ({
                date: e.date, desc: e.category + ' - ' + e.desc, type: 'Debit', amount: -e.amount
            }));
        }
    } else if (type === 'revenue') {
        reportData = [
            { date: '2026-09-02', desc: 'Retail Sales', type: 'Credit', amount: 120000 },
            { date: '2026-09-08', desc: 'Wholesale Sales', type: 'Credit', amount: 350000 },
            { date: '2026-09-18', desc: 'Online Sales', type: 'Credit', amount: 95000 }
        ];
    }
    
    if (reportData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:2rem; color:var(--text-muted);">No data found for the selected criteria.</td></tr>`;
        tfoot.style.display = 'none';
        return;
    }
    
    let total = 0;
    tbody.innerHTML = reportData.map(row => {
        total += row.amount;
        const color = row.amount < 0 ? '#ef4444' : '#10b981';
        return `<tr>
            <td>${row.date}</td>
            <td>${row.desc}</td>
            <td>${row.type}</td>
            <td style="color:${color}; font-weight:600;">Rs. ${Math.abs(row.amount).toLocaleString('en-IN')}</td>
        </tr>`;
    }).join('');
    
    const totalColor = total < 0 ? '#ef4444' : '#10b981';
    document.getElementById('financeReportsTotalAmount').innerHTML = `<span style="color:${totalColor};">Rs. ${Math.abs(total).toLocaleString('en-IN')}</span>`;
    tfoot.style.display = 'table-footer-group';
    
    showToast('Report generated successfully', 'success');
}

function printFinanceReport() {
    const typeSelect = document.getElementById('finReportType');
    const typeName = typeSelect.options[typeSelect.selectedIndex].text;
    const fromDate = document.getElementById('finReportFrom').value || 'N/A';
    const toDate = document.getElementById('finReportTo').value || 'N/A';
    
    const tbody = document.getElementById('financeReportsBody').innerHTML;
    const tfoot = document.getElementById('financeReportsFooter');
    
    if (tbody.includes('Select a report type') || tbody.includes('No data found')) {
        showToast('Please generate a report first to print.', 'warning');
        return;
    }
    
    const win = window.open('', '_blank');
    win.document.write(`
        <html>
        <head>
            <title>${typeName} - Print</title>
            <style>
                body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; }
                .report-header { text-align: center; margin-bottom: 30px; }
                .report-header h1 { font-size: 24px; color: #0f172a; margin-bottom: 5px; }
                .report-header p { color: #64748b; font-size: 14px; margin: 0; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; }
                th { background-color: #f8fafc; color: #475569; font-size: 14px; }
                tfoot td { font-weight: bold; background-color: #f8fafc; }
                .footer { text-align: center; margin-top: 40px; color: #94a3b8; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class="report-header">
                <h1>${typeName}</h1>
                <p>Period: ${fromDate} to ${toDate}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>DATE</th>
                        <th>DESCRIPTION</th>
                        <th>TYPE</th>
                        <th>AMOUNT</th>
                    </tr>
                </thead>
                <tbody>
                    ${tbody}
                </tbody>
                <tfoot>
                    ${tfoot.innerHTML}
                </tfoot>
            </table>
            <div class="footer">Generated on ${new Date().toLocaleString()} by Kitcc ERP</div>
            <script>window.onload = function() { window.print(); }</script>
        </body>
        </html>
    `);
    win.document.close();
}
// ============================================
// STAFF SALES
// ============================================
function updateStaffSales() {
    const staff = document.getElementById('staffSelect').value;
    const d = staffSalesMap[staff] || staffSalesMap['all'];

    setEl('ssTotalSales', d.total);
    setEl('ssSalesOrders', d.orders);
    setEl('ssAvgOrder', d.avg);
    setEl('ssLowStock', d.low);

    initStaffChart(staff);
}

// ============================================
// PURCHASE
// ============================================
function approvePO(btn) {
    const row = btn.closest('tr');
    const badge = row.querySelector('.badge');
    if (badge) {
        badge.className = 'badge badge-success';
        badge.textContent = 'Approved';
    }
    btn.remove();
    showToast('Purchase Order approved', 'success');
}

function showAddPOModal() {
    showToast('New PO form — coming soon', 'info');
}

function filterPOs() {
    const input = document.getElementById('poSearchInput');
    if (!input) return;
    const filter = input.value.toLowerCase();
    const tbody = document.getElementById('purchaseOrdersBody');
    if (!tbody) return;
    
    const rows = tbody.querySelectorAll('tr');
    let hasVisible = false;
    
    rows.forEach(row => {
        if (row.cells.length === 1) return; // Skip "No POs found" row
        const text = row.textContent.toLowerCase();
        if (text.includes(filter)) {
            row.style.display = '';
            hasVisible = true;
        } else {
            row.style.display = 'none';
        }
    });
}

// ============================================
// PRODUCTION
// ============================================
function filterBatches(sel) {
    const val = sel.value;
    const rows = document.querySelectorAll('#productionTable tbody tr');
    rows.forEach(row => {
        const badge = row.querySelector('.badge');
        if (!val || (badge && badge.textContent.trim() === val)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function showNewBatchModal() {
    showToast('New Batch form — coming soon', 'info');
}

// ============================================
// QUALITY CONTROL
// ============================================
function showNewQCModal() {
    // Reset form fields
    ['newQCBatch', 'newQCProduct', 'newQCAnalyst'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    ['newQCTestType', 'newQCPriority'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
    });
    const dateEl = document.getElementById('newQCDate');
    if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];
    
    openModal('newQCModal');
}

function saveNewQCTest() {
    const batch = document.getElementById('newQCBatch').value.trim();
    const product = document.getElementById('newQCProduct').value.trim();
    const type = document.getElementById('newQCTestType').value;
    const analyst = document.getElementById('newQCAnalyst').value.trim();
    const date = document.getElementById('newQCDate').value;
    
    if (!batch || !product || !type || !analyst) {
        showToast('Please fill all required fields', 'danger');
        return;
    }

    const tbody = document.querySelector('#qcTable tbody');
    if (!tbody) return;

    const count = tbody.querySelectorAll('tr').length;
    const newId = 'QC-' + new Date().getFullYear() + '-' + String(count + 1).padStart(4, '0');
    
    const fmtDate = d => d ? d : '—'; // Simplified date for now

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${newId}</td>
        <td>${batch}</td>
        <td>${product}</td>
        <td>${type}</td>
        <td>${analyst}</td>
        <td>${fmtDate(date)}</td>
        <td>&mdash;</td>
        <td><span class="badge badge-warning">Pending</span></td>
        <td><button class="btn btn-sm primary" onclick="performQCTest(this, '${newId}', '${batch}')">Perform</button></td>
    `;
    
    tbody.prepend(tr);
    closeModal('newQCModal');
    
    // Update KPI
    const kpiEl = document.getElementById('kpiPendingQC');
    if (kpiEl) kpiEl.textContent = parseInt(kpiEl.textContent) + 1;
    
    showToast(`QC Test ${newId} created successfully`, 'success');
}

function performQCTest(btn, testId, batchNo) {
    if (!testId || !batchNo) {
        // Fallback for existing static rows
        const row = btn.closest('tr');
        testId = row.cells[0].textContent;
        batchNo = row.cells[1].textContent;
    }

    document.getElementById('performQCModal')._activeRow = btn ? btn.closest('tr') : null;
    document.getElementById('performQCTstId').textContent = testId;
    document.getElementById('performQCBatch').textContent = batchNo;
    
    document.getElementById('performQCResult').value = '';
    document.getElementById('performQCRemarks').value = '';
    document.getElementById('performQCStatus').selectedIndex = 0;

    openModal('performQCModal');
}

function savePerformQCTest() {
    const result = document.getElementById('performQCResult').value.trim();
    const status = document.getElementById('performQCStatus').value;
    const testId = document.getElementById('performQCTstId').textContent;
    const batch = document.getElementById('performQCBatch').textContent;
    
    if (!result) {
        showToast('Please enter the Test Result / Value', 'danger');
        return;
    }

    const modal = document.getElementById('performQCModal');
    const row = modal._activeRow;

    if (row) {
        const pass = status === 'Passed';
        
        row.cells[6].textContent = result;
        const badgeCell = row.cells[7];
        badgeCell.innerHTML = `<span class="badge ${pass ? 'badge-success' : 'badge-danger'}">${pass ? 'Passed' : 'Failed'}</span>`;
        
        // Change button to an edit/PDF view icon since it's performed
        row.cells[8].innerHTML = `<button class="btn-icon" title="View Certificate"><i class="fa-solid fa-file-pdf"></i></button>`;

        // Update KPIs
        const kpiEl = document.getElementById('kpiPendingQC');
        if (kpiEl) kpiEl.textContent = Math.max(0, parseInt(kpiEl.textContent) - 1);
        const qcBadge = document.getElementById('qcBadge');
        if (qcBadge) qcBadge.textContent = Math.max(0, parseInt(qcBadge.textContent) - 1);
    }

    closeModal('performQCModal');
    showToast(`Test ${testId} for batch ${batch} recorded as ${status}.`, status === 'Passed' ? 'success' : 'danger');
}

function filterQC(sel) {
    const val = sel.value;
    const rows = document.querySelectorAll('#qcTable tbody tr');
    rows.forEach(row => {
        const badge = row.querySelector('.badge');
        if (!val || (badge && badge.textContent.trim() === val)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// ============================================
// QUALITY ASSURANCE
// ============================================

function showNewAuditModal() {
    ['newAuditName', 'newAuditLocation'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    const dateEl = document.getElementById('newAuditDate');
    if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];
    document.getElementById('newAuditStatus').selectedIndex = 0;
    
    openModal('newAuditModal');
}

function saveNewAudit() {
    const name = document.getElementById('newAuditName').value.trim();
    const date = document.getElementById('newAuditDate').value;
    const location = document.getElementById('newAuditLocation').value.trim();
    const status = document.getElementById('newAuditStatus').value;

    if (!name || !date || !location) {
        showToast('Please fill all required audit fields', 'danger');
        return;
    }

    const auditList = document.querySelector('.audit-list');
    if (auditList) {
        const dateObj = new Date(date);
        const fmtDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

        const badgeMap = {
            'Planned': 'badge-blue',
            'Scheduled': 'badge-warning',
            'Upcoming': 'badge-orange'
        };

        const div = document.createElement('div');
        div.className = 'audit-item';
        div.innerHTML = `<div class="audit-date">${fmtDate}</div><div class="audit-info"><strong>${name}</strong><p>${location}</p></div><span class="badge ${badgeMap[status] || 'badge-blue'}">${status}</span>`;
        auditList.prepend(div);
    }

    closeModal('newAuditModal');
    showToast(`Audit "${name}" scheduled successfully`, 'success');
}

function openEditSOP(btn, sopNo, title, dept, version, reviewDate, status) {
    document.getElementById('editSOPModal')._activeRow = btn ? btn.closest('tr') : null;
    document.getElementById('editSOPIdDisplay').textContent = sopNo;
    document.getElementById('editSOPNo').value = sopNo;
    document.getElementById('editSOPTitle').value = title;
    document.getElementById('editSOPDept').value = dept;
    document.getElementById('editSOPVersion').value = version;
    document.getElementById('editSOPDate').value = reviewDate;

    const statusSel = document.getElementById('editSOPStatus');
    if (statusSel) {
        const opt = Array.from(statusSel.options).find(o => o.value === status);
        if (opt) opt.selected = true;
    }
    
    openModal('editSOPModal');
}

function saveEditSOP() {
    const sopNo = document.getElementById('editSOPNo').value;
    const title = document.getElementById('editSOPTitle').value.trim();
    const dept = document.getElementById('editSOPDept').value.trim();
    const version = document.getElementById('editSOPVersion').value.trim();
    const reviewDate = document.getElementById('editSOPDate').value;
    const status = document.getElementById('editSOPStatus').value;

    if (!title || !dept || !version || !reviewDate) {
        showToast('Please fill all required SOP fields', 'danger');
        return;
    }

    const modal = document.getElementById('editSOPModal');
    const row = modal._activeRow;

    if (row) {
        row.cells[1].textContent = title;
        row.cells[2].textContent = dept;
        row.cells[3].textContent = version;
        row.cells[4].textContent = reviewDate;

        const badgeMap = {
            'Approved': 'badge-success',
            'Review Due': 'badge-warning',
            'Overdue': 'badge-danger',
            'Draft': 'badge-blue'
        };
        row.cells[5].innerHTML = `<span class="badge ${badgeMap[status] || 'badge-blue'}">${status}</span>`;

        const editBtn = row.cells[6].querySelector('button[title="Edit"]');
        if (editBtn) {
            editBtn.setAttribute('onclick', `openEditSOP(this, '${sopNo}', '${title}', '${dept}', '${version}', '${reviewDate}', '${status}')`);
        }
    }

    closeModal('editSOPModal');
    showToast(`SOP ${sopNo} updated successfully`, 'success');
}

function deleteSOP(btn, sopNo) {
    if (!confirm(`Delete SOP Document ${sopNo}? This cannot be undone.`)) return;
    const row = btn.closest('tr');
    if (row) {
        row.style.transition = 'opacity 0.3s';
        row.style.opacity = '0';
        setTimeout(() => row.remove(), 300);
    }
    showToast(`SOP ${sopNo} deleted`, 'danger');
}

// ============================================
// HR
// ============================================
function filterEmployees() {
    const search = document.getElementById('empSearch').value.toLowerCase();
    const rows = document.querySelectorAll('#employeeBody tr');
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(search) ? '' : 'none';
    });
}

function showAddEmployeeModal() {
    showToast('Add Employee form — coming soon', 'info');
}

function approveLeave(btn) {
    const row = btn.closest('tr');
    const badge = row.querySelector('.badge');
    if (badge) { badge.className = 'badge badge-success'; badge.textContent = 'Approved'; }
    row.querySelector('.btn.success').remove();
    row.querySelector('.btn.danger').remove();
    showToast('Leave approved', 'success');
}

function rejectLeave(btn) {
    const row = btn.closest('tr');
    const badge = row.querySelector('.badge');
    if (badge) { badge.className = 'badge badge-danger'; badge.textContent = 'Rejected'; }
    row.querySelector('.btn.success').remove();
    row.querySelector('.btn.danger').remove();
    showToast('Leave rejected', 'danger');
}

// ============================================
// ADMINISTRATION
// ============================================
function editUser(id) { showToast(`Edit user ${id} — coming soon`, 'info'); }
function deleteUser(id) { showToast(`Delete user ${id} — confirm in full version`, 'warning'); }

function saveUser() {
    const name = document.getElementById('newUserName').value.trim();
    const role = document.getElementById('newUserRole').value;
    const dept = document.getElementById('newUserDept').value;

    if (!name || !role) { showToast('Name and role are required', 'danger'); return; }

    const tbody = document.querySelector('#userTable tbody');
    const row = document.createElement('tr');
    const id = tbody.children.length + 1;
    row.innerHTML = `<td>${id}</td><td>${name}</td><td><span class="badge badge-blue">${role}</span></td><td>${dept}</td><td><span class="badge badge-success">Active</span></td><td><button class="btn-icon" onclick="editUser(${id})"><i class="fa-solid fa-pen"></i></button><button class="btn-icon danger" onclick="deleteUser(${id})"><i class="fa-solid fa-trash"></i></button></td>`;
    tbody.appendChild(row);
    closeModal('addUserModal');
    showToast(`User "${name}" added successfully`, 'success');
    apiCall('POST', '/admin/users', { name, role, dept });
}

// ============================================
// CRM
// ============================================
const CRM_STORAGE_KEY = 'pharmacare_crm_customers';
const defaultCRMCustomers = [
    { id: 'C001', name: 'City Hospital',     type: 'Hospital', city: 'Mumbai',    contact: '9900001111', orders: 24, value: 420000, stage: 'Closed', email: '', notes: '' },
    { id: 'C002', name: 'MediCare Pharmacy', type: 'Pharmacy', city: 'Delhi',     contact: '9900002222', orders: 18, value: 280000, stage: 'Closed', email: '', notes: '' },
    { id: 'C003', name: 'Apollo Clinic',     type: 'Hospital', city: 'Bangalore', contact: '9900003333', orders: 31, value: 610000, stage: 'Closed', email: '', notes: '' },
    { id: 'C004', name: 'HealthPlus Store',  type: 'Pharmacy', city: 'Chennai',   contact: '9900004444', orders: 9,  value: 140000, stage: 'Qualified', email: '', notes: '' }
];
let crmCustomersData = [];

function _loadCRMCustomers() {
    try {
        const raw = localStorage.getItem(CRM_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch (e) {
        console.warn('[CRM] localStorage load failed:', e);
    }
    return defaultCRMCustomers.map(c => ({ ...c }));
}

function _persistCRMCustomers() {
    try {
        localStorage.setItem(CRM_STORAGE_KEY, JSON.stringify(crmCustomersData));
    } catch (e) {
        console.warn('[CRM] localStorage save failed:', e);
    }
}

function initCRMCustomers() {
    if (!crmCustomersData.length) {
        crmCustomersData = _loadCRMCustomers();
    }
    renderCRMCustomers();
    updateCRMKPIs();
}

function updateCRMKPIs() {
    const addedCount = Math.max(0, crmCustomersData.length - defaultCRMCustomers.length);
    setEl('crmTotalCustomers', 86 + addedCount);
    setEl('crmNewMonth', 12 + addedCount);
    const premiumExtra = crmCustomersData.filter(c => Number(c.value) >= 300000).length - 2;
    setEl('crmPremiumAccounts', 34 + Math.max(0, premiumExtra));
}

function renderCRMCustomers(data) {
    const rows = data || crmCustomersData;
    const tbody = document.getElementById('crmCustomersBody') || document.querySelector('#customerTable tbody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No customers found.</td></tr>';
        return;
    }

    const typeBadgeMap = {
        Hospital:    'badge-purple',
        Pharmacy:    'badge-blue',
        Clinic:      'badge-success',
        Distributor: 'badge-orange'
    };

    tbody.innerHTML = rows.map(c => {
        const badgeClass = typeBadgeMap[c.type] || 'badge-blue';
        const valFormatted = Number(c.value || 0).toLocaleString('en-IN');
        return `<tr>
            <td><strong>${c.id}</strong></td>
            <td style="font-weight:600;">${c.name}</td>
            <td><span class="badge ${badgeClass}">${c.type}</span></td>
            <td>${c.city}</td>
            <td>${c.contact || '—'}</td>
            <td>${c.orders || 0}</td>
            <td><strong>Rs. ${valFormatted}</strong></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="Edit" onclick="openEditCRMCustomer('${c.id}')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon" title="Call" onclick="window.location.href='tel:${c.contact || ''}'"><i class="fa-solid fa-phone"></i></button>
                <button class="btn-icon" title="SMS" onclick="window.location.href='sms:${c.contact || ''}'"><i class="fa-solid fa-comment-sms"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deleteCRMCustomer('${c.id}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterCRMCustomers() {
    const search = (document.getElementById('crmCustomerSearch')?.value || '').toLowerCase();
    const type   = document.getElementById('crmTypeFilter')?.value || '';

    const filtered = crmCustomersData.filter(c => {
        const matchSearch = !search ||
            c.id.toLowerCase().includes(search) ||
            c.name.toLowerCase().includes(search) ||
            c.city.toLowerCase().includes(search) ||
            (c.contact || '').toLowerCase().includes(search) ||
            c.type.toLowerCase().includes(search);
        const matchType = !type || c.type === type;
        return matchSearch && matchType;
    });
    renderCRMCustomers(filtered);
}

function showAddCustomerModal() {
    const editEl = document.getElementById('crmEditCustId');
    if (editEl) editEl.value = '';
    const titleEl = document.getElementById('crmCustModalTitle');
    if (titleEl) titleEl.innerHTML = '<i class="fa-solid fa-user-plus" style="color: #6366f1;"></i> Add CRM Customer';
    resetForm(['custName', 'custCity', 'custContact', 'custEmail', 'custOrders', 'custValue', 'custNotes']);
    const typeEl = document.getElementById('custType');
    if (typeEl) typeEl.selectedIndex = 0;
    const stageEl = document.getElementById('custStage');
    if (stageEl) stageEl.value = 'Leads';
    openModal('addCustomerModal');
}

function openEditCRMCustomer(id) {
    const cust = crmCustomersData.find(c => c.id === id);
    if (!cust) return;
    document.getElementById('crmEditCustId').value = cust.id;
    document.getElementById('crmCustModalTitle').innerHTML = `<i class="fa-solid fa-user-pen" style="color: #6366f1;"></i> Edit ${cust.name}`;
    document.getElementById('custName').value = cust.name;
    document.getElementById('custType').value = cust.type;
    document.getElementById('custCity').value = cust.city;
    document.getElementById('custContact').value = cust.contact || '';
    document.getElementById('custEmail').value = cust.email || '';
    document.getElementById('custStage').value = cust.stage || 'Leads';
    document.getElementById('custOrders').value = cust.orders || 0;
    document.getElementById('custValue').value = cust.value || 0;
    document.getElementById('custNotes').value = cust.notes || '';
    openModal('addCustomerModal');
}

function _addCustomerToPipeline(name, stage) {
    const map = {
        Leads:     { list: 'crmPipeLeads',     count: 'crmPipeCountLeads' },
        Qualified: { list: 'crmPipeQualified', count: 'crmPipeCountQualified' },
        Proposal:  { list: 'crmPipeProposal',  count: 'crmPipeCountProposal' },
        Closed:    { list: 'crmPipeClosed',    count: 'crmPipeCountClosed' }
    };
    const cfg = map[stage];
    if (!cfg) return;
    const listEl = document.getElementById(cfg.list);
    if (listEl) {
        const div = document.createElement('div');
        div.className = 'ps-item';
        div.textContent = stage === 'Closed' ? `${name} ✓` : name;
        listEl.prepend(div);
    }
    const countEl = document.getElementById(cfg.count);
    if (countEl) {
        countEl.textContent = (parseInt(countEl.textContent, 10) || 0) + 1;
    }
}

function saveCRMCustomer() {
    const editId  = document.getElementById('crmEditCustId')?.value || '';
    const name    = document.getElementById('custName')?.value.trim() || '';
    const type    = document.getElementById('custType')?.value || '';
    const city    = document.getElementById('custCity')?.value.trim() || '';
    const contact = document.getElementById('custContact')?.value.trim() || '';
    const email   = document.getElementById('custEmail')?.value.trim() || '';
    const stage   = document.getElementById('custStage')?.value || 'Leads';
    const orders  = parseInt(document.getElementById('custOrders')?.value, 10) || 0;
    const value   = parseFloat(document.getElementById('custValue')?.value) || 0;
    const notes   = document.getElementById('custNotes')?.value.trim() || '';

    if (!name)    { showToast('Customer name is required!', 'danger'); return; }
    if (!type)    { showToast('Customer type is required!', 'danger'); return; }
    if (!city)    { showToast('City is required!', 'danger'); return; }
    if (!contact) { showToast('Contact number is required!', 'danger'); return; }

    if (editId) {
        const cust = crmCustomersData.find(c => c.id === editId);
        if (cust) {
            cust.name = name;
            cust.type = type;
            cust.city = city;
            cust.contact = contact;
            cust.email = email;
            cust.stage = stage;
            cust.orders = orders;
            cust.value = value;
            cust.notes = notes;
        }
        _persistCRMCustomers();
        renderCRMCustomers();
        updateCRMKPIs();
        closeModal('addCustomerModal');
        showToast(`Customer ${editId} — ${name} updated & saved!`, 'success');
        return;
    }

    const nextNum = crmCustomersData.reduce((max, c) => {
        const n = parseInt(String(c.id).replace(/\D/g, ''), 10) || 0;
        return Math.max(max, n);
    }, 0) + 1;
    const newId = 'C' + String(nextNum).padStart(3, '0');
    const newCust = { id: newId, name, type, city, contact, email, stage, orders, value, notes };

    crmCustomersData.unshift(newCust);
    _persistCRMCustomers();
    renderCRMCustomers();
    updateCRMKPIs();
    _addCustomerToPipeline(name, stage);

    closeModal('addCustomerModal');
    resetForm(['custName', 'custCity', 'custContact', 'custEmail', 'custOrders', 'custValue', 'custNotes']);
    showToast(`Customer ${newId} — ${name} saved successfully!`, 'success');
    apiCall('POST', '/crm/customers', newCust);
}

function deleteCRMCustomer(id) {
    const cust = crmCustomersData.find(c => c.id === id);
    if (!cust) return;
    if (!confirm(`Delete customer ${cust.name} (${cust.id})?`)) return;
    crmCustomersData = crmCustomersData.filter(c => c.id !== id);
    _persistCRMCustomers();
    renderCRMCustomers();
    updateCRMKPIs();
    showToast(`Customer ${cust.name} deleted.`, 'info');
}

// ============================================
// REPORTS
// ============================================
function switchReport(name, btn) {
    document.querySelectorAll('.report-content').forEach(c => c.classList.add('hidden'));
    document.querySelectorAll('.report-tab').forEach(t => t.classList.remove('active'));
    const el = document.getElementById('report-' + name);
    if (el) el.classList.remove('hidden');
    btn.classList.add('active');
    if (name === 'sales') setTimeout(initReportChart, 100);
}

function downloadReport() {
    const rows = [['Week','Orders','Revenue','Top Product','Top Rep']];
    rows.push(['Week 1','28','520000','Paracetamol','Rahul Sharma']);
    rows.push(['Week 2','32','610000','Amoxicillin','Priya Patel']);
    rows.push(['Week 3','38','740000','Metformin','Rahul Sharma']);
    rows.push(['Week 4','30','610000','Atorvastatin','Amit Kumar']);
    downloadCSV(rows, 'PharmaCare_Report_Sep2024.csv');
    showToast('Report downloaded!', 'success');
}

// ============================================
// DASHBOARD REFRESH
// ============================================
function refreshDashboard() {
    updateDashboardKPIs();
    showToast('Dashboard refreshed', 'info');
}

function updateDashboardKPIs() {
    const low = inventoryData.filter(p => p.stock < p.reorder).length;
    setEl('kpiLowStock', low);
    setEl('lowStockBadge', low);
    setEl('kpiActiveBatches', 42 + inventoryData.length - 10);
}

// ============================================
// MODALS
// ============================================
function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
    if (id === 'addEmployeeModal' && typeof refreshEmpAutoId === 'function') refreshEmpAutoId();
    if (id === 'applyLeaveModal' && typeof hrFillLeaveEmployees === 'function') hrFillLeaveEmployees();
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
}

// Close on overlay click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('open');
    }
});

// Close on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    }
});

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const icons = {
        success: 'fa-check-circle',
        danger:  'fa-xmark-circle',
        warning: 'fa-triangle-exclamation',
        info:    'fa-circle-info'
    };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(30px)';
        toast.style.transition = 'all .3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// UTILITIES
// ============================================
function setEl(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}

function resetForm(ids) {
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
}

function downloadCSV(rows, filename) {
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
}

// ============================================
// JAVA REST API INTEGRATION
// ============================================
async function apiCall(method, endpoint, body = null) {
    try {
        const opts = {
            method,
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        };
        if (body) opts.body = JSON.stringify(body);
        const res = await fetch(API_BASE + endpoint, opts);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
    } catch (err) {
        // Gracefully fail — UI still works without backend
        console.warn(`[PharmaCare API] ${method} ${endpoint}:`, err.message);
        return null;
    }
}

// Load data from API on startup (falls back to local data if API not running)
async function loadFromAPI() {
    const inv = await apiCall('GET', '/inventory');
    if (inv && Array.isArray(inv) && inv.length > 0) {
        inventoryData = inv;
        renderInventory();
    }

    const sal = await apiCall('GET', '/sales/orders');
    if (sal && Array.isArray(sal) && sal.length > 0) {
        salesData = sal;
        renderSales();
    }
}

// ============================================
// PRICE LIST
// ============================================
function calcFinalPrice() {
    const base = parseFloat(document.getElementById('newPriceBase')?.value) || 0;
    const tax  = parseFloat(document.getElementById('newPriceTax')?.value)  || 0;
    const final = base + (base * tax / 100);
    const el = document.getElementById('newPriceFinal');
    if (el) el.value = final.toFixed(2);
}

function savePrice() {
    const product  = document.getElementById('newPriceProduct')?.value;
    const sku      = document.getElementById('newPriceSKU')?.value.trim() || '—';
    const base     = document.getElementById('newPriceBase')?.value;
    const tax      = document.getElementById('newPriceTax')?.value  || '0';
    const final    = document.getElementById('newPriceFinal')?.value || '0.00';
    const dateVal  = document.getElementById('newPriceDate')?.value;

    if (!product) { showToast('Please select a product!', 'error'); return; }
    if (!base || isNaN(parseFloat(base))) { showToast('Please enter a valid base price!', 'error'); return; }
    if (!dateVal) { showToast('Please select an effective date!', 'error'); return; }

    const tbody = document.getElementById('priceListBody');
    if (!tbody) return;

    const rows  = tbody.querySelectorAll('tr').length;
    const newId = 'PL-' + String(rows + 1).padStart(3, '0');
    const fmtDate = new Date(dateVal).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><strong>${newId}</strong></td>
        <td>${product}</td>
        <td>${sku}</td>
        <td><strong>Rs. ${parseFloat(base).toLocaleString('en-IN', {minimumFractionDigits:2})}</strong></td>
        <td>${tax}%</td>
        <td><strong class="text-success">Rs. ${parseFloat(final).toLocaleString('en-IN', {minimumFractionDigits:2})}</strong></td>
        <td>${fmtDate}</td>
        <td><span class="badge badge-success">Active</span></td>
        <td>
            <button class="btn btn-sm btn-outline" onclick="showToast('Edit coming soon','info')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-sm" style="color:#ef4444;background:transparent;border:1px solid #ef4444;" onclick="this.closest('tr').remove();showToast('Price entry removed','error')"><i class="fa-solid fa-trash"></i></button>
        </td>`;
    tbody.prepend(tr);

    // Reset form & close modal
    ['newPriceProduct','newPriceSKU','newPriceBase','newPriceTax','newPriceFinal','newPriceDate'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    closeModal('newPriceModal');
    showToast(`Price entry ${newId} added successfully!`, 'success');
}

// ============================================
// DISTRIBUTION
// ============================================
function saveShipment() {
    const orderRef  = document.getElementById('shpOrderRef')?.value.trim();
    const dest      = document.getElementById('shpDestination')?.value;
    const driver    = document.getElementById('shpDriver')?.value;
    const vehicle   = document.getElementById('shpVehicle')?.value.trim()   || '—';
    const dispatch  = document.getElementById('shpDispatch')?.value;
    const eta       = document.getElementById('shpETA')?.value;
    const priority  = document.getElementById('shpPriority')?.value || 'Normal';

    if (!orderRef) { showToast('Order Reference is required!', 'error'); return; }
    if (!dest)     { showToast('Please select a destination!', 'error'); return; }
    if (!driver)   { showToast('Please select a driver!', 'error'); return; }
    if (!dispatch) { showToast('Dispatch Date is required!', 'error'); return; }

    const tbody = document.getElementById('shipmentsBody');
    if (!tbody) return;

    const count = tbody.querySelectorAll('tr').length;
    const newId = 'SHP-' + String(count + 1).padStart(3, '0');

    const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}) : '—';

    const priorityBadge = {
        'Normal':  '<span class="badge badge-blue">Normal</span>',
        'Urgent':  '<span class="badge badge-danger">Urgent</span>',
        'Express': '<span class="badge badge-orange">Express</span>'
    }[priority] || '';

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><strong>${newId}</strong> ${priorityBadge}</td>
        <td>${orderRef}</td>
        <td><i class="fa-solid fa-location-dot" style="color:#6366f1;margin-right:4px;"></i>${dest}</td>
        <td>${driver}${vehicle !== '—' ? `<br><small style="color:var(--text-muted)">${vehicle}</small>` : ''}</td>
        <td>${fmtDate(dispatch)}</td>
        <td>${fmtDate(eta)}</td>
        <td><span class="badge badge-orange">Pending</span></td>
        <td style="white-space:nowrap;">
            <button class="btn-icon" title="Track" onclick="showModule('live-gps')"><i class="fa-solid fa-map-location-dot"></i></button>
            <button class="btn-icon" title="Edit" onclick="openEditShipment(this, '${newId}', '${orderRef}', '${dest}', '${driver}', '${dispatch}', '${eta}', 'Pending')" style="margin-left:0.25rem;"><i class="fa-solid fa-pen"></i></button>
        </td>`;
    tbody.prepend(tr);

    // Reset & close
    ['shpOrderRef','shpVehicle','shpItems','shpRemarks'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    ['shpDestination','shpDriver','shpPriority'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
    });
    ['shpDispatch','shpETA'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    closeModal('newShipmentModal');
    showToast(`Shipment ${newId} dispatched to ${dest}! 🚚`, 'success');
}

function openEditShipment(btn, shpId, orderRef, dest, driver, dispatch, eta, status) {
    document.getElementById('editShipmentModal')._editRow = btn ? btn.closest('tr') : null;
    document.getElementById('editShpIdDisplay').textContent = shpId;
    document.getElementById('editShpOrderRef').value = orderRef || '';
    
    const destSel = document.getElementById('editShpDestination');
    if (destSel) {
        const opt = Array.from(destSel.options).find(o => o.value === dest);
        if (opt) opt.selected = true;
    }

    const driverSel = document.getElementById('editShpDriver');
    if (driverSel) {
        const opt = Array.from(driverSel.options).find(o => o.value === driver || o.text === driver);
        if (opt) opt.selected = true;
    }

    const statusSel = document.getElementById('editShpStatus');
    if (statusSel) {
        const opt = Array.from(statusSel.options).find(o => o.value === status);
        if (opt) opt.selected = true;
    }

    document.getElementById('editShpDispatch').value = dispatch || '';
    document.getElementById('editShpETA').value = eta || '';

    openModal('editShipmentModal');
}

function saveEditShipment() {
    const shpId = document.getElementById('editShpIdDisplay').textContent;
    const orderRef = document.getElementById('editShpOrderRef').value.trim();
    const dest = document.getElementById('editShpDestination').value;
    const driver = document.getElementById('editShpDriver').value;
    const status = document.getElementById('editShpStatus').value;
    const dispatch = document.getElementById('editShpDispatch').value;
    const eta = document.getElementById('editShpETA').value;
    
    const modal = document.getElementById('editShipmentModal');
    const row = modal._editRow;

    if (!orderRef || !dest || !driver) {
        showToast('Please fill all required fields', 'danger');
        return;
    }

    if (row) {
        const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'}) : '—';
        
        row.cells[1].textContent = orderRef;
        row.cells[2].innerHTML = `<i class="fa-solid fa-location-dot" style="color:#6366f1;margin-right:4px;"></i>${dest}`;
        
        // Handle driver name, keep vehicle if it exists
        const oldDriverHtml = row.cells[3].innerHTML;
        const vehicleHtmlMatch = oldDriverHtml.match(/(<br><small.*<\/small>)/);
        row.cells[3].innerHTML = `${driver}${vehicleHtmlMatch ? vehicleHtmlMatch[1] : ''}`;
        
        // Handle dates only if provided, else keep existing or set default
        const newDispatchDate = dispatch ? fmtDate(dispatch) : row.cells[4].textContent;
        const newEtaDate = eta ? fmtDate(eta) : row.cells[5].textContent;
        
        row.cells[4].textContent = newDispatchDate;
        row.cells[5].textContent = newEtaDate;

        const badgeMap = {
            'Pending': 'badge-orange',
            'In Transit': 'badge-blue',
            'Delivered': 'badge-success',
            'Delayed': 'badge-danger'
        };
        row.cells[6].innerHTML = `<span class="badge ${badgeMap[status] || 'badge-blue'}">${status}</span>`;
        
        // Update edit button onclick arguments
        const editBtn = row.cells[7].querySelector('button[title="Edit"]');
        if (editBtn) {
            // Need original YYYY-MM-DD for modal, so use current inputs if valid
            editBtn.setAttribute('onclick', `openEditShipment(this, '${shpId}', '${orderRef}', '${dest}', '${driver}', '${dispatch}', '${eta}', '${status}')`);
        }
    }

    closeModal('editShipmentModal');
    showToast(`Shipment ${shpId} updated successfully`, 'success');
}

// ============================================
// ADMINISTRATION — TABS & FORMS
// ============================================

// Inject admin-tab & toggle-switch styles once
(function injectAdminStyles() {
    if (document.getElementById('adminTabStyle')) return;
    const s = document.createElement('style');
    s.id = 'adminTabStyle';
    s.textContent = `
        .admin-tab {
            flex:1; padding:0.5rem 1rem; border:none; border-radius:7px;
            background:transparent; color:var(--text-secondary); cursor:pointer;
            font-size:0.82rem; font-weight:500; display:flex; align-items:center;
            gap:0.4rem; justify-content:center; transition:all 0.2s;
        }
        .admin-tab:hover { background:var(--bg-hover); color:var(--text-primary); }
        .admin-tab.active {
            background:var(--primary-600); color:#fff;
            box-shadow:0 2px 8px rgba(99,102,241,0.35);
        }
        .toggle-switch { position:relative; display:inline-block; width:42px; height:24px; flex-shrink:0; }
        .toggle-switch input { opacity:0; width:0; height:0; }
        .toggle-slider {
            position:absolute; cursor:pointer; inset:0; background:#374151;
            border-radius:24px; transition:.3s;
        }
        .toggle-slider:before {
            content:""; position:absolute; width:18px; height:18px;
            left:3px; bottom:3px; background:#fff; border-radius:50%; transition:.3s;
        }
        .toggle-switch input:checked + .toggle-slider { background:#10b981; }
        .toggle-switch input:checked + .toggle-slider:before { transform:translateX(18px); }
    `;
    document.head.appendChild(s);
})();

function switchAdminTab(tab) {
    // Hide all tab contents
    document.querySelectorAll('.admin-tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.admin-tab').forEach(btn => btn.classList.remove('active'));

    // Show selected
    const content = document.getElementById('adminTab-' + tab);
    if (content) content.style.display = '';
    const tabBtn = document.getElementById('atab-' + tab);
    if (tabBtn) tabBtn.classList.add('active');

    // Update page action button
    const actions = document.getElementById('adminPageActions');
    if (!actions) return;
    const btns = {
        users:    `<button class="btn btn-primary" onclick="showAddUserModal()"><i class="fa-solid fa-user-plus"></i> Add User</button>`,
        branches: `<button class="btn btn-primary" onclick="openModal('newBranchModal')"><i class="fa-solid fa-plus"></i> Add Branch</button>`,
        audit:    `<button class="btn btn-outline" onclick="showToast('Audit log exported!','success')"><i class="fa-solid fa-download"></i> Export Log</button>`,
        settings: ``
    };
    actions.innerHTML = btns[tab] || '';
}

function filterAdminUsers() {
    const q = (document.getElementById('userSearchInput')?.value || '').toLowerCase();
    document.querySelectorAll('#adminUsersBody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
}

function saveBranch() {
    const name    = document.getElementById('branchName')?.value.trim();
    const city    = document.getElementById('branchCity')?.value;
    const manager = document.getElementById('branchManager')?.value.trim();
    const phone   = document.getElementById('branchPhone')?.value.trim() || '—';
    const emp     = document.getElementById('branchEmp')?.value || '0';
    const status  = document.getElementById('branchStatus')?.value || 'Active';

    if (!name)    { showToast('Branch name is required!', 'error'); return; }
    if (!city)    { showToast('Please select a city!', 'error'); return; }
    if (!manager) { showToast('Branch manager name is required!', 'error'); return; }

    const tbody = document.getElementById('branchesBody');
    if (!tbody) return;

    const count = tbody.querySelectorAll('tr').length;
    const newId = 'BR-' + String(count + 1).padStart(3, '0');

    const badgeClass = status === 'Active' ? 'badge-success' : status === 'Under Setup' ? 'badge-warning' : 'badge-danger';

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><strong>${newId}</strong></td>
        <td>${name}</td>
        <td><i class="fa-solid fa-location-dot" style="color:#10b981;margin-right:4px;"></i>${city}</td>
        <td>${manager}</td>
        <td>${phone}</td>
        <td>${emp}</td>
        <td><span class="badge ${badgeClass}">${status}</span></td>
        <td><button class="btn-icon" onclick="showToast('Edit coming soon','info')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-icon danger" onclick="this.closest('tr').remove();showToast('Branch removed','error')"><i class="fa-solid fa-trash"></i></button></td>`;
    tbody.prepend(tr);

    ['branchName','branchPhone','branchAddress','branchEmp'].forEach(id => { const el = document.getElementById(id); if(el) el.value=''; });
    ['branchCity','branchStatus'].forEach(id => { const el = document.getElementById(id); if(el) el.selectedIndex=0; });
    closeModal('newBranchModal');
    showToast(`Branch ${newId} — ${name} (${city}) added! 🏢`, 'success');
}

function filterAuditLogs() {
    const mod = (document.getElementById('auditModuleFilter')?.value || '').toLowerCase();
    const act = (document.getElementById('auditActionFilter')?.value || '').toLowerCase();
    document.querySelectorAll('#auditLogsBody tr').forEach(row => {
        const text = row.textContent.toLowerCase();
        const modMatch = !mod || text.includes(mod);
        const actMatch = !act || text.includes(act);
        row.style.display = (modMatch && actMatch) ? '' : 'none';
    });
}

function saveCompanySettings() {
    const name = document.getElementById('setCompanyName')?.value.trim();
    if (!name) { showToast('Company name cannot be empty!', 'error'); return; }
    showToast('Company settings saved successfully! ✅', 'success');
}

function saveSystemConfig() {
    showToast('System configuration saved! ⚙️', 'success');
}

// ============================================
// HR MANAGEMENT — TABS & FORMS
// ============================================
function switchHRTab(tab) {
    document.querySelectorAll('#module-hr .admin-tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('#module-hr .admin-tab').forEach(btn => btn.classList.remove('active'));

    const content = document.getElementById('hrTab-' + tab);
    if (content) content.style.display = '';
    const tabBtn = document.getElementById('hrtab-' + tab);
    if (tabBtn) tabBtn.classList.add('active');

    const actions = document.getElementById('hrPageActions');
    if (!actions) return;
    const btns = {
        employees: `<button class="btn btn-primary" onclick="openModal('addEmployeeModal')"><i class="fa-solid fa-user-plus"></i> Add Employee</button>`,
        attendance:`<button class="btn btn-primary" onclick="saveAttendance()"><i class="fa-solid fa-floppy-disk"></i> Save Attendance</button>`,
        leave:     `<button class="btn btn-primary" onclick="openModal('applyLeaveModal')"><i class="fa-solid fa-plus"></i> Apply Leave</button>`,
        payroll:   `<button class="btn btn-primary" onclick="runPayroll()"><i class="fa-solid fa-play"></i> Run Payroll</button>`
    };
    actions.innerHTML = btns[tab] || '';

    // Set today's date on attendance tab
    if (tab === 'attendance') {
        const dp = document.getElementById('attendDatePicker');
        const lbl = document.getElementById('attendDateLabel');
        if (dp && !dp.value) dp.value = new Date().toISOString().split('T')[0];
        if (lbl && dp) lbl.textContent = new Date(dp.value + 'T00:00:00').toLocaleDateString('en-IN', {day:'2-digit',month:'long',year:'numeric'});
    }
}

function updateAttendStatus(sel) {
    const td = sel.closest('tr').querySelector('td:nth-child(6)');
    const map = { Present:'badge-success', Absent:'badge-danger', 'Half Day':'badge-orange', WFH:'badge-blue', 'On Leave':'badge-warning' };
    if (td) td.innerHTML = `<span class="badge ${map[sel.value] || 'badge-success'}">${sel.value}</span>`;
}

function saveAttendance() {
    const dp = document.getElementById('attendDatePicker');
    const dateStr = dp?.value ? new Date(dp.value + 'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : 'today';
    showToast(`Attendance for ${dateStr} saved successfully! ✅`, 'success');
}

function loadAttendance() {
    const dp = document.getElementById('attendDatePicker');
    const lbl = document.getElementById('attendDateLabel');
    if (lbl && dp?.value) lbl.textContent = new Date(dp.value + 'T00:00:00').toLocaleDateString('en-IN', {day:'2-digit',month:'long',year:'numeric'});
}

function saveEmployee() {
    const name   = document.getElementById('empName')?.value.trim();
    const dept   = document.getElementById('empDept')?.value;
    const pos    = document.getElementById('empPosition')?.value.trim();
    const phone  = document.getElementById('empPhone')?.value.trim()  || '—';
    const salary = document.getElementById('empSalary')?.value.trim() || '0';
    const status = document.getElementById('empStatus')?.value || 'Active';

    if (!name)  { showToast('Employee name is required!', 'error'); return; }
    if (!dept)  { showToast('Please select department!', 'error'); return; }
    if (!pos)   { showToast('Position is required!', 'error'); return; }

    const tbody = document.getElementById('employeeBody');
    if (!tbody) return;

    const newId  = hrNextEmpId();
    const badgeC = status === 'Active' ? 'badge-success' : status === 'On Leave' ? 'badge-warning' : 'badge-danger';
    const salFmt = parseInt(salary.replace(/,/g,'')).toLocaleString('en-IN');

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${newId}</td>
        <td><strong>${name}</strong></td>
        <td>${dept}</td>
        <td>${pos}</td>
        <td>${phone}</td>
        <td>Rs. ${salFmt}</td>
        <td><span class="badge ${badgeC}">${status}</span></td>
        <td>
            <button class="btn-icon" onclick="openEditEmployee('${newId}', '${hrJs(name)}', '${hrJs(dept)}', '${hrJs(pos)}', '${hrJs(phone)}', '${salFmt}', '${status}')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-icon danger" onclick="this.closest('tr').remove();showToast('Employee removed','error')"><i class="fa-solid fa-trash"></i></button>
        </td>`;
    tbody.prepend(tr);
    hrSyncNewEmployee(newId, name, dept);

    ['empName','empPosition','empPhone','empSalary','empEmail'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
    ['empDept','empStatus'].forEach(id=>{const el=document.getElementById(id);if(el)el.selectedIndex=0;});
    closeModal('addEmployeeModal');

    // Update KPI
    const kpi = document.getElementById('hrTotalEmp');
    if (kpi) kpi.textContent = parseInt(kpi.textContent||0) + 1;
    showToast(`Employee ${newId} — ${name} added! 👤`, 'success');
}

function applyLeave() {
    const emp    = document.getElementById('lvEmployee')?.value;
    const type   = document.getElementById('lvType')?.value;
    const from   = document.getElementById('lvFrom')?.value;
    const to     = document.getElementById('lvTo')?.value;
    const reason = document.getElementById('lvReason')?.value.trim() || '—';

    if (!emp)  { showToast('Please select employee!', 'error'); return; }
    if (!type) { showToast('Please select leave type!', 'error'); return; }
    if (!from) { showToast('From date is required!', 'error'); return; }
    if (!to)   { showToast('To date is required!', 'error'); return; }

    const tbody = document.getElementById('leaveBody');
    if (!tbody) return;

    const count = tbody.querySelectorAll('tr').length;
    const newId = 'LV-' + String(count + 1).padStart(3,'0');
    const fmt   = d => new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
    const days  = Math.max(1, Math.ceil((new Date(to)-new Date(from))/(1000*60*60*24)) + 1);

    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><strong>${newId}</strong></td>
        <td>${emp}</td>
        <td>—</td>
        <td>${type}</td>
        <td>${fmt(from)}</td>
        <td>${fmt(to)}</td>
        <td>${days}</td>
        <td><span class="badge badge-warning">Pending</span></td>
        <td><button class="btn btn-sm success" onclick="approveLeave(this)">Approve</button> <button class="btn btn-sm danger" onclick="rejectLeave(this)">Reject</button></td>`;
    tbody.prepend(tr);

    ['lvReason'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
    ['lvEmployee','lvType'].forEach(id=>{const el=document.getElementById(id);if(el)el.selectedIndex=0;});
    ['lvFrom','lvTo'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
    closeModal('applyLeaveModal');
    showToast(`Leave ${newId} applied for ${emp} (${days} day${days>1?'s':''})`, 'success');
}

function runPayroll() {
    const month = document.getElementById('payrollMonthFilter')?.value || 'current month';
    document.querySelectorAll('#payrollBody tr').forEach(row => {
        const badge = row.querySelector('td:nth-child(8) .badge');
        if (badge && badge.textContent === 'Pending') {
            badge.className = 'badge badge-success';
            badge.textContent = 'Paid';
        }
    });
    showToast(`Payroll for ${month} processed successfully! 💰`, 'success');
}

// Inject Add Employee & Apply Leave modals on first run
(function injectHRModals() {
    if (document.getElementById('addEmployeeModal')) return;
    document.body.insertAdjacentHTML('beforeend', `
    <!-- Add Employee Modal -->
    <div class="modal-overlay" id="addEmployeeModal">
        <div class="modal" style="max-width:620px;">
            <div class="modal-header" style="background:linear-gradient(135deg,rgba(99,102,241,0.15),rgba(67,56,202,0.08));">
                <h3><i class="fa-solid fa-user-plus" style="color:#6366f1;"></i> Add New Employee</h3>
                <button class="modal-close" onclick="closeModal('addEmployeeModal')"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <div class="form-row">
                    <div class="form-group"><label>Full Name *</label><input type="text" id="empName" placeholder="e.g. Anjali Mehta" class="form-control"></div>
                    <div class="form-group"><label>Email</label><input type="email" id="empEmail" placeholder="email@company.com" class="form-control"></div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Department *</label>
                        <select id="empDept" class="form-control">
                            <option value="">Select Department</option>
                            <option>Sales</option><option>Production</option><option>Quality</option>
                            <option>Inventory</option><option>HR</option><option>Finance</option><option>Management</option>
                        </select>
                    </div>
                    <div class="form-group"><label>Position / Designation *</label><input type="text" id="empPosition" placeholder="e.g. Sales Executive" class="form-control"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Phone</label><input type="tel" id="empPhone" placeholder="98XXXXXXXX" class="form-control"></div>
                    <div class="form-group"><label>Basic Salary (Rs. )</label><input type="text" id="empSalary" placeholder="45,000" class="form-control"></div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Status</label>
                        <select id="empStatus" class="form-control">
                            <option value="Active">Active</option>
                            <option value="Probation">Probation</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                    <div class="form-group"><label>Join Date</label><input type="date" id="empJoinDate" class="form-control"></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-outline" onclick="closeModal('addEmployeeModal')">Cancel</button>
                <button class="btn btn-primary" onclick="saveEmployee()"><i class="fa-solid fa-floppy-disk"></i> Save Employee</button>
            </div>
        </div>
    </div>

    <!-- Apply Leave Modal -->
    <div class="modal-overlay" id="applyLeaveModal">
        <div class="modal" style="max-width:520px;">
            <div class="modal-header" style="background:linear-gradient(135deg,rgba(245,158,11,0.15),rgba(217,119,6,0.08));">
                <h3><i class="fa-solid fa-umbrella-beach" style="color:#f59e0b;"></i> Apply Leave</h3>
                <button class="modal-close" onclick="closeModal('applyLeaveModal')"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <div class="form-row">
                    <div class="form-group">
                        <label>Employee *</label>
                        <select id="lvEmployee" class="form-control">
                            <option value="">Select Employee</option>
                            <option>Rahul Sharma</option><option>Priya Patel</option><option>Amit Kumar</option>
                            <option>Neha Singh</option><option>Suresh Gupta</option><option>Kavita Rao</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Leave Type *</label>
                        <select id="lvType" class="form-control">
                            <option value="">Select Type</option>
                            <option>Casual</option><option>Medical</option><option>Earned</option>
                            <option>Sick</option><option>Maternity</option><option>Paternity</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>From Date *</label><input type="date" id="lvFrom" class="form-control"></div>
                    <div class="form-group"><label>To Date *</label><input type="date" id="lvTo" class="form-control"></div>
                </div>
                <div class="form-row">
                    <div class="form-group" style="flex:1;"><label>Reason</label><input type="text" id="lvReason" placeholder="Brief reason for leave..." class="form-control"></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-outline" onclick="closeModal('applyLeaveModal')">Cancel</button>
                <button class="btn btn-primary" onclick="applyLeave()" style="background:#f59e0b;border-color:#f59e0b;"><i class="fa-solid fa-paper-plane"></i> Submit Leave</button>
            </div>
        </div>
    </div>`);
})();

function saveSettings() {
    const theme = document.getElementById('stTheme').value;
    const companyName = document.getElementById('stCompanyName').value;
    
    // Minimal demonstration of applying settings (e.g., changing a title or saving state)
    if (theme === 'light') {
        showToast('Light theme will be implemented soon.', 'warning');
    }
    
    closeModal('settingsModal');
    showToast('Settings saved successfully for ' + companyName, 'success');
}

function printCurrentReport() {
    window.print();
    showToast('Preparing report for printing...', 'success');
}

// ============================================
// EXCEL EXPORT SYSTEM (SheetJS / XLSX)
// ============================================

/**
 * Generic: kisi bhi HTML table body se Excel download karo
 * @param {string} tbodyId   - tbody element ka ID
 * @param {string} fileName  - download file name (bina .xlsx)
 * @param {string[]} headers - column headers array (optional)
 */
function exportTableToExcel(tbodyId, fileName, headers) {
    if (typeof XLSX === 'undefined') {
        showToast('Excel library load nahi hua. Internet check karein.', 'danger');
        return;
    }
    const tbody = document.getElementById(tbodyId);
    if (!tbody) {
        showToast('Table data nahi mila!', 'danger');
        return;
    }

    const rows = tbody.querySelectorAll('tr');
    if (!rows.length) {
        showToast('Export karne ke liye koi data nahi hai!', 'warning');
        return;
    }

    const data = [];

    // Headers row
    if (headers && headers.length) {
        data.push(headers);
    }

    // Table rows
    rows.forEach(row => {
        const cols = row.querySelectorAll('td');
        const rowData = [];
        cols.forEach(td => {
            // Button/icon columns ko skip karo
            if (td.querySelector('button') && !td.querySelector('button + button') && td.textContent.trim().length < 4) return;
            // Nested text nikaalo (badges, divs, etc)
            const text = td.innerText.trim().replace(/\s+/g, ' ');
            rowData.push(text);
        });
        if (rowData.length) data.push(rowData);
    });

    _downloadExcel(data, fileName);
}

/**
 * Inventory data ko Excel mein export karo (structured data se)
 */
function exportInventoryToExcel() {
    if (typeof XLSX === 'undefined') {
        showToast('Excel library load nahi hua!', 'danger'); return;
    }
    const headers = ['Product Name', 'Category', 'Batch No', 'Mfg Date', 'Exp Date', 'Stock (Units)', 'Reorder Level', 'Unit Price (Rs. )', 'Status'];
    const data = [headers];
    inventoryData.forEach(p => {
        const stock = parseInt(p.stock);
        const reorder = parseInt(p.reorder);
        let status = 'Good';
        if (stock <= reorder * 0.2) status = 'Critical';
        else if (stock < reorder) status = 'Low';
        data.push([p.name, p.category, p.batch, p.mfg, p.exp, stock, reorder, p.price, status]);
    });
    _downloadExcel(data, 'PharmaCare_Inventory');
}

/**
 * Sales data ko Excel mein export karo
 */
function exportSalesToExcel() {
    if (typeof XLSX === 'undefined') {
        showToast('Excel library load nahi hua!', 'danger'); return;
    }
    const headers = ['Order ID', 'Customer', 'Date', 'Sales Rep', 'Items', 'Amount (Rs. )', 'Status'];
    const data = [headers];
    salesData.forEach(s => {
        data.push([s.id, s.customer, s.date, s.rep, s.items, s.amount, s.status]);
    });
    _downloadExcel(data, 'PharmaCare_Sales_Orders');
}

/**
 * Full ERP export - multiple sheets mein poora data
 */
function exportToExcel() {
    if (typeof XLSX === 'undefined') {
        showToast('Excel library load nahi hua. Internet check karein.', 'danger');
        return;
    }

    const wb = XLSX.utils.book_new();
    wb.Props = {
        Title: 'PharmaCare ERP Report',
        Author: 'PharmaCare ERP System',
        CreatedDate: new Date()
    };

    // ---- Sheet 1: Inventory ----
    const invHeaders = ['Product Name', 'Category', 'Batch No', 'Mfg Date', 'Exp Date', 'Stock (Units)', 'Reorder Level', 'Unit Price (Rs. )', 'Status'];
    const invData = [invHeaders];
    inventoryData.forEach(p => {
        const stock = parseInt(p.stock);
        const reorder = parseInt(p.reorder);
        let status = 'Good';
        if (stock <= reorder * 0.2) status = 'Critical';
        else if (stock < reorder) status = 'Low';
        invData.push([p.name, p.category, p.batch, p.mfg, p.exp, stock, reorder, p.price, status]);
    });
    const wsInv = XLSX.utils.aoa_to_sheet(invData);
    _styleSheet(wsInv, invHeaders.length);
    XLSX.utils.book_append_sheet(wb, wsInv, 'Inventory');

    // ---- Sheet 2: Sales Orders ----
    const salesHeaders = ['Order ID', 'Customer', 'Date', 'Sales Rep', 'Items', 'Amount (Rs. )', 'Status'];
    const salesRows = [salesHeaders];
    salesData.forEach(s => {
        salesRows.push([s.id, s.customer, s.date, s.rep, s.items, s.amount, s.status]);
    });
    const wsSales = XLSX.utils.aoa_to_sheet(salesRows);
    _styleSheet(wsSales, salesHeaders.length);
    XLSX.utils.book_append_sheet(wb, wsSales, 'Sales Orders');

    // ---- Sheet 3: Employees (from table) ----
    const empData = _extractTableData('employeeBody', ['Emp ID', 'Name', 'Department', 'Position', 'Phone', 'Salary', 'Status']);
    if (empData.length > 1) {
        const wsEmp = XLSX.utils.aoa_to_sheet(empData);
        _styleSheet(wsEmp, empData[0].length);
        XLSX.utils.book_append_sheet(wb, wsEmp, 'Employees');
    }

    // ---- Sheet 4: Expenses (from table) ----
    const expData = _extractTableData('expensesBody', ['Date', 'Category', 'Description', 'Amount', 'Status', 'Reference']);
    if (expData.length > 1) {
        const wsExp = XLSX.utils.aoa_to_sheet(expData);
        _styleSheet(wsExp, expData[0].length);
        XLSX.utils.book_append_sheet(wb, wsExp, 'Expenses');
    }

    // ---- Sheet 5: Transactions (from table) ----
    const txData = _extractTableData('transactionsBody', ['Date', 'Description', 'Type', 'Amount', 'Balance', 'Reference']);
    if (txData.length > 1) {
        const wsTx = XLSX.utils.aoa_to_sheet(txData);
        _styleSheet(wsTx, txData[0].length);
        XLSX.utils.book_append_sheet(wb, wsTx, 'Transactions');
    }

    // ---- Sheet 6: Invoices (from table) ----
    const invTableData = _extractTableData('invoicesBody', ['Invoice No', 'Customer', 'Date', 'Amount', 'Status']);
    if (invTableData.length > 1) {
        const wsInvT = XLSX.utils.aoa_to_sheet(invTableData);
        _styleSheet(wsInvT, invTableData[0].length);
        XLSX.utils.book_append_sheet(wb, wsInvT, 'Invoices');
    }

    // ---- Download ----
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `PharmaCare_ERP_Export_${date}.xlsx`);
    showToast('✅ PharmaCare ERP data Excel mein download ho gaya!', 'success');
}

/**
 * Helper: HTML table body se 2D array nikalo
 */
function _extractTableData(tbodyId, headers) {
    const data = headers ? [headers] : [];
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return data;
    tbody.querySelectorAll('tr').forEach(row => {
        const cols = row.querySelectorAll('td');
        const rowData = [];
        cols.forEach(td => {
            const text = td.innerText.trim().replace(/\s+/g, ' ');
            // Skip pure button cells
            if (td.children.length && !text) return;
            rowData.push(text);
        });
        if (rowData.length) data.push(rowData);
    });
    return data;
}

/**
 * Helper: 2D array se Excel file download karo
 */
function _downloadExcel(data, fileName) {
    const ws = XLSX.utils.aoa_to_sheet(data);
    _styleSheet(ws, data[0] ? data[0].length : 5);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    const date = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `${fileName}_${date}.xlsx`);
    showToast(`✅ ${fileName.replace(/_/g,' ')} Excel download ho gaya!`, 'success');
}

/**
 * Helper: Sheet ki column widths auto-set karo
 */
function _styleSheet(ws, colCount) {
    const colWidth = [];
    for (let i = 0; i < colCount; i++) colWidth.push({ wch: 22 });
    ws['!cols'] = colWidth;
}

// Attempt API load after page ready
setTimeout(loadFromAPI, 500);

// ============================================
// SALES DASHBOARD & PERFORMANCE OVERVIEW
// ============================================
const salesPerfDatasets = {
    week: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        revenue: [285000, 342000, 318000, 395000, 412000, 368000, 445000],
        target:  [340000, 340000, 340000, 380000, 380000, 380000, 400000],
        gross:   'Rs. 26,15,000',
        net:     'Rs. 25,65,000',
        goal:    'Rs. 25,60,000',
        attain:  '100.2% achieved',
        fulfill: '95.8%'
    },
    month: {
        labels: ['Sep 1', 'Sep 5', 'Sep 9', 'Sep 13', 'Sep 17', 'Sep 21', 'Sep 25', 'Sep 29'],
        revenue: [220000, 295000, 265000, 340000, 310000, 375000, 325000, 350000],
        target:  [280000, 300000, 300000, 330000, 330000, 360000, 380000, 400000],
        gross:   'Rs. 25,40,000',
        net:     'Rs. 24,80,000',
        goal:    'Rs. 26,80,000',
        attain:  '92.5% achieved',
        fulfill: '94.2%'
    },
    year: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
        revenue: [820000, 940000, 1120000, 1080000, 1350000, 1420000, 1280000, 1560000, 2480000],
        target:  [900000, 950000, 1100000, 1150000, 1300000, 1400000, 1400000, 1600000, 2680000],
        gross:   'Rs. 1,24,10,000',
        net:     'Rs. 1,20,50,000',
        goal:    'Rs. 1,24,80,000',
        attain:  '96.6% achieved',
        fulfill: '95.1%'
    }
};

let currentSalesPerfRange = 'month';

function initSalesDashboard() {
    initSalesPerfOverviewChart(currentSalesPerfRange);
    initSalesCategoryChart();
    renderSalesDashboardTable();
    updateSalesDashboardKPIs();
}

function setSalesPerfRange(range, btn) {
    currentSalesPerfRange = range;
    const container = document.getElementById('salesPerfRangeBtns');
    if (container) {
        container.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
    }
    if (btn) btn.classList.add('active');
    initSalesPerfOverviewChart(range);
}

function initSalesPerfOverviewChart(range = 'month') {
    destroyChart('salesPerfOverviewChart');
    const ctx = document.getElementById('salesPerfOverviewChart');
    if (!ctx) return;

    const d = salesPerfDatasets[range] || salesPerfDatasets.month;
    setEl('spGrossSales', d.gross);
    setEl('spNetRevenue', d.net);
    setEl('spTargetGoal', d.goal);
    setEl('spTargetAttain', d.attain);
    setEl('spFulfillmentRate', d.fulfill);

    const c = ctx.getContext('2d');
    const grad = makeGradient(c, 'rgba(99,102,241,0.42)', 'rgba(99,102,241,0.02)');

    charts.salesPerfOverviewChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: d.labels,
            datasets: [
                {
                    label: 'Actual Revenue (Rs.)',
                    data: d.revenue,
                    borderColor: '#6366f1',
                    backgroundColor: grad,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#6366f1',
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    borderWidth: 2.5
                },
                {
                    label: 'Sales Target (Rs.)',
                    data: d.target,
                    borderColor: '#10b981',
                    borderDash: [6, 4],
                    fill: false,
                    tension: 0.25,
                    pointRadius: 0,
                    borderWidth: 2
                }
            ]
        },
        options: {
            ...chartDefaults,
            plugins: {
                ...chartDefaults.plugins,
                legend: {
                    display: true,
                    labels: { color: '#94a3b8', font: { size: 11 } }
                }
            }
        }
    });
}

function initSalesCategoryChart() {
    destroyChart('salesCategoryChart');
    const ctx = document.getElementById('salesCategoryChart');
    if (!ctx) return;

    charts.salesCategoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Antibiotics', 'Analgesics', 'Cardiac', 'Diabetes & GI', 'Vitamins'],
            datasets: [{
                data: [34, 26, 20, 12, 8],
                backgroundColor: ['#6366f1', '#10b981', '#8b5cf6', '#f97316', '#14b8a6'],
                borderColor: '#1e2d3e',
                borderWidth: 3,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '66%',
            plugins: {
                legend: { display: false },
                tooltip: { ...chartDefaults.plugins.tooltip }
            }
        }
    });
}

function renderSalesDashboardTable(data) {
    const rows = data || salesData;
    const tbody = document.getElementById('salesDashboardBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No matching sales orders found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(s => {
        const statusClass = {
            'Completed':  'badge-success',
            'Pending':    'badge-warning',
            'Dispatched': 'badge-blue'
        }[s.status] || 'badge-warning';

        return `<tr>
            <td><strong>${s.id}</strong></td>
            <td style="font-weight:500;">${s.customer}</td>
            <td>${s.date}</td>
            <td>${s.rep}</td>
            <td>${s.items}</td>
            <td><strong>Rs. ${Number(s.amount).toLocaleString('en-IN')}</strong></td>
            <td><span class="badge ${statusClass}">${s.status}</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="View" onclick="showToast('Viewing ${s.id} — ${s.customer}','info')"><i class="fa-solid fa-eye"></i></button>
                ${s.status === 'Pending' ? `<button class="btn-icon success" title="Dispatch" onclick="dispatchOrder('${s.id}', this)"><i class="fa-solid fa-truck"></i></button>` : ''}
            </td>
        </tr>`;
    }).join('');
}

function filterSalesDashboardTable() {
    const search = (document.getElementById('salesDashSearch')?.value || '').toLowerCase();
    const rep    = document.getElementById('salesDashRepFilter')?.value || '';
    const status = document.getElementById('salesDashStatusFilter')?.value || '';

    const filtered = salesData.filter(s => {
        const matchSearch = !search ||
            s.id.toLowerCase().includes(search) ||
            s.customer.toLowerCase().includes(search) ||
            s.rep.toLowerCase().includes(search);
        const matchRep    = !rep    || s.rep === rep;
        const matchStatus = !status || s.status === status;
        return matchSearch && matchRep && matchStatus;
    });

    renderSalesDashboardTable(filtered);
}

function updateSalesDashboardKPIs() {
    const pendingCount = salesData.filter(s => s.status === 'Pending').length;
    setEl('sdPendingOrders', pendingCount);
    setEl('sdTotalOrders', 120 + salesData.length);
}

function refreshSalesDashboard() {
    initSalesDashboard();
    showToast('Sales Dashboard refreshed', 'info');
}

// ============================================
// OPERATIONS: MEDICAL REPS (SALES MEN, DAILY VISITS, TARGETS)
// ============================================
let medicalRepsData = [
    { id: 'MR-001', name: 'Rahul Sharma', territory: 'North Zone',   phone: '+92 300 4128901', accounts: 28, monthlySales: 985000, status: 'Active' },
    { id: 'MR-002', name: 'Priya Patel',  territory: 'West Zone',    phone: '+92 321 5543210', accounts: 22, monthlySales: 712000, status: 'Active' },
    { id: 'MR-003', name: 'Amit Kumar',   territory: 'South Zone',   phone: '+92 333 7894561', accounts: 19, monthlySales: 465000, status: 'Active' },
    { id: 'MR-004', name: 'Neha Singh',   territory: 'East Zone',    phone: '+92 345 9988776', accounts: 15, monthlySales: 234000, status: 'Active' },
    { id: 'MR-005', name: 'Suresh Gupta', territory: 'Central Zone', phone: '+92 312 6677889', accounts: 11, monthlySales: 84000,  status: 'On Leave' }
];

let dailyVisitsData = [
    { id: 'VIS-101', date: '2026-12-11', rep: 'Rahul Sharma', client: 'Apollo Hospitals',   territory: 'North Zone',   purpose: 'Antibiotics detailing + 6 sample packs', orderValue: 85000, status: 'Completed' },
    { id: 'VIS-102', date: '2026-12-11', rep: 'Priya Patel',  client: 'MedPlus Pharmacy',   territory: 'West Zone',    purpose: 'Monthly restock & new price list',       orderValue: 42000, status: 'Completed' },
    { id: 'VIS-103', date: '2026-12-11', rep: 'Amit Kumar',   client: 'Care Wellness',      territory: 'South Zone',   purpose: 'Cardiac range presentation',             orderValue: 54000, status: 'Completed' },
    { id: 'VIS-104', date: '2026-12-11', rep: 'Neha Singh',   client: 'City Clinic',        territory: 'East Zone',    purpose: 'Sample drop: Vitamin D3 60K',            orderValue: 18500, status: 'Scheduled' },
    { id: 'VIS-105', date: '2026-12-10', rep: 'Rahul Sharma', client: 'Sunrise Pharmacy',   territory: 'North Zone',   purpose: 'Payment follow-up & order pickup',       orderValue: 34000, status: 'Completed' },
    { id: 'VIS-106', date: '2026-12-10', rep: 'Suresh Gupta', client: 'HealthPlus Store',   territory: 'Central Zone', purpose: 'New product introduction',               orderValue: 0,     status: 'Follow-up' }
];

let mrTargetsData = [
    { repId: 'MR-001', rep: 'Rahul Sharma', territory: 'North Zone',   period: 'Sep 2024', goal: 1000000, achieved: 985000, visitGoal: 60, visitsDone: 58 },
    { repId: 'MR-002', rep: 'Priya Patel',  territory: 'West Zone',    period: 'Sep 2024', goal: 750000,  achieved: 712000, visitGoal: 55, visitsDone: 51 },
    { repId: 'MR-003', rep: 'Amit Kumar',   territory: 'South Zone',   period: 'Sep 2024', goal: 520000,  achieved: 465000, visitGoal: 50, visitsDone: 44 },
    { repId: 'MR-004', rep: 'Neha Singh',   territory: 'East Zone',    period: 'Sep 2024', goal: 280000,  achieved: 234000, visitGoal: 45, visitsDone: 38 },
    { repId: 'MR-005', rep: 'Suresh Gupta', territory: 'Central Zone', period: 'Sep 2024', goal: 130000,  achieved: 84000,  visitGoal: 40, visitsDone: 25 }
];

function _syncMRDropdowns() {
    const optionsHtml = medicalRepsData.map(r => `<option value="${r.name}">${r.name} (${r.territory})</option>`).join('');
    const filterHtml  = '<option value="">All Sales Men</option>' + medicalRepsData.map(r => `<option value="${r.name}">${r.name}</option>`).join('');

    const dvFilter = document.getElementById('dvRepFilter');
    if (dvFilter) {
        const cur = dvFilter.value;
        dvFilter.innerHTML = filterHtml;
        if (cur) dvFilter.value = cur;
    }
    const dvFormRep = document.getElementById('dvFormRep');
    if (dvFormRep) dvFormRep.innerHTML = optionsHtml;

    const tgtFormRep = document.getElementById('tgtFormRep');
    if (tgtFormRep) {
        tgtFormRep.innerHTML = medicalRepsData.map(r => `<option value="${r.id}">${r.name} (${r.id})</option>`).join('');
    }
}

// ---- SALES MEN ----
function initSalesMenModule() {
    renderSalesMen();
    updateSalesMenKPIs();
}

function updateSalesMenKPIs() {
    const total = medicalRepsData.length;
    const active = medicalRepsData.filter(r => r.status === 'Active').length;
    const zones = new Set(medicalRepsData.map(r => r.territory)).size;
    const totalSales = medicalRepsData.reduce((sum, r) => sum + (Number(r.monthlySales) || 0), 0);

    setEl('mrTotalReps', total);
    setEl('mrActiveReps', active);
    setEl('mrTerritories', zones);
    setEl('mrTotalSalesVal', 'Rs. ' + (totalSales / 100000).toFixed(1) + 'L');
}

function renderSalesMen(data) {
    const rows = data || medicalRepsData;
    const tbody = document.getElementById('salesMenBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No medical reps found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(r => {
        const badgeClass = {
            'Active':   'badge-success',
            'On Leave': 'badge-warning',
            'Inactive': 'badge-danger'
        }[r.status] || 'badge-blue';

        return `<tr>
            <td><strong>${r.id}</strong></td>
            <td style="font-weight:600;">${r.name}</td>
            <td>${r.territory}</td>
            <td>${r.phone}</td>
            <td>${r.accounts} accounts</td>
            <td><strong>Rs. ${Number(r.monthlySales).toLocaleString('en-IN')}</strong></td>
            <td><span class="badge ${badgeClass}">${r.status}</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="View" onclick="showToast('${r.id} — ${r.name} (${r.territory})','info')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon" title="Edit" onclick="openEditSalesMan('${r.id}')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deleteSalesMan('${r.id}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterSalesMen() {
    const search = (document.getElementById('mrSearchInput')?.value || '').toLowerCase();
    const territory = document.getElementById('mrTerritoryFilter')?.value || '';
    const status = document.getElementById('mrStatusFilter')?.value || '';

    const filtered = medicalRepsData.filter(r => {
        const matchSearch = !search ||
            r.id.toLowerCase().includes(search) ||
            r.name.toLowerCase().includes(search) ||
            r.territory.toLowerCase().includes(search);
        const matchTerritory = !territory || r.territory === territory;
        const matchStatus = !status || r.status === status;
        return matchSearch && matchTerritory && matchStatus;
    });
    renderSalesMen(filtered);
}

function openAddSalesManModal() {
    document.getElementById('editMRId').value = '';
    document.getElementById('salesManModalTitle').innerHTML = '<i class="fa-solid fa-user-doctor"></i> Add Sales Man';
    resetForm(['mrFormName', 'mrFormPhone', 'mrFormAccounts', 'mrFormSales']);
    document.getElementById('mrFormTerritory').value = 'North Zone';
    document.getElementById('mrFormStatus').value = 'Active';
    openModal('newSalesManModal');
}

function openEditSalesMan(id) {
    const rep = medicalRepsData.find(r => r.id === id);
    if (!rep) return;
    document.getElementById('editMRId').value = rep.id;
    document.getElementById('salesManModalTitle').innerHTML = `<i class="fa-solid fa-pen"></i> Edit ${rep.name}`;
    document.getElementById('mrFormName').value = rep.name;
    document.getElementById('mrFormTerritory').value = rep.territory;
    document.getElementById('mrFormPhone').value = rep.phone;
    document.getElementById('mrFormAccounts').value = rep.accounts;
    document.getElementById('mrFormSales').value = rep.monthlySales;
    document.getElementById('mrFormStatus').value = rep.status;
    openModal('newSalesManModal');
}

function saveSalesMan() {
    const editId    = document.getElementById('editMRId').value;
    const name      = document.getElementById('mrFormName').value.trim();
    const territory = document.getElementById('mrFormTerritory').value;
    const phone     = document.getElementById('mrFormPhone').value.trim();
    const accounts  = parseInt(document.getElementById('mrFormAccounts').value) || 0;
    const sales     = parseFloat(document.getElementById('mrFormSales').value) || 0;
    const status    = document.getElementById('mrFormStatus').value;

    if (!name || !phone) {
        showToast('Please enter Sales Man Name and Phone.', 'danger');
        return;
    }

    if (editId) {
        const rep = medicalRepsData.find(r => r.id === editId);
        if (rep) {
            rep.name = name;
            rep.territory = territory;
            rep.phone = phone;
            rep.accounts = accounts;
            rep.monthlySales = sales;
            rep.status = status;
        }
        showToast(`${name} updated successfully!`, 'success');
    } else {
        const newId = 'MR-' + String(medicalRepsData.length + 1).padStart(3, '0');
        medicalRepsData.unshift({ id: newId, name, territory, phone, accounts, monthlySales: sales, status });
        showToast(`${name} (${newId}) added to Medical Reps!`, 'success');
    }

    closeModal('newSalesManModal');
    renderSalesMen();
    updateSalesMenKPIs();
    _syncMRDropdowns();
}

function deleteSalesMan(id) {
    const rep = medicalRepsData.find(r => r.id === id);
    if (!rep) return;
    if (!confirm(`Remove ${rep.name} (${rep.id})?`)) return;
    medicalRepsData = medicalRepsData.filter(r => r.id !== id);
    renderSalesMen();
    updateSalesMenKPIs();
    _syncMRDropdowns();
    showToast(`${rep.name} removed.`, 'info');
}

// ---- DAILY VISITS ----
function initDailyVisitsModule() {
    _syncMRDropdowns();
    renderDailyVisits();
    updateDailyVisitsKPIs();
}

function updateDailyVisitsKPIs() {
    const total = dailyVisitsData.length;
    const completed = dailyVisitsData.filter(v => v.status === 'Completed').length;
    const pending = total - completed;
    const orderTotal = dailyVisitsData.reduce((s, v) => s + (Number(v.orderValue) || 0), 0);

    setEl('dvTotalVisits', total);
    setEl('dvCompletedVisits', completed);
    setEl('dvScheduledVisits', pending);
    setEl('dvOrderValue', 'Rs. ' + (orderTotal / 100000).toFixed(2) + 'L');
}

function renderDailyVisits(data) {
    const rows = data || dailyVisitsData;
    const tbody = document.getElementById('dailyVisitsBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No daily visits found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(v => {
        const badgeClass = {
            'Completed': 'badge-success',
            'Scheduled': 'badge-blue',
            'Follow-up': 'badge-warning'
        }[v.status] || 'badge-blue';

        return `<tr>
            <td><strong>${v.id}</strong></td>
            <td>${v.date}</td>
            <td style="font-weight:500;">${v.rep}</td>
            <td style="font-weight:600;">${v.client}</td>
            <td>${v.territory}</td>
            <td>${v.purpose}</td>
            <td><strong>Rs. ${Number(v.orderValue).toLocaleString('en-IN')}</strong></td>
            <td><span class="badge ${badgeClass}">${v.status}</span></td>
            <td style="white-space:nowrap;">
                ${v.status !== 'Completed' ? `<button class="btn-icon success" title="Mark Completed" onclick="completeDailyVisit('${v.id}')"><i class="fa-solid fa-check"></i></button>` : ''}
                <button class="btn-icon" title="View" onclick="showToast('${v.id}: ${v.rep} visited ${v.client}','info')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deleteDailyVisit('${v.id}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterDailyVisits() {
    const search = (document.getElementById('dvSearchInput')?.value || '').toLowerCase();
    const rep    = document.getElementById('dvRepFilter')?.value || '';
    const status = document.getElementById('dvStatusFilter')?.value || '';

    const filtered = dailyVisitsData.filter(v => {
        const matchSearch = !search ||
            v.id.toLowerCase().includes(search) ||
            v.rep.toLowerCase().includes(search) ||
            v.client.toLowerCase().includes(search) ||
            v.purpose.toLowerCase().includes(search);
        const matchRep    = !rep    || v.rep === rep;
        const matchStatus = !status || v.status === status;
        return matchSearch && matchRep && matchStatus;
    });
    renderDailyVisits(filtered);
}

function openNewDailyVisitModal() {
    _syncMRDropdowns();
    resetForm(['dvFormClient', 'dvFormPurpose', 'dvFormOrderVal']);
    const dateEl = document.getElementById('dvFormDate');
    if (dateEl) dateEl.value = new Date().toISOString().slice(0, 10);
    document.getElementById('dvFormStatus').value = 'Completed';
    openModal('newDailyVisitModal');
}

function saveDailyVisit() {
    const rep        = document.getElementById('dvFormRep').value;
    const date       = document.getElementById('dvFormDate').value || new Date().toISOString().slice(0, 10);
    const client     = document.getElementById('dvFormClient').value.trim();
    const territory  = document.getElementById('dvFormTerritory').value;
    const purpose    = document.getElementById('dvFormPurpose').value.trim();
    const orderValue = parseFloat(document.getElementById('dvFormOrderVal').value) || 0;
    const status     = document.getElementById('dvFormStatus').value;

    if (!rep || !client || !purpose) {
        showToast('Please fill Sales Man, Doctor/Pharmacy, and Purpose.', 'danger');
        return;
    }

    const id = 'VIS-' + (101 + dailyVisitsData.length);
    dailyVisitsData.unshift({ id, date, rep, client, territory, purpose, orderValue, status });

    closeModal('newDailyVisitModal');
    renderDailyVisits();
    updateDailyVisitsKPIs();
    showToast(`Visit ${id} logged for ${rep}!`, 'success');
}

function completeDailyVisit(id) {
    const visit = dailyVisitsData.find(v => v.id === id);
    if (!visit) return;
    visit.status = 'Completed';
    renderDailyVisits();
    updateDailyVisitsKPIs();
    showToast(`Visit ${id} marked as Completed.`, 'success');
}

function deleteDailyVisit(id) {
    if (!confirm(`Delete visit ${id}?`)) return;
    dailyVisitsData = dailyVisitsData.filter(v => v.id !== id);
    renderDailyVisits();
    updateDailyVisitsKPIs();
    showToast(`Visit ${id} deleted.`, 'info');
}

// ---- TARGETS ----
function initMRTargetsModule() {
    _syncMRDropdowns();
    renderMRTargets();
    updateMRTargetsKPIs();
    initMRTargetsChart();
}

function _getTargetStatus(pct) {
    if (pct >= 90) return 'On Target';
    if (pct >= 75) return 'In Progress';
    return 'Needs Focus';
}

function updateMRTargetsKPIs() {
    const totalGoal = mrTargetsData.reduce((s, t) => s + (Number(t.goal) || 0), 0);
    const totalAch  = mrTargetsData.reduce((s, t) => s + (Number(t.achieved) || 0), 0);
    const pct       = totalGoal > 0 ? ((totalAch / totalGoal) * 100).toFixed(1) : '0.0';
    const onTrack   = mrTargetsData.filter(t => (t.goal > 0 ? (t.achieved / t.goal) * 100 : 0) >= 90).length;

    setEl('tgtTotalGoal', 'Rs. ' + (totalGoal / 100000).toFixed(1) + 'L');
    setEl('tgtTotalAchieved', 'Rs. ' + (totalAch / 100000).toFixed(1) + 'L');
    setEl('tgtOverallPct', pct + '%');
    setEl('tgtRepsOnTrack', `${onTrack} / ${mrTargetsData.length}`);
}

function renderMRTargets(data) {
    const rows = data || mrTargetsData;
    const tbody = document.getElementById('mrTargetsBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No target records found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(t => {
        const pctNum = t.goal > 0 ? Math.min(100, (t.achieved / t.goal) * 100) : 0;
        const pctDisplay = t.goal > 0 ? ((t.achieved / t.goal) * 100).toFixed(1) : '0.0';
        const status = _getTargetStatus(parseFloat(pctDisplay));
        const badgeClass = {
            'On Target':   'badge-success',
            'In Progress': 'badge-warning',
            'Needs Focus': 'badge-danger'
        }[status] || 'badge-blue';
        const barStyle = status === 'Needs Focus' ? 'background: var(--warning);' : '';

        return `<tr>
            <td><strong>${t.repId}</strong></td>
            <td style="font-weight:600;">${t.rep}</td>
            <td>${t.territory}</td>
            <td>${t.period}</td>
            <td>Rs. ${Number(t.goal).toLocaleString('en-IN')}</td>
            <td><strong>Rs. ${Number(t.achieved).toLocaleString('en-IN')}</strong></td>
            <td>${t.visitsDone} / ${t.visitGoal}</td>
            <td>
                <div class="perf-progress-wrap">
                    <div class="perf-progress-track"><div class="perf-progress-fill" style="width:${pctNum}%;${barStyle}"></div></div>
                    <span style="font-size:0.75rem;font-weight:700;">${pctDisplay}%</span>
                </div>
            </td>
            <td><span class="badge ${badgeClass}">${status}</span></td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="Edit Target" onclick="openEditTargetModal('${t.repId}')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deleteMRTarget('${t.repId}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterMRTargets() {
    const search = (document.getElementById('tgtSearchInput')?.value || '').toLowerCase();
    const period = document.getElementById('tgtPeriodFilter')?.value || '';
    const status = document.getElementById('tgtStatusFilter')?.value || '';

    const filtered = mrTargetsData.filter(t => {
        const pct = t.goal > 0 ? (t.achieved / t.goal) * 100 : 0;
        const st  = _getTargetStatus(pct);
        const matchSearch = !search ||
            t.repId.toLowerCase().includes(search) ||
            t.rep.toLowerCase().includes(search) ||
            t.territory.toLowerCase().includes(search);
        const matchPeriod = !period || t.period === period;
        const matchStatus = !status || st === status;
        return matchSearch && matchPeriod && matchStatus;
    });
    renderMRTargets(filtered);
}

function initMRTargetsChart() {
    destroyChart('mrTargetsChart');
    const ctx = document.getElementById('mrTargetsChart');
    if (!ctx) return;

    charts.mrTargetsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: mrTargetsData.map(t => t.rep),
            datasets: [
                {
                    label: 'Target (Rs.)',
                    data: mrTargetsData.map(t => t.goal),
                    backgroundColor: 'rgba(99, 102, 241, 0.35)',
                    borderColor: '#6366f1',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    borderSkipped: false
                },
                {
                    label: 'Achieved (Rs.)',
                    data: mrTargetsData.map(t => t.achieved),
                    backgroundColor: 'rgba(16, 185, 129, 0.65)',
                    borderColor: '#10b981',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    borderSkipped: false
                }
            ]
        },
        options: {
            ...chartDefaults,
            plugins: {
                ...chartDefaults.plugins,
                legend: {
                    display: true,
                    labels: { color: '#94a3b8', font: { size: 11 } }
                }
            }
        }
    });
}

function openNewTargetModal() {
    _syncMRDropdowns();
    document.getElementById('editTargetRepId').value = '';
    document.getElementById('targetModalTitle').innerHTML = '<i class="fa-solid fa-bullseye"></i> Assign Rep Target';
    resetForm(['tgtFormGoal', 'tgtFormAchieved', 'tgtFormVisitGoal', 'tgtFormVisitsDone']);
    document.getElementById('tgtFormPeriod').value = 'Sep 2024';
    openModal('newTargetModal');
}

function openEditTargetModal(repId) {
    _syncMRDropdowns();
    const t = mrTargetsData.find(x => x.repId === repId);
    if (!t) return;
    document.getElementById('editTargetRepId').value = t.repId;
    document.getElementById('targetModalTitle').innerHTML = `<i class="fa-solid fa-pen"></i> Update Target — ${t.rep}`;
    document.getElementById('tgtFormRep').value = t.repId;
    document.getElementById('tgtFormPeriod').value = t.period;
    document.getElementById('tgtFormGoal').value = t.goal;
    document.getElementById('tgtFormAchieved').value = t.achieved;
    document.getElementById('tgtFormVisitGoal').value = t.visitGoal;
    document.getElementById('tgtFormVisitsDone').value = t.visitsDone;
    openModal('newTargetModal');
}

function saveMRTarget() {
    const editRepId  = document.getElementById('editTargetRepId').value;
    const repId      = document.getElementById('tgtFormRep').value;
    const period     = document.getElementById('tgtFormPeriod').value;
    const goal       = parseFloat(document.getElementById('tgtFormGoal').value) || 0;
    const achieved   = parseFloat(document.getElementById('tgtFormAchieved').value) || 0;
    const visitGoal  = parseInt(document.getElementById('tgtFormVisitGoal').value) || 50;
    const visitsDone = parseInt(document.getElementById('tgtFormVisitsDone').value) || 0;

    if (!repId || goal <= 0) {
        showToast('Please select a Sales Man and enter a valid Sales Target.', 'danger');
        return;
    }

    const repObj = medicalRepsData.find(r => r.id === repId);
    const repName = repObj ? repObj.name : repId;
    const territory = repObj ? repObj.territory : 'North Zone';

    const existing = mrTargetsData.find(t => t.repId === (editRepId || repId) && t.period === period);
    if (existing) {
        existing.repId = repId;
        existing.rep = repName;
        existing.territory = territory;
        existing.period = period;
        existing.goal = goal;
        existing.achieved = achieved;
        existing.visitGoal = visitGoal;
        existing.visitsDone = visitsDone;
    } else {
        mrTargetsData.push({ repId, rep: repName, territory, period, goal, achieved, visitGoal, visitsDone });
    }

    closeModal('newTargetModal');
    renderMRTargets();
    updateMRTargetsKPIs();
    initMRTargetsChart();
    showToast(`Target saved for ${repName}!`, 'success');
}

function deleteMRTarget(repId) {
    if (!confirm(`Delete target record for ${repId}?`)) return;
    mrTargetsData = mrTargetsData.filter(t => t.repId !== repId);
    renderMRTargets();
    updateMRTargetsKPIs();
    initMRTargetsChart();
    showToast(`Target record ${repId} removed.`, 'info');
}

// ---- EXCEL EXPORTS FOR MEDICAL REPS ----
function exportMedicalRepsExcel() {
    if (typeof XLSX === 'undefined') {
        const rows = [['Rep ID', 'Sales Man', 'Territory', 'Phone', 'Accounts', 'Monthly Sales', 'Status']];
        medicalRepsData.forEach(r => rows.push([r.id, r.name, r.territory, r.phone, r.accounts, r.monthlySales, r.status]));
        downloadCSV(rows, 'Medical_Reps_Sales_Men.csv');
        showToast('Sales Men CSV exported', 'success');
        return;
    }
    const data = [['Rep ID', 'Sales Man', 'Territory', 'Phone', 'Accounts', 'Monthly Sales (Rs.)', 'Status']];
    medicalRepsData.forEach(r => data.push([r.id, r.name, r.territory, r.phone, r.accounts, r.monthlySales, r.status]));
    _downloadExcel(data, 'Medical_Reps_Sales_Men');
}

function exportDailyVisitsExcel() {
    if (typeof XLSX === 'undefined') {
        const rows = [['Visit ID', 'Date', 'Sales Man', 'Doctor/Pharmacy', 'Territory', 'Purpose', 'Order Value', 'Status']];
        dailyVisitsData.forEach(v => rows.push([v.id, v.date, v.rep, v.client, v.territory, v.purpose, v.orderValue, v.status]));
        downloadCSV(rows, 'Medical_Reps_Daily_Visits.csv');
        showToast('Daily Visits CSV exported', 'success');
        return;
    }
    const data = [['Visit ID', 'Date', 'Sales Man', 'Doctor / Pharmacy', 'Territory', 'Purpose / Samples', 'Order Value (Rs.)', 'Status']];
    dailyVisitsData.forEach(v => data.push([v.id, v.date, v.rep, v.client, v.territory, v.purpose, v.orderValue, v.status]));
    _downloadExcel(data, 'Medical_Reps_Daily_Visits');
}

function exportTargetsExcel() {
    if (typeof XLSX === 'undefined') {
        const rows = [['Rep ID', 'Sales Man', 'Territory', 'Period', 'Sales Target', 'Achieved', 'Visits Done', 'Visit Goal']];
        mrTargetsData.forEach(t => rows.push([t.repId, t.rep, t.territory, t.period, t.goal, t.achieved, t.visitsDone, t.visitGoal]));
        downloadCSV(rows, 'Medical_Reps_Targets.csv');
        showToast('Targets CSV exported', 'success');
        return;
    }
    const data = [['Rep ID', 'Sales Man', 'Territory', 'Period', 'Sales Target (Rs.)', 'Achieved (Rs.)', 'Visits Done', 'Visit Goal']];
    mrTargetsData.forEach(t => data.push([t.repId, t.rep, t.territory, t.period, t.goal, t.achieved, t.visitsDone, t.visitGoal]));
    _downloadExcel(data, 'Medical_Reps_Targets');
}

// ============================================
// INVENTORY: STOCK, STOCK IN, STOCK OUT
// ============================================
let stockInData = [
    { ref: 'SIN-101', date: '2026-12-11', productId: 2, product: 'Paracetamol 650mg',   batch: 'B2024-091', source: 'Production',     qty: 150, price: 45,  remarks: 'Batch #B2024-091 QC Passed' },
    { ref: 'SIN-102', date: '2026-12-10', productId: 1, product: 'Amoxicillin 500mg',   batch: 'B2024-092', source: 'Purchase / GRN', qty: 100, price: 120, remarks: 'GRN-2026-042 MedSupply' },
    { ref: 'SIN-103', date: '2026-12-09', productId: 4, product: 'Atorvastatin 10mg',   batch: 'B2024-089', source: 'Production',     qty: 120, price: 95,  remarks: 'Line B output' },
    { ref: 'SIN-104', date: '2026-12-08', productId: 7, product: 'Amlodipine 5mg',      batch: 'B2024-086', source: 'Sales Return',   qty: 90,  price: 35,  remarks: 'Unopened cartons return' }
];

let stockOutData = [
    { ref: 'SOUT-201', date: '2026-12-11', productId: 1, product: 'Amoxicillin 500mg',   batch: 'B2024-092', reason: 'Sales Dispatch',     recipient: 'SO-2024-0128 / City Hospital', qty: 80, price: 120, remarks: 'Dispatched via Van-02' },
    { ref: 'SOUT-202', date: '2026-12-10', productId: 2, product: 'Paracetamol 650mg',   batch: 'B2024-091', reason: 'Sales Dispatch',     recipient: 'SO-2024-0127 / MediCare',      qty: 60, price: 45,  remarks: 'Regular order' },
    { ref: 'SOUT-203', date: '2026-12-09', productId: 10, product: 'Vitamin D3 60K',     batch: 'B2024-083', reason: 'Medical Rep Sample', recipient: 'Rahul Sharma (North Zone)',    qty: 20, price: 180, remarks: 'Doctor detailing samples' },
    { ref: 'SOUT-204', date: '2026-12-08', productId: 5, product: 'Omeprazole 20mg',     batch: 'B2024-088', reason: 'Damaged / Expired',  recipient: 'Quarantine Store',             qty: 45, price: 55,  remarks: 'Damaged outer blister' }
];

function _getInventoryStatus(p) {
    const stock = parseInt(p.stock, 10) || 0;
    const reorder = parseInt(p.reorder, 10) || 0;
    if (stock <= reorder * 0.25) return 'critical';
    if (stock < reorder) return 'low';
    return 'good';
}

// ---- STOCK MODULE ----
function initStockModule() {
    renderStockModule();
    updateStockModuleKPIs();
}

function updateStockModuleKPIs() {
    const skus = inventoryData.length;
    const units = inventoryData.reduce((s, p) => s + (parseInt(p.stock, 10) || 0), 0);
    const val = inventoryData.reduce((s, p) => s + ((parseInt(p.stock, 10) || 0) * (parseFloat(p.price) || 0)), 0);
    const lowCount = inventoryData.filter(p => (parseInt(p.stock, 10) || 0) < (parseInt(p.reorder, 10) || 0)).length;

    setEl('stockTotalSKUs', skus);
    setEl('stockTotalUnits', units.toLocaleString('en-IN'));
    setEl('stockTotalValue', 'Rs. ' + Math.round(val).toLocaleString('en-IN'));
    setEl('stockLowCount', lowCount);
}

function renderStockModule(data) {
    const rows = data || inventoryData;
    const tbody = document.getElementById('stockOverviewBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No stock items found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(p => {
        const stock = parseInt(p.stock, 10) || 0;
        const price = parseFloat(p.price) || 0;
        const val = stock * price;
        const st = _getInventoryStatus(p);
        const badgeHtml = st === 'critical'
            ? '<span class="badge badge-danger">Critical</span>'
            : st === 'low'
                ? '<span class="badge badge-warning">Low</span>'
                : '<span class="badge badge-success">Good</span>';

        return `<tr>
            <td><strong>${p.name}</strong></td>
            <td><span class="badge badge-blue">${p.category}</span></td>
            <td><code>${p.batch}</code></td>
            <td>${p.exp}</td>
            <td><strong>${stock} units</strong></td>
            <td>${p.reorder}</td>
            <td>Rs. ${price.toLocaleString('en-IN')}</td>
            <td><strong>Rs. ${Math.round(val).toLocaleString('en-IN')}</strong></td>
            <td>${badgeHtml}</td>
            <td style="white-space:nowrap;">
                <button class="btn-icon success" title="Stock In" onclick="openStockInModal(${p.id})"><i class="fa-solid fa-plus"></i></button>
                <button class="btn-icon danger" title="Stock Out" onclick="openStockOutModal(${p.id})"><i class="fa-solid fa-minus"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterStockModule() {
    const search = (document.getElementById('stockSearch')?.value || '').toLowerCase();
    const cat    = document.getElementById('stockCategoryFilter')?.value || '';
    const status = document.getElementById('stockStatusFilter')?.value || '';

    const filtered = inventoryData.filter(p => {
        const matchSearch = !search ||
            p.name.toLowerCase().includes(search) ||
            p.batch.toLowerCase().includes(search) ||
            p.category.toLowerCase().includes(search);
        const matchCat = !cat || p.category === cat;
        const matchStatus = !status || _getInventoryStatus(p) === status;
        return matchSearch && matchCat && matchStatus;
    });
    renderStockModule(filtered);
}

// ---- STOCK IN MODULE ----
function initStockInModule() {
    renderStockIn();
    updateStockInKPIs();
}

function updateStockInKPIs() {
    const entries = stockInData.length;
    const units = stockInData.reduce((s, r) => s + (parseInt(r.qty, 10) || 0), 0);
    const val = stockInData.reduce((s, r) => s + ((parseInt(r.qty, 10) || 0) * (parseFloat(r.price) || 0)), 0);
    const lastDate = stockInData.length ? stockInData[0].date : '—';

    setEl('siTotalEntries', entries);
    setEl('siTotalUnits', units.toLocaleString('en-IN'));
    setEl('siTotalValue', 'Rs. ' + Math.round(val).toLocaleString('en-IN'));
    setEl('siLastDate', lastDate);
}

function renderStockIn(data) {
    const rows = data || stockInData;
    const tbody = document.getElementById('stockInBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No stock-in records found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(r => {
        const total = (parseInt(r.qty, 10) || 0) * (parseFloat(r.price) || 0);
        return `<tr>
            <td><strong>${r.ref}</strong></td>
            <td>${r.date}</td>
            <td style="font-weight:600;">${r.product}</td>
            <td><code>${r.batch}</code></td>
            <td><span class="badge badge-blue">${r.source}</span></td>
            <td><span class="badge badge-success">+${r.qty}</span></td>
            <td>Rs. ${Number(r.price).toLocaleString('en-IN')}</td>
            <td><strong>Rs. ${Math.round(total).toLocaleString('en-IN')}</strong></td>
            <td>${r.remarks || '—'}</td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="View" onclick="showToast('${r.ref}: +${r.qty} ${r.product} (${r.source})','info')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deleteStockIn('${r.ref}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterStockIn() {
    const search = (document.getElementById('siSearch')?.value || '').toLowerCase();
    const source = document.getElementById('siSourceFilter')?.value || '';

    const filtered = stockInData.filter(r => {
        const matchSearch = !search ||
            r.ref.toLowerCase().includes(search) ||
            r.product.toLowerCase().includes(search) ||
            r.batch.toLowerCase().includes(search);
        const matchSource = !source || r.source === source;
        return matchSearch && matchSource;
    });
    renderStockIn(filtered);
}

function openStockInModal(productId) {
    const listEl = document.getElementById('siProductList');
    if (listEl) {
        listEl.innerHTML = inventoryData.map(p => `<option value="${p.name}">Stock: ${p.stock} | ${p.batch}</option>`).join('');
    }

    const inputEl = document.getElementById('siFormProduct');
    resetForm(['siFormProduct', 'siFormPrice', 'siFormQty', 'siFormBatch', 'siFormRemarks']);

    if (productId && inputEl) {
        const prod = inventoryData.find(p => p.id === productId);
        if (prod) inputEl.value = prod.name;
    }

    const dateEl = document.getElementById('siFormDate');
    if (dateEl) dateEl.value = new Date().toISOString().slice(0, 10);

    onStockInProductChange();
    openModal('stockInModal');
}

function onStockInProductChange() {
    const typed = (document.getElementById('siFormProduct')?.value || '').trim().toLowerCase();
    const prod = inventoryData.find(p => p.name.toLowerCase() === typed);
    const catEl   = document.getElementById('siFormCategory');
    const priceEl = document.getElementById('siFormPrice');
    const batchEl = document.getElementById('siFormBatch');

    if (prod) {
        if (catEl) {
            const opt = Array.from(catEl.options).find(o => o.value === prod.category);
            if (opt) catEl.value = prod.category;
        }
        if (priceEl) priceEl.value = prod.price || 0;
        if (batchEl) batchEl.value = prod.batch || '';
    }
}

function saveStockIn() {
    const productName = (document.getElementById('siFormProduct')?.value || '').trim();
    const date        = document.getElementById('siFormDate')?.value || new Date().toISOString().slice(0, 10);
    const category    = document.getElementById('siFormCategory')?.value || 'Other';
    const unitPrice   = parseFloat(document.getElementById('siFormPrice')?.value) || 0;
    const qty         = parseInt(document.getElementById('siFormQty')?.value, 10) || 0;
    const source      = document.getElementById('siFormSource')?.value || 'Production';
    const batchInput  = document.getElementById('siFormBatch')?.value.trim() || '';
    const remarks     = document.getElementById('siFormRemarks')?.value.trim() || '';

    if (!productName || qty <= 0) {
        showToast('Please enter Product Name and a valid Quantity.', 'danger');
        return;
    }

    let prod = inventoryData.find(p => p.name.toLowerCase() === productName.toLowerCase());
    if (prod) {
        prod.stock = (parseInt(prod.stock, 10) || 0) + qty;
        if (batchInput) prod.batch = batchInput;
        if (unitPrice > 0) prod.price = unitPrice;
    } else {
        const nextId = inventoryData.reduce((m, p) => Math.max(m, parseInt(p.id, 10) || 0), 0) + 1;
        const autoBatch = batchInput || ('B2026-' + String(nextId + 90).padStart(3, '0'));
        const expDate = new Date(new Date(date).setFullYear(new Date(date).getFullYear() + 2)).toISOString().slice(0, 10);
        prod = {
            id: nextId,
            name: productName,
            category,
            batch: autoBatch,
            mfg: date,
            exp: expDate,
            stock: qty,
            reorder: 50,
            price: unitPrice
        };
        inventoryData.unshift(prod);
    }

    const ref = 'SIN-' + (101 + stockInData.length);
    stockInData.unshift({
        ref,
        date,
        productId: prod.id,
        product: prod.name,
        batch: prod.batch,
        source,
        qty,
        price: prod.price || 0,
        remarks
    });

    closeModal('stockInModal');
    renderStockIn();
    updateStockInKPIs();
    renderStockModule();
    updateStockModuleKPIs();
    renderInventory();
    updateDashboardKPIs();
    showToast(`Stock In ${ref}: +${qty} ${prod.name} saved (Stock: ${prod.stock})`, 'success');
}

function deleteStockIn(ref) {
    if (!confirm(`Delete Stock In entry ${ref}?`)) return;
    stockInData = stockInData.filter(r => r.ref !== ref);
    renderStockIn();
    updateStockInKPIs();
    showToast(`Stock In ${ref} removed.`, 'info');
}

// ---- STOCK OUT MODULE ----
function initStockOutModule() {
    renderStockOut();
    updateStockOutKPIs();
}

function updateStockOutKPIs() {
    const entries = stockOutData.length;
    const units = stockOutData.reduce((s, r) => s + (parseInt(r.qty, 10) || 0), 0);
    const val = stockOutData.reduce((s, r) => s + ((parseInt(r.qty, 10) || 0) * (parseFloat(r.price) || 0)), 0);
    const lastDate = stockOutData.length ? stockOutData[0].date : '—';

    setEl('soTotalEntries', entries);
    setEl('soTotalUnits', units.toLocaleString('en-IN'));
    setEl('soTotalValue', 'Rs. ' + Math.round(val).toLocaleString('en-IN'));
    setEl('soLastDate', lastDate);
}

function renderStockOut(data) {
    const rows = data || stockOutData;
    const tbody = document.getElementById('stockOutBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No stock-out records found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(r => {
        const total = (parseInt(r.qty, 10) || 0) * (parseFloat(r.price) || 0);
        const reasonBadge = r.reason === 'Damaged / Expired' ? 'badge-danger' : 'badge-warning';
        return `<tr>
            <td><strong>${r.ref}</strong></td>
            <td>${r.date}</td>
            <td style="font-weight:600;">${r.product}</td>
            <td><code>${r.batch}</code></td>
            <td><span class="badge ${reasonBadge}">${r.reason}</span></td>
            <td>${r.recipient || '—'}</td>
            <td><span class="badge badge-danger">-${r.qty}</span></td>
            <td><strong>Rs. ${Math.round(total).toLocaleString('en-IN')}</strong></td>
            <td>${r.remarks || '—'}</td>
            <td style="white-space:nowrap;">
                <button class="btn-icon" title="View" onclick="showToast('${r.ref}: -${r.qty} ${r.product} (${r.reason})','info')"><i class="fa-solid fa-eye"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deleteStockOut('${r.ref}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterStockOut() {
    const search = (document.getElementById('soSearch')?.value || '').toLowerCase();
    const reason = document.getElementById('soReasonFilter')?.value || '';

    const filtered = stockOutData.filter(r => {
        const matchSearch = !search ||
            r.ref.toLowerCase().includes(search) ||
            r.product.toLowerCase().includes(search) ||
            (r.recipient || '').toLowerCase().includes(search);
        const matchReason = !reason || r.reason === reason;
        return matchSearch && matchReason;
    });
    renderStockOut(filtered);
}

function openStockOutModal(productId) {
    const sel = document.getElementById('soFormProduct');
    if (sel) {
        sel.innerHTML = inventoryData.map(p => `<option value="${p.id}">${p.name} (Avail: ${p.stock})</option>`).join('');
        if (productId) sel.value = String(productId);
    }
    const dateEl = document.getElementById('soFormDate');
    if (dateEl) dateEl.value = new Date().toISOString().slice(0, 10);
    resetForm(['soFormQty', 'soFormRecipient', 'soFormRemarks']);
    onStockOutProductChange();
    openModal('stockOutModal');
}

function onStockOutProductChange() {
    const id = parseInt(document.getElementById('soFormProduct')?.value, 10);
    const prod = inventoryData.find(p => p.id === id);
    if (prod) {
        setEl('soAvailableStock', `${prod.stock} units`);
        setEl('soProductBatch', prod.batch);
    }
}

function saveStockOut() {
    const prodId    = parseInt(document.getElementById('soFormProduct')?.value, 10);
    const date      = document.getElementById('soFormDate')?.value || new Date().toISOString().slice(0, 10);
    const qty       = parseInt(document.getElementById('soFormQty')?.value, 10) || 0;
    const reason    = document.getElementById('soFormReason')?.value || 'Sales Dispatch';
    const recipient = document.getElementById('soFormRecipient')?.value.trim() || '';
    const remarks   = document.getElementById('soFormRemarks')?.value.trim() || '';

    const prod = inventoryData.find(p => p.id === prodId);
    if (!prod || qty <= 0 || !recipient) {
        showToast('Please select a product, enter valid quantity, and recipient.', 'danger');
        return;
    }

    const avail = parseInt(prod.stock, 10) || 0;
    if (qty > avail) {
        showToast(`Insufficient stock! Only ${avail} units available for ${prod.name}.`, 'danger');
        return;
    }

    prod.stock = avail - qty;

    const ref = 'SOUT-' + (201 + stockOutData.length);
    stockOutData.unshift({
        ref,
        date,
        productId: prod.id,
        product: prod.name,
        batch: prod.batch,
        reason,
        recipient,
        qty,
        price: prod.price || 0,
        remarks
    });

    closeModal('stockOutModal');
    renderStockOut();
    updateStockOutKPIs();
    renderStockModule();
    updateStockModuleKPIs();
    renderInventory();
    updateDashboardKPIs();
    showToast(`Stock Out ${ref}: -${qty} ${prod.name} issued (Remaining: ${prod.stock})`, 'success');
}

function deleteStockOut(ref) {
    if (!confirm(`Delete Stock Out entry ${ref}?`)) return;
    stockOutData = stockOutData.filter(r => r.ref !== ref);
    renderStockOut();
    updateStockOutKPIs();
    showToast(`Stock Out ${ref} removed.`, 'info');
}

function exportStockInExcel() {
    const rows = [['Ref No', 'Date', 'Product', 'Batch', 'Source', 'Qty Added', 'Unit Price', 'Total Value', 'Remarks']];
    stockInData.forEach(r => rows.push([r.ref, r.date, r.product, r.batch, r.source, r.qty, r.price, r.qty * r.price, r.remarks]));
    if (typeof XLSX === 'undefined') {
        downloadCSV(rows, 'Inventory_Stock_In.csv');
        showToast('Stock In CSV exported', 'success');
        return;
    }
    _downloadExcel(rows, 'Inventory_Stock_In');
}

function exportStockOutExcel() {
    const rows = [['Ref No', 'Date', 'Product', 'Batch', 'Reason', 'Recipient', 'Qty Issued', 'Total Value', 'Remarks']];
    stockOutData.forEach(r => rows.push([r.ref, r.date, r.product, r.batch, r.reason, r.recipient, r.qty, r.qty * r.price, r.remarks]));
    if (typeof XLSX === 'undefined') {
        downloadCSV(rows, 'Inventory_Stock_Out.csv');
        showToast('Stock Out CSV exported', 'success');
        return;
    }
    _downloadExcel(rows, 'Inventory_Stock_Out');
}

// ============================================
// FINANCE: RECEIPTS & PAYMENTS
// ============================================
let receiptsData = [
    { no: 'RCP-1001', date: '2026-12-11', from: 'City Hospital',     ref: 'INV-2026-001', method: 'Bank Transfer', amount: 54000, status: 'Cleared', remarks: 'NEFT #88412' },
    { no: 'RCP-1002', date: '2026-12-10', from: 'Apollo Clinic',     ref: 'SO-2024-0126', method: 'Online',        amount: 42000, status: 'Cleared', remarks: 'Online transfer' },
    { no: 'RCP-1003', date: '2026-12-09', from: 'MediCare Pharmacy', ref: 'INV-2026-002', method: 'Cheque',        amount: 22000, status: 'Pending', remarks: 'Cheque #44219 clearing' },
    { no: 'RCP-1004', date: '2026-12-08', from: 'Care Wellness',     ref: 'SO-24-1003',   method: 'Cash',          amount: 22500, status: 'Cleared', remarks: 'Counter cash receipt' }
];

let paymentsData = [
    { no: 'PAY-2001', date: '2026-12-11', to: 'MedSupply Pakistan', ref: 'PO-2024-0456', method: 'Bank Transfer', amount: 125000, status: 'Paid',    remarks: 'Supplier settlement' },
    { no: 'PAY-2002', date: '2026-12-10', to: 'PharmRaw Ltd',       ref: 'PO-2024-0455', method: 'Cheque',        amount: 42000,  status: 'Pending', remarks: 'Awaiting sign-off' },
    { no: 'PAY-2003', date: '2026-12-09', to: 'ChemBase Corp',      ref: 'PO-2024-0454', method: 'Bank Transfer', amount: 55000,  status: 'Paid',    remarks: 'Raw material batch' },
    { no: 'PAY-2004', date: '2026-12-08', to: 'City Logistics',     ref: 'SHP-001',      method: 'Cash',          amount: 12000,  status: 'Paid',    remarks: 'Freight & delivery' }
];

// ---- RECEIPTS ----
function initReceiptsModule() {
    renderReceipts();
    updateReceiptsKPIs();
}

function updateReceiptsKPIs() {
    const count   = receiptsData.length;
    const total   = receiptsData.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
    const cleared = receiptsData.filter(r => r.status === 'Cleared').reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
    const pending = receiptsData.filter(r => r.status !== 'Cleared').length;

    setEl('recTotalCount', count);
    setEl('recTotalAmount', 'Rs. ' + Math.round(total).toLocaleString('en-IN'));
    setEl('recClearedAmount', 'Rs. ' + Math.round(cleared).toLocaleString('en-IN'));
    setEl('recPendingCount', pending);
}

function renderReceipts(data) {
    const rows = data || receiptsData;
    const tbody = document.getElementById('receiptsBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No receipt records found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(r => {
        const badge = r.status === 'Cleared' ? 'badge-success' : 'badge-warning';
        return `<tr>
            <td><strong>${r.no}</strong></td>
            <td>${r.date}</td>
            <td style="font-weight:600;">${r.from}</td>
            <td>${r.ref || '—'}</td>
            <td><span class="badge badge-blue">${r.method}</span></td>
            <td><strong style="color:#10b981;">Rs. ${Number(r.amount).toLocaleString('en-IN')}</strong></td>
            <td><span class="badge ${badge}">${r.status}</span></td>
            <td style="white-space:nowrap;">
                ${r.status !== 'Cleared' ? `<button class="btn-icon success" title="Mark Cleared" onclick="clearReceipt('${r.no}')"><i class="fa-solid fa-check"></i></button>` : ''}
                <button class="btn-icon" title="Print Receipt" onclick="printFinanceVoucher('Receipt', '${r.no}')"><i class="fa-solid fa-print"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deleteReceipt('${r.no}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterReceipts() {
    const search = (document.getElementById('recSearch')?.value || '').toLowerCase();
    const method = document.getElementById('recMethodFilter')?.value || '';
    const status = document.getElementById('recStatusFilter')?.value || '';

    const filtered = receiptsData.filter(r => {
        const matchSearch = !search ||
            r.no.toLowerCase().includes(search) ||
            r.from.toLowerCase().includes(search) ||
            (r.ref || '').toLowerCase().includes(search);
        const matchMethod = !method || r.method === method;
        const matchStatus = !status || r.status === status;
        return matchSearch && matchMethod && matchStatus;
    });
    renderReceipts(filtered);
}

function openNewReceiptModal() {
    resetForm(['recFormFrom', 'recFormRef', 'recFormAmount', 'recFormRemarks']);
    const nextNo = 'RCP-' + (1001 + receiptsData.length);
    const noEl = document.getElementById('recFormNo');
    if (noEl) noEl.value = nextNo;
    const dEl = document.getElementById('recFormDate');
    if (dEl) dEl.value = new Date().toISOString().slice(0, 10);
    openModal('newReceiptModal');
}

function saveReceipt() {
    const no      = document.getElementById('recFormNo')?.value.trim() || ('RCP-' + (1001 + receiptsData.length));
    const date    = document.getElementById('recFormDate')?.value || new Date().toISOString().slice(0, 10);
    const from    = document.getElementById('recFormFrom')?.value.trim() || '';
    const ref     = document.getElementById('recFormRef')?.value.trim() || '';
    const method  = document.getElementById('recFormMethod')?.value || 'Bank Transfer';
    const amount  = parseFloat(document.getElementById('recFormAmount')?.value) || 0;
    const status  = document.getElementById('recFormStatus')?.value || 'Cleared';
    const remarks = document.getElementById('recFormRemarks')?.value.trim() || '';

    if (!from || amount <= 0) {
        showToast('Please enter Customer/Payer and a valid Amount.', 'danger');
        return;
    }

    receiptsData.unshift({ no, date, from, ref, method, amount, status, remarks });
    transactionData.unshift({
        date,
        desc: `Receipt ${no} from ${from}${ref ? ' (' + ref + ')' : ''}`,
        type: 'Income',
        amount,
        status: status === 'Cleared' ? 'Completed' : 'Pending'
    });

    closeModal('newReceiptModal');
    renderReceipts();
    updateReceiptsKPIs();
    renderTransactions();
    showToast(`Receipt ${no} recorded (Rs. ${amount.toLocaleString('en-IN')})`, 'success');
}

function clearReceipt(no) {
    const r = receiptsData.find(x => x.no === no);
    if (!r) return;
    r.status = 'Cleared';
    renderReceipts();
    updateReceiptsKPIs();
    showToast(`Receipt ${no} marked as Cleared.`, 'success');
}

function deleteReceipt(no) {
    if (!confirm(`Delete Receipt ${no}?`)) return;
    receiptsData = receiptsData.filter(x => x.no !== no);
    renderReceipts();
    updateReceiptsKPIs();
    showToast(`Receipt ${no} deleted.`, 'info');
}

// ---- PAYMENTS ----
function initPaymentsModule() {
    renderPayments();
    updatePaymentsKPIs();
}

function updatePaymentsKPIs() {
    const count   = paymentsData.length;
    const total   = paymentsData.reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
    const settled = paymentsData.filter(p => p.status === 'Paid').reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);
    const pending = paymentsData.filter(p => p.status !== 'Paid').length;

    setEl('payTotalCount', count);
    setEl('payTotalAmount', 'Rs. ' + Math.round(total).toLocaleString('en-IN'));
    setEl('paySettledAmount', 'Rs. ' + Math.round(settled).toLocaleString('en-IN'));
    setEl('payPendingCount', pending);
}

function renderPayments(data) {
    const rows = data || paymentsData;
    const tbody = document.getElementById('paymentsBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No payment records found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(p => {
        const badge = p.status === 'Paid' ? 'badge-success' : 'badge-warning';
        return `<tr>
            <td><strong>${p.no}</strong></td>
            <td>${p.date}</td>
            <td style="font-weight:600;">${p.to}</td>
            <td>${p.ref || '—'}</td>
            <td><span class="badge badge-purple">${p.method}</span></td>
            <td><strong style="color:#f87171;">Rs. ${Number(p.amount).toLocaleString('en-IN')}</strong></td>
            <td><span class="badge ${badge}">${p.status}</span></td>
            <td style="white-space:nowrap;">
                ${p.status !== 'Paid' ? `<button class="btn-icon success" title="Mark Paid" onclick="markPaymentPaid('${p.no}')"><i class="fa-solid fa-check"></i></button>` : ''}
                <button class="btn-icon" title="Print Voucher" onclick="printFinanceVoucher('Payment', '${p.no}')"><i class="fa-solid fa-print"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="deletePayment('${p.no}')"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>`;
    }).join('');
}

function filterPayments() {
    const search = (document.getElementById('paySearch')?.value || '').toLowerCase();
    const method = document.getElementById('payMethodFilter')?.value || '';
    const status = document.getElementById('payStatusFilter')?.value || '';

    const filtered = paymentsData.filter(p => {
        const matchSearch = !search ||
            p.no.toLowerCase().includes(search) ||
            p.to.toLowerCase().includes(search) ||
            (p.ref || '').toLowerCase().includes(search);
        const matchMethod = !method || p.method === method;
        const matchStatus = !status || p.status === status;
        return matchSearch && matchMethod && matchStatus;
    });
    renderPayments(filtered);
}

function openNewPaymentModal() {
    resetForm(['payFormTo', 'payFormRef', 'payFormAmount', 'payFormRemarks']);
    const nextNo = 'PAY-' + (2001 + paymentsData.length);
    const noEl = document.getElementById('payFormNo');
    if (noEl) noEl.value = nextNo;
    const dEl = document.getElementById('payFormDate');
    if (dEl) dEl.value = new Date().toISOString().slice(0, 10);
    openModal('newPaymentModal');
}

function savePayment() {
    const no      = document.getElementById('payFormNo')?.value.trim() || ('PAY-' + (2001 + paymentsData.length));
    const date    = document.getElementById('payFormDate')?.value || new Date().toISOString().slice(0, 10);
    const to      = document.getElementById('payFormTo')?.value.trim() || '';
    const ref     = document.getElementById('payFormRef')?.value.trim() || '';
    const method  = document.getElementById('payFormMethod')?.value || 'Bank Transfer';
    const amount  = parseFloat(document.getElementById('payFormAmount')?.value) || 0;
    const status  = document.getElementById('payFormStatus')?.value || 'Paid';
    const remarks = document.getElementById('payFormRemarks')?.value.trim() || '';

    if (!to || amount <= 0) {
        showToast('Please enter Payee/Vendor and a valid Amount.', 'danger');
        return;
    }

    paymentsData.unshift({ no, date, to, ref, method, amount, status, remarks });
    transactionData.unshift({
        date,
        desc: `Payment ${no} to ${to}${ref ? ' (' + ref + ')' : ''}`,
        type: 'Expense',
        amount,
        status: status === 'Paid' ? 'Completed' : 'Pending'
    });

    closeModal('newPaymentModal');
    renderPayments();
    updatePaymentsKPIs();
    renderTransactions();
    showToast(`Payment ${no} recorded (Rs. ${amount.toLocaleString('en-IN')})`, 'success');
}

function markPaymentPaid(no) {
    const p = paymentsData.find(x => x.no === no);
    if (!p) return;
    p.status = 'Paid';
    renderPayments();
    updatePaymentsKPIs();
    showToast(`Payment ${no} marked as Paid.`, 'success');
}

function deletePayment(no) {
    if (!confirm(`Delete Payment ${no}?`)) return;
    paymentsData = paymentsData.filter(x => x.no !== no);
    renderPayments();
    updatePaymentsKPIs();
    showToast(`Payment ${no} deleted.`, 'info');
}

function printFinanceVoucher(kind, no) {
    const item = kind === 'Receipt'
        ? receiptsData.find(x => x.no === no)
        : paymentsData.find(x => x.no === no);
    if (!item) return;

    const partyLabel = kind === 'Receipt' ? 'Received From' : 'Paid To';
    const partyVal   = kind === 'Receipt' ? item.from : item.to;
    const accent     = kind === 'Receipt' ? '#10b981' : '#6366f1';

    const win = window.open('', '_blank', 'width=720,height=650');
    win.document.write(`<!DOCTYPE html><html><head><title>${kind} Voucher ${item.no}</title><style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #1e293b; }
        .voucher { max-width: 600px; margin: auto; border: 1px solid #cbd5e1; border-radius: 10px; padding: 28px; }
        .head { display: flex; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 14px; margin-bottom: 18px; }
        .row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; }
        .amt { background: #f8fafc; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0; }
    </style></head><body>
        <div class="voucher">
            <div class="head">
                <div><h2 style="margin:0;color:${accent};">${kind.toUpperCase()} VOUCHER</h2><small style="color:#64748b;">${item.no}</small></div>
                <div style="text-align:right;"><strong>PharmaCare ERP</strong><br><small style="color:#64748b;">${item.date}</small></div>
            </div>
            <div class="row"><span style="color:#64748b;">${partyLabel}:</span><strong>${partyVal}</strong></div>
            <div class="row"><span style="color:#64748b;">Reference:</span><strong>${item.ref || '—'}</strong></div>
            <div class="row"><span style="color:#64748b;">Payment Method:</span><strong>${item.method}</strong></div>
            <div class="row"><span style="color:#64748b;">Status:</span><strong>${item.status}</strong></div>
            <div class="row"><span style="color:#64748b;">Remarks:</span><span>${item.remarks || '—'}</span></div>
            <div class="amt">
                <div style="font-size:12px;color:#64748b;margin-bottom:4px;">AMOUNT</div>
                <div style="font-size:28px;font-weight:800;color:${accent};">Rs. ${Number(item.amount).toLocaleString('en-IN')}</div>
            </div>
        </div>
        <script>window.onload = function(){ window.print(); };</script>
    </body></html>`);
    win.document.close();
}

function exportReceiptsExcel() {
    const rows = [['Receipt No', 'Date', 'Received From', 'Invoice Ref', 'Method', 'Amount (Rs.)', 'Status', 'Remarks']];
    receiptsData.forEach(r => rows.push([r.no, r.date, r.from, r.ref, r.method, r.amount, r.status, r.remarks]));
    if (typeof XLSX === 'undefined') {
        downloadCSV(rows, 'Finance_Receipts.csv');
        showToast('Receipts CSV exported', 'success');
        return;
    }
    _downloadExcel(rows, 'Finance_Receipts');
}

function exportPaymentsExcel() {
    const rows = [['Payment No', 'Date', 'Paid To', 'PO / Bill Ref', 'Method', 'Amount (Rs.)', 'Status', 'Remarks']];
    paymentsData.forEach(p => rows.push([p.no, p.date, p.to, p.ref, p.method, p.amount, p.status, p.remarks]));
    if (typeof XLSX === 'undefined') {
        downloadCSV(rows, 'Finance_Payments.csv');
        showToast('Payments CSV exported', 'success');
        return;
    }
    _downloadExcel(rows, 'Finance_Payments');
}

// ============================================
// ANALYTICS: REPORTS & TRACKING
// (SALES REPORT, CLIENT LEDGER, STOCK REPORT)
// ============================================

// ---- SALES REPORT ----
function initSalesReportModule() {
    renderSalesReport();
    updateSalesReportKPIs();
    initSalesReportChart();
}

function updateSalesReportKPIs() {
    const orders = salesData.length;
    const rev = salesData.reduce((s, o) => s + (parseFloat(o.amount) || 0), 0);
    const avg = orders > 0 ? Math.round(rev / orders) : 0;
    const fulfilled = salesData.filter(o => o.status === 'Completed' || o.status === 'Dispatched').length;

    setEl('srTotalOrders', orders);
    setEl('srGrossRevenue', 'Rs. ' + Math.round(rev).toLocaleString('en-IN'));
    setEl('srAvgOrder', 'Rs. ' + avg.toLocaleString('en-IN'));
    setEl('srFulfilledCount', `${fulfilled} / ${orders}`);
}

function renderSalesReport(data) {
    const rows = data || salesData;
    const tbody = document.getElementById('salesReportBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No matching sales orders found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(s => {
        const badge = s.status === 'Completed' ? 'badge-success' : s.status === 'Dispatched' ? 'badge-blue' : 'badge-warning';
        const track = s.status === 'Completed'
            ? '<span style="color:#10b981;font-weight:600;"><i class="fa-solid fa-circle-check"></i> Delivered</span>'
            : s.status === 'Dispatched'
                ? '<span style="color:#3b82f6;font-weight:600;"><i class="fa-solid fa-truck-fast"></i> In Transit</span>'
                : '<span style="color:#f59e0b;font-weight:600;"><i class="fa-solid fa-clock"></i> Processing</span>';

        return `<tr>
            <td><strong>${s.id}</strong></td>
            <td>${s.date}</td>
            <td style="font-weight:600;">${s.customer}</td>
            <td>${s.rep}</td>
            <td>${s.items}</td>
            <td><strong>Rs. ${Number(s.amount).toLocaleString('en-IN')}</strong></td>
            <td><span class="badge ${badge}">${s.status}</span></td>
            <td>${track}</td>
        </tr>`;
    }).join('');
}

function filterSalesReport() {
    const search = (document.getElementById('srSearch')?.value || '').toLowerCase();
    const rep    = document.getElementById('srRepFilter')?.value || '';
    const status = document.getElementById('srStatusFilter')?.value || '';

    const filtered = salesData.filter(s => {
        const matchSearch = !search ||
            s.id.toLowerCase().includes(search) ||
            s.customer.toLowerCase().includes(search) ||
            s.rep.toLowerCase().includes(search);
        const matchRep = !rep || s.rep === rep;
        const matchStatus = !status || s.status === status;
        return matchSearch && matchRep && matchStatus;
    });
    renderSalesReport(filtered);
}

function initSalesReportChart() {
    destroyChart('salesReportChart');
    const ctx = document.getElementById('salesReportChart');
    if (!ctx) return;

    const repTotals = {};
    salesData.forEach(s => {
        repTotals[s.rep] = (repTotals[s.rep] || 0) + (parseFloat(s.amount) || 0);
    });
    const labels = Object.keys(repTotals);
    const values = labels.map(k => repTotals[k]);

    charts.salesReportChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Sales Revenue (Rs.)',
                data: values,
                backgroundColor: 'rgba(99, 102, 241, 0.55)',
                borderColor: '#6366f1',
                borderWidth: 2,
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            ...chartDefaults,
            plugins: {
                ...chartDefaults.plugins,
                legend: { display: true, labels: { color: '#94a3b8', font: { size: 11 } } }
            }
        }
    });
}

function exportSalesReportExcel() {
    const rows = [['Order ID', 'Date', 'Customer', 'Sales Rep', 'Items', 'Amount (Rs.)', 'Status']];
    salesData.forEach(s => rows.push([s.id, s.date, s.customer, s.rep, s.items, s.amount, s.status]));
    if (typeof XLSX === 'undefined') {
        downloadCSV(rows, 'Analytics_Sales_Report.csv');
        showToast('Sales Report CSV exported', 'success');
        return;
    }
    _downloadExcel(rows, 'Analytics_Sales_Report');
}

// ---- CLIENT LEDGER ----
function _buildClientLedgerEntries() {
    const entries = [];
    invoiceData.forEach(inv => {
        entries.push({
            date: inv.date,
            client: inv.customer,
            ref: inv.id,
            particulars: `Sales Invoice (${inv.status})`,
            type: 'Debit',
            debit: parseFloat(inv.total) || 0,
            credit: 0
        });
    });
    receiptsData.forEach(rcp => {
        entries.push({
            date: rcp.date,
            client: rcp.from,
            ref: rcp.no,
            particulars: `Receipt via ${rcp.method}${rcp.ref ? ' [' + rcp.ref + ']' : ''}`,
            type: 'Credit',
            debit: 0,
            credit: parseFloat(rcp.amount) || 0
        });
    });
    entries.sort((a, b) => String(a.date).localeCompare(String(b.date)));

    const clientBalance = {};
    return entries.map(e => {
        const prev = clientBalance[e.client] || 0;
        const next = prev + e.debit - e.credit;
        clientBalance[e.client] = next;
        return { ...e, balance: next };
    });
}

function initClientLedgerModule() {
    const all = _buildClientLedgerEntries();
    const sel = document.getElementById('clClientFilter');
    if (sel) {
        const cur = sel.value;
        const clients = Array.from(new Set(all.map(e => e.client))).sort();
        sel.innerHTML = '<option value="">All Clients</option>' + clients.map(c => `<option value="${c}">${c}</option>`).join('');
        if (cur && clients.includes(cur)) sel.value = cur;
    }
    renderClientLedger(all);
    updateClientLedgerKPIs(all);
}

function updateClientLedgerKPIs(entries) {
    const rows = entries || _buildClientLedgerEntries();
    const billed = rows.reduce((s, e) => s + e.debit, 0);
    const rec    = rows.reduce((s, e) => s + e.credit, 0);
    const net    = billed - rec;
    const clients = new Set(rows.map(e => e.client)).size;

    setEl('clTotalBilled', 'Rs. ' + Math.round(billed).toLocaleString('en-IN'));
    setEl('clTotalReceived', 'Rs. ' + Math.round(rec).toLocaleString('en-IN'));
    setEl('clNetBalance', (net < 0 ? '- Rs. ' : 'Rs. ') + Math.abs(Math.round(net)).toLocaleString('en-IN'));
    setEl('clClientCount', clients);
}

function renderClientLedger(data) {
    const rows = data || _buildClientLedgerEntries();
    const tbody = document.getElementById('clientLedgerBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No ledger entries found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(e => {
        const typeBadge = e.type === 'Debit' ? 'badge-warning' : 'badge-success';
        const balColor  = e.balance > 0 ? '#f59e0b' : '#10b981';
        const balStr    = (e.balance < 0 ? '- Rs. ' : 'Rs. ') + Math.abs(Math.round(e.balance)).toLocaleString('en-IN');

        return `<tr>
            <td>${e.date}</td>
            <td style="font-weight:600;">${e.client}</td>
            <td><strong>${e.ref}</strong></td>
            <td>${e.particulars}</td>
            <td><span class="badge ${typeBadge}">${e.type}</span></td>
            <td>${e.debit > 0 ? 'Rs. ' + e.debit.toLocaleString('en-IN') : '—'}</td>
            <td style="color:#10b981;">${e.credit > 0 ? 'Rs. ' + e.credit.toLocaleString('en-IN') : '—'}</td>
            <td><strong style="color:${balColor};">${balStr}</strong></td>
        </tr>`;
    }).join('');
}

function filterClientLedger() {
    const search = (document.getElementById('clSearch')?.value || '').toLowerCase();
    const client = document.getElementById('clClientFilter')?.value || '';
    const type   = document.getElementById('clTypeFilter')?.value || '';

    const filtered = _buildClientLedgerEntries().filter(e => {
        const matchSearch = !search ||
            e.client.toLowerCase().includes(search) ||
            e.ref.toLowerCase().includes(search) ||
            e.particulars.toLowerCase().includes(search);
        const matchClient = !client || e.client === client;
        const matchType   = !type || e.type === type;
        return matchSearch && matchClient && matchType;
    });
    renderClientLedger(filtered);
    updateClientLedgerKPIs(filtered);
}

function printClientLedger() {
    const client = document.getElementById('clClientFilter')?.value || 'All Clients';
    const rowsHtml = document.getElementById('clientLedgerBody')?.innerHTML || '';
    const win = window.open('', '_blank', 'width=900,height=700');
    win.document.write(`<!DOCTYPE html><html><head><title>Client Ledger - ${client}</title><style>
        body { font-family: Arial, sans-serif; padding: 30px; color: #0f172a; }
        h2 { margin: 0 0 6px; } p { margin: 0 0 18px; color: #475569; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th, td { border-bottom: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
        th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; }
    </style></head><body>
        <h2>PharmaCare ERP &mdash; Client Ledger</h2>
        <p>Client Scope: <strong>${client}</strong> &bull; Generated: ${new Date().toLocaleDateString()}</p>
        <table><thead><tr><th>Date</th><th>Client</th><th>Ref No.</th><th>Particulars</th><th>Type</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead>
        <tbody>${rowsHtml}</tbody></table>
        <script>window.onload = function(){ window.print(); };</script>
    </body></html>`);
    win.document.close();
}

function exportClientLedgerExcel() {
    const entries = _buildClientLedgerEntries();
    const rows = [['Date', 'Client', 'Ref No', 'Particulars', 'Type', 'Debit (Rs.)', 'Credit (Rs.)', 'Running Balance (Rs.)']];
    entries.forEach(e => rows.push([e.date, e.client, e.ref, e.particulars, e.type, e.debit, e.credit, e.balance]));
    if (typeof XLSX === 'undefined') {
        downloadCSV(rows, 'Analytics_Client_Ledger.csv');
        showToast('Client Ledger CSV exported', 'success');
        return;
    }
    _downloadExcel(rows, 'Analytics_Client_Ledger');
}

// ---- STOCK REPORT ----
function _getStockMovementTotals(productName) {
    const totalIn  = stockInData.filter(r => r.product === productName).reduce((s, r) => s + (parseInt(r.qty, 10) || 0), 0);
    const totalOut = stockOutData.filter(r => r.product === productName).reduce((s, r) => s + (parseInt(r.qty, 10) || 0), 0);
    return { totalIn, totalOut };
}

function initStockReportModule() {
    renderStockReport();
    updateStockReportKPIs();
    initStockReportChart();
}

function updateStockReportKPIs() {
    const skus  = inventoryData.length;
    const units = inventoryData.reduce((s, p) => s + (parseInt(p.stock, 10) || 0), 0);
    const val   = inventoryData.reduce((s, p) => s + ((parseInt(p.stock, 10) || 0) * (parseFloat(p.price) || 0)), 0);
    const low   = inventoryData.filter(p => (parseInt(p.stock, 10) || 0) < (parseInt(p.reorder, 10) || 0)).length;

    setEl('stkRepSKUs', skus);
    setEl('stkRepUnits', units.toLocaleString('en-IN'));
    setEl('stkRepValue', 'Rs. ' + Math.round(val).toLocaleString('en-IN'));
    setEl('stkRepAlertCount', low);
}

function renderStockReport(data) {
    const rows = data || inventoryData;
    const tbody = document.getElementById('stockReportBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;color:var(--text-muted);padding:1.25rem;">No stock items found.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map(p => {
        const stock = parseInt(p.stock, 10) || 0;
        const price = parseFloat(p.price) || 0;
        const val   = stock * price;
        const mov   = _getStockMovementTotals(p.name);
        const st    = _getInventoryStatus(p);
        const badge = st === 'critical'
            ? '<span class="badge badge-danger">Critical</span>'
            : st === 'low'
                ? '<span class="badge badge-warning">Low</span>'
                : '<span class="badge badge-success">Good</span>';

        return `<tr>
            <td><strong>${p.name}</strong></td>
            <td><span class="badge badge-blue">${p.category}</span></td>
            <td><code>${p.batch}</code></td>
            <td>${p.exp}</td>
            <td style="color:#10b981;font-weight:600;">+${mov.totalIn}</td>
            <td style="color:#f87171;font-weight:600;">-${mov.totalOut}</td>
            <td><strong>${stock}</strong></td>
            <td>${p.reorder}</td>
            <td>Rs. ${price.toLocaleString('en-IN')}</td>
            <td><strong>Rs. ${Math.round(val).toLocaleString('en-IN')}</strong></td>
            <td>${badge}</td>
        </tr>`;
    }).join('');
}

function filterStockReport() {
    const search = (document.getElementById('stkRepSearch')?.value || '').toLowerCase();
    const cat    = document.getElementById('stkRepCatFilter')?.value || '';
    const status = document.getElementById('stkRepStatusFilter')?.value || '';

    const filtered = inventoryData.filter(p => {
        const matchSearch = !search ||
            p.name.toLowerCase().includes(search) ||
            p.batch.toLowerCase().includes(search) ||
            p.category.toLowerCase().includes(search);
        const matchCat = !cat || p.category === cat;
        const matchStatus = !status || _getInventoryStatus(p) === status;
        return matchSearch && matchCat && matchStatus;
    });
    renderStockReport(filtered);
}

function initStockReportChart() {
    destroyChart('stockReportChart');
    const ctx = document.getElementById('stockReportChart');
    if (!ctx) return;

    const catVals = {};
    inventoryData.forEach(p => {
        const val = (parseInt(p.stock, 10) || 0) * (parseFloat(p.price) || 0);
        catVals[p.category] = (catVals[p.category] || 0) + val;
    });
    const labels = Object.keys(catVals);
    const values = labels.map(k => Math.round(catVals[k]));

    charts.stockReportChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Stock Valuation (Rs.)',
                data: values,
                backgroundColor: 'rgba(16, 185, 129, 0.55)',
                borderColor: '#10b981',
                borderWidth: 2,
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            ...chartDefaults,
            plugins: {
                ...chartDefaults.plugins,
                legend: { display: true, labels: { color: '#94a3b8', font: { size: 11 } } }
            }
        }
    });
}

function exportStockReportExcel() {
    const rows = [['Product', 'Category', 'Batch No', 'Exp Date', 'Stock In', 'Stock Out', 'Current Stock', 'Reorder Level', 'Unit Price (Rs.)', 'Valuation (Rs.)', 'Status']];
    inventoryData.forEach(p => {
        const mov = _getStockMovementTotals(p.name);
        const st  = _getInventoryStatus(p);
        rows.push([p.name, p.category, p.batch, p.exp, mov.totalIn, mov.totalOut, p.stock, p.reorder, p.price, p.stock * p.price, st.toUpperCase()]);
    });
    if (typeof XLSX === 'undefined') {
        downloadCSV(rows, 'Analytics_Stock_Report.csv');
        showToast('Stock Report CSV exported', 'success');
        return;
    }
    _downloadExcel(rows, 'Analytics_Stock_Report');
}

// ============================================
// MANAGEMENT: LIVE GPS TRACKING
// ============================================
let gpsRepsData = [
    { id: 'REP-01', name: 'Ahmad Raza',    initials: 'AR', color: '#3b82f6', location: 'Clifton, Karachi',       lastSeen: '2 min ago',  online: true,  x: 38, y: 74, lat: 24.8138, lng: 67.0299, speed: 24, visits: 4, dist: 16, currentStop: 'South City Hospital' },
    { id: 'REP-02', name: 'Sara Khan',     initials: 'SK', color: '#10b981', location: 'Gulshan-e-Iqbal',        lastSeen: '5 min ago',  online: true,  x: 54, y: 42, lat: 24.9204, lng: 67.0920, speed: 18, visits: 3, dist: 14, currentStop: 'Patel Hospital' },
    { id: 'REP-03', name: 'Rahul Sharma',  initials: 'RS', color: '#6366f1', location: 'PECHS Block 6',          lastSeen: '1 min ago',  online: true,  x: 45, y: 55, lat: 24.8655, lng: 67.0581, speed: 31, visits: 4, dist: 18, currentStop: 'Apollo Clinic' },
    { id: 'REP-04', name: 'Priya Patel',   initials: 'PP', color: '#8b5cf6', location: 'DHA Phase 6',            lastSeen: '3 min ago',  online: true,  x: 68, y: 78, lat: 24.7937, lng: 67.0644, speed: 22, visits: 3, dist: 12, currentStop: 'MedPlus Pharmacy' },
    { id: 'REP-05', name: 'Amit Kumar',    initials: 'AK', color: '#14b8a6', location: 'Saddar Medical Market',  lastSeen: '4 min ago',  online: true,  x: 28, y: 58, lat: 24.8532, lng: 67.0167, speed: 12, visits: 3, dist: 11, currentStop: 'City Pharmacy' },
    { id: 'REP-06', name: 'Neha Singh',    initials: 'NS', color: '#ec4899', location: 'North Nazimabad',        lastSeen: '6 min ago',  online: true,  x: 22, y: 22, lat: 24.9372, lng: 67.0422, speed: 26, visits: 2, dist: 13, currentStop: 'Ziauddin Hospital' },
    { id: 'REP-07', name: 'Bilal Tariq',   initials: 'BT', color: '#0ea5e9', location: 'Shahrah-e-Faisal',       lastSeen: '2 min ago',  online: true,  x: 61, y: 53, lat: 24.8615, lng: 67.0785, speed: 38, visits: 2, dist: 15, currentStop: 'Liaquat National' },
    { id: 'REP-08', name: 'Ayesha Malik',  initials: 'AM', color: '#f97316', location: 'Bahadurabad',            lastSeen: '3 min ago',  online: true,  x: 48, y: 46, lat: 24.8819, lng: 67.0680, speed: 15, visits: 2, dist: 9,  currentStop: 'Care Wellness' },
    { id: 'REP-09', name: 'Usman Ali',     initials: 'UA', color: '#22c55e', location: 'Korangi Industrial',     lastSeen: '7 min ago',  online: true,  x: 78, y: 66, lat: 24.8321, lng: 67.1310, speed: 29, visits: 1, dist: 11, currentStop: 'Indus Hospital' },
    { id: 'REP-10', name: 'Hina Siddiqui', initials: 'HS', color: '#a855f7', location: 'Tariq Road',             lastSeen: '4 min ago',  online: true,  x: 42, y: 62, lat: 24.8719, lng: 67.0598, speed: 14, visits: 1, dist: 7,  currentStop: 'Medicare Center' },
    { id: 'REP-11', name: 'Kamran Sheikh', initials: 'KS', color: '#06b6d4', location: 'Johar Chowrangi',        lastSeen: '5 min ago',  online: true,  x: 72, y: 31, lat: 24.9180, lng: 67.1292, speed: 27, visits: 1, dist: 6,  currentStop: 'Darul Sehat' },
    { id: 'REP-12', name: 'Zainab Noor',   initials: 'ZN', color: '#eab308', location: 'Malir Cantt',            lastSeen: '8 min ago',  online: true,  x: 84, y: 24, lat: 24.9410, lng: 67.1950, speed: 20, visits: 1, dist: 5,  currentStop: 'Cantt Clinic' },
    { id: 'REP-13', name: 'Suresh Gupta',  initials: 'SG', color: '#64748b', location: 'Nazimabad No. 4',        lastSeen: '42 min ago', online: false, x: 18, y: 34, lat: 24.9102, lng: 67.0310, speed: 0,  visits: 1, dist: 3,  currentStop: 'Shift Paused' },
    { id: 'REP-14', name: 'Faisal Mahmood',initials: 'FM', color: '#64748b', location: 'Federal B Area',         lastSeen: '1 hr ago',   online: false, x: 35, y: 26, lat: 24.9310, lng: 67.0670, speed: 0,  visits: 0, dist: 2,  currentStop: 'Offline' },
    { id: 'REP-15', name: 'Sana Javed',    initials: 'SJ', color: '#64748b', location: 'Garden East',            lastSeen: '55 min ago', online: false, x: 32, y: 49, lat: 24.8750, lng: 67.0280, speed: 0,  visits: 0, dist: 0,  currentStop: 'Offline' }
];

let selectedGPSRepId = null;
let gpsMapZoom = 1;
let gpsLiveEnabled = true;
let gpsLiveInterval = null;

function initLiveGPSModule() {
    const sel = document.getElementById('gpsRepSelect');
    if (sel) {
        const cur = sel.value || 'all';
        sel.innerHTML = '<option value="all">All Representatives</option>' +
            gpsRepsData.map(r => `<option value="${r.id}">${r.name} (${r.online ? 'Online' : 'Offline'})</option>`).join('');
        sel.value = cur;
    }
    const dateEl = document.getElementById('gpsDateFilter');
    if (dateEl && !dateEl.value) {
        dateEl.value = new Date().toISOString().slice(0, 10);
    }

    renderLiveGPSAll();
    _startGPSSimulation();
}

function _startGPSSimulation() {
    if (gpsLiveInterval) clearInterval(gpsLiveInterval);
    gpsLiveInterval = setInterval(() => {
        if (!gpsLiveEnabled) return;
        const page = document.getElementById('module-live-gps');
        if (!page || !page.classList.contains('active')) return;

        gpsRepsData.forEach(r => {
            if (!r.online) return;
            const dx = (Math.random() - 0.5) * 2.4;
            const dy = (Math.random() - 0.5) * 2.4;
            r.x = Math.max(10, Math.min(90, +(r.x + dx).toFixed(2)));
            r.y = Math.max(12, Math.min(88, +(r.y + dy).toFixed(2)));
            r.lat = +(r.lat + dy * 0.0004).toFixed(4);
            r.lng = +(r.lng + dx * 0.0004).toFixed(4);
            r.speed = Math.max(10, Math.min(48, Math.round(r.speed + (Math.random() - 0.5) * 6)));
        });

        renderLiveGPSAll();
    }, 3000);
}

function _getFilteredGPSReps() {
    const selVal = document.getElementById('gpsRepSelect')?.value || 'all';
    if (selVal === 'all') return gpsRepsData;
    return gpsRepsData.filter(r => r.id === selVal);
}

function renderLiveGPSAll() {
    const onlineCount  = gpsRepsData.filter(r => r.online).length;
    const offlineCount = gpsRepsData.length - onlineCount;
    const visitsToday  = gpsRepsData.reduce((s, r) => s + r.visits, 0);
    const totalDist    = Math.round(gpsRepsData.reduce((s, r) => s + r.dist, 0));

    setEl('gpsOnlineCount', onlineCount);
    setEl('gpsOfflineCount', offlineCount);
    setEl('gpsVisitsToday', visitsToday);
    setEl('gpsTotalDistance', `${totalDist} km`);
    setEl('gpsOnlinePillText', `${onlineCount} Reps Online`);

    const visibleReps = _getFilteredGPSReps();
    renderLiveGPSMap(visibleReps);
    renderGPSRepStatusList(visibleReps);
    _updateGPSTelemetry(visibleReps);
}

function renderLiveGPSMap(reps) {
    const markersLayer = document.getElementById('gpsMarkersLayer');
    const routeLayer   = document.getElementById('gpsRouteLayer');
    if (!markersLayer) return;

    markersLayer.innerHTML = reps.map(r => {
        const isSelected = selectedGPSRepId === r.id;
        return `<div class="gps-pin ${isSelected ? 'selected' : ''}" style="left:${r.x}%; top:${r.y}%;" onclick="selectGPSRep('${r.id}')">
            <div class="gps-pin-label">${r.name}</div>
            <div class="gps-pin-marker ${r.online ? 'online' : 'offline'}"></div>
            ${r.online ? '<div class="gps-pin-pulse"></div>' : ''}
        </div>`;
    }).join('');

    if (routeLayer) {
        const activeTarget = selectedGPSRepId ? reps.find(r => r.id === selectedGPSRepId) : reps[0];
        if (activeTarget) {
            const x2 = activeTarget.x * 8;
            const y2 = activeTarget.y * 4.4;
            const x1 = Math.max(40, x2 - 90);
            const y1 = Math.max(30, y2 - 60);
            const xm = (x1 + x2) / 2 + 25;
            const ym = (y1 + y2) / 2 - 25;
            routeLayer.innerHTML = `
                <path d="M ${x1} ${y1} Q ${xm} ${ym} ${x2} ${y2}" stroke="#6366f1" stroke-width="3" stroke-dasharray="7 5" fill="none" opacity="0.85"/>
                <circle cx="${x1}" cy="${y1}" r="4.5" fill="#10b981"/>
            `;
        } else {
            routeLayer.innerHTML = '';
        }
    }
}

function renderGPSRepStatusList(reps) {
    const listEl = document.getElementById('gpsRepStatusList');
    if (!listEl) return;

    listEl.innerHTML = reps.map(r => {
        const activeCls = selectedGPSRepId === r.id ? 'active' : '';
        return `<div class="gps-rep-row ${activeCls}" onclick="selectGPSRep('${r.id}')">
            <div class="gps-rep-left">
                <div class="gps-rep-avatar" style="background:${r.color};">${r.initials}</div>
                <div style="min-width:0;">
                    <div class="gps-rep-name">${r.name}</div>
                    <div class="gps-rep-loc">${r.location}</div>
                    <div class="gps-rep-seen"><i class="fa-regular fa-clock"></i> Last seen ${r.lastSeen}</div>
                </div>
            </div>
            <span class="gps-dot ${r.online ? 'online' : 'offline'}" title="${r.online ? 'Online' : 'Offline'}"></span>
        </div>`;
    }).join('');
}

function _updateGPSTelemetry(reps) {
    const target = selectedGPSRepId ? gpsRepsData.find(r => r.id === selectedGPSRepId) : null;
    if (target) {
        setEl('gpsTelName', `${target.name} (${target.online ? 'Online' : 'Offline'})`);
        setEl('gpsTelCoords', `${target.lat}° N, ${target.lng}° E`);
        setEl('gpsTelSpeed', `${target.speed} km/h • ${target.dist} km today`);
        setEl('gpsTelVisit', `Stop: ${target.currentStop}`);
    } else {
        const onlineCount = reps.filter(r => r.online).length;
        setEl('gpsTelName', `Tracking ${onlineCount} Active Representatives`);
        setEl('gpsTelCoords', '24.8607° N, 67.0011° E');
        setEl('gpsTelSpeed', gpsLiveEnabled ? 'Live GPS Stream Active' : 'Stream Paused');
        setEl('gpsTelVisit', 'Click any pin or rep to inspect route');
    }
}

function selectGPSRep(id) {
    selectedGPSRepId = selectedGPSRepId === id ? null : id;
    renderLiveGPSAll();
}

function filterLiveGPS() {
    const selVal = document.getElementById('gpsRepSelect')?.value || 'all';
    selectedGPSRepId = selVal === 'all' ? null : selVal;
    renderLiveGPSAll();
}

function toggleLiveGPS() {
    gpsLiveEnabled = !gpsLiveEnabled;
    const btn = document.getElementById('gpsLiveToggleBtn');
    if (btn) {
        btn.innerHTML = `<i class="fa-solid fa-satellite-dish"></i> Live Feed: ${gpsLiveEnabled ? 'ON' : 'OFF'}`;
    }
    _updateGPSTelemetry(_getFilteredGPSReps());
    showToast(`Live GPS tracking ${gpsLiveEnabled ? 'resumed' : 'paused'}.`, 'info');
}

function zoomGPSMap(delta) {
    gpsMapZoom = Math.max(0.85, Math.min(1.75, +(gpsMapZoom + delta).toFixed(2)));
    const inner = document.getElementById('gpsMapInner');
    if (inner) inner.style.transform = `scale(${gpsMapZoom})`;
}

function resetGPSMapZoom() {
    gpsMapZoom = 1;
    selectedGPSRepId = null;
    const inner = document.getElementById('gpsMapInner');
    if (inner) inner.style.transform = 'scale(1)';
    renderLiveGPSAll();
}

function locateBrowserGPS() {
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by this browser.', 'warning');
        return;
    }
    navigator.geolocation.getCurrentPosition(
        pos => {
            const lat = pos.coords.latitude.toFixed(4);
            const lng = pos.coords.longitude.toFixed(4);
            setEl('gpsTelName', 'Your Device GPS');
            setEl('gpsTelCoords', `${lat}° N, ${lng}° E`);
            showToast(`Device GPS located: ${lat}, ${lng}`, 'success');
        },
        () => {
            showToast('Location permission denied or unavailable; showing fleet GPS.', 'info');
        }
    );
}

function refreshLiveGPS() {
    gpsRepsData.forEach(r => {
        if (r.online) r.dist = +(r.dist + 0.3).toFixed(1);
    });
    renderLiveGPSAll();
    showToast('Live GPS positions refreshed', 'info');
}


// ============================================
// HR KPI BOXES — click to open list + Add
// ============================================
function hrEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function hrJs(s){ return String(s==null?'':s).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;'); }

function hrNextEmpId() {
    let max = 0;
    document.querySelectorAll('#employeeBody tr td:first-child').forEach(td => {
        const m = td.textContent.trim().match(/^EMP(\d+)$/i);
        if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return 'EMP' + String(max + 1).padStart(3, '0');
}
function refreshEmpAutoId() {
    const el = document.getElementById('empAutoId');
    if (el) el.value = hrNextEmpId();
}
function hrEmployees() {
    return [...document.querySelectorAll('#employeeBody tr')].map(tr => {
        const t = tr.children;
        return { id: t[0].textContent.trim(), name: t[1].textContent.trim(), dept: t[2].textContent.trim(),
                 pos: t[3].textContent.trim(), salary: t[5].textContent.trim(), status: t[6].textContent.trim() };
    });
}
function hrFillEmpSelect(selId) {
    const sel = document.getElementById(selId);
    if (!sel) return;
    sel.innerHTML = '<option value="">Select Employee</option>' + hrEmployees().map(e =>
        `<option value="${hrEsc(e.id)}">${hrEsc(e.id)} — ${hrEsc(e.name)}</option>`).join('');
}
function hrBadge(status) {
    const map = { Present:'badge-success', Absent:'badge-danger', 'Half Day':'badge-orange', WFH:'badge-blue', 'On Leave':'badge-warning',
                  Active:'badge-success', Probation:'badge-warning', Inactive:'badge-danger',
                  Pending:'badge-warning', Approved:'badge-success', Rejected:'badge-danger', Paid:'badge-success', 'On Hold':'badge-danger' };
    return `<span class="badge ${map[status] || 'badge-success'}">${hrEsc(status)}</span>`;
}
function hrCat(status) { return status === 'On Leave' ? 'leave' : (status === 'Absent' ? 'none' : 'present'); }
function hrBump(cat, delta) {
    const id = cat === 'leave' ? 'hrOnLeave' : cat === 'present' ? 'hrPresent' : null;
    const el = id && document.getElementById(id);
    if (el) el.textContent = Math.max(0, (parseInt(el.textContent, 10) || 0) + delta);
}

// New employee automatically appears in Attendance + Leave dropdown
function hrSyncNewEmployee(id, name, dept) {
    const ab = document.getElementById('attendanceBody');
    if (ab) ab.insertAdjacentHTML('afterbegin', hrAttendRow(id, name, dept, '', '', 'Present'));
    hrBump('present', 1);
}

function hrAttendRow(id, name, dept, inT, outT, status) {
    const opts = ['Present','Absent','Half Day','WFH','On Leave'].map(o => `<option value="${o}"${o===status?' selected':''}>${o}</option>`).join('');
    const tstyle = 'padding:0.25rem 0.5rem;width:110px;';
    return `<tr><td>${hrEsc(id)}</td><td>${hrEsc(name)}</td><td>${hrEsc(dept)}</td>` +
        `<td><input type="time" class="form-control" style="${tstyle}" value="${hrEsc(inT)}"></td>` +
        `<td><input type="time" class="form-control" style="${tstyle}" value="${hrEsc(outT)}"></td>` +
        `<td>${hrBadge(status)}</td>` +
        `<td><select class="form-control" style="padding:0.2rem 0.4rem;width:110px;" onchange="updateAttendStatus(this)">${opts}</select></td></tr>`;
}

(function injectHRKpiModals() {
    if (document.getElementById('hrKpiModal')) return;
    document.body.insertAdjacentHTML('beforeend', `
    <!-- HR KPI detail modal -->
    <div class="modal-overlay" id="hrKpiModal">
        <div class="modal" style="max-width:860px;">
            <div class="modal-header" id="hrKpiHeader">
                <h3 id="hrKpiTitle"></h3>
                <button class="modal-close" onclick="closeModal('hrKpiModal')"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body" id="hrKpiBody" style="max-height:60vh;overflow:auto;"></div>
            <div class="modal-footer" id="hrKpiFooter"></div>
        </div>
    </div>

    <!-- Add Attendance modal -->
    <div class="modal-overlay" id="addAttendanceModal">
        <div class="modal" style="max-width:520px;">
            <div class="modal-header" style="background:linear-gradient(135deg,rgba(16,185,129,0.15),rgba(5,150,105,0.08));">
                <h3><i class="fa-solid fa-calendar-check" style="color:#10b981;"></i> Add Attendance</h3>
                <button class="modal-close" onclick="closeModal('addAttendanceModal')"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <div class="form-row">
                    <div class="form-group"><label>Employee *</label><select id="aaEmp" class="form-control"></select></div>
                    <div class="form-group"><label>Status *</label>
                        <select id="aaStatus" class="form-control"><option>Present</option><option>Absent</option><option>Half Day</option><option>WFH</option><option>On Leave</option></select></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Check-In</label><input type="time" id="aaIn" class="form-control" value="09:00"></div>
                    <div class="form-group"><label>Check-Out</label><input type="time" id="aaOut" class="form-control" value="18:00"></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-outline" onclick="closeModal('addAttendanceModal')">Cancel</button>
                <button class="btn btn-primary" onclick="saveAttendanceEntry()"><i class="fa-solid fa-floppy-disk"></i> Save Attendance</button>
            </div>
        </div>
    </div>

    <!-- Add Payroll modal -->
    <div class="modal-overlay" id="addPayrollModal">
        <div class="modal" style="max-width:560px;">
            <div class="modal-header" style="background:linear-gradient(135deg,rgba(99,102,241,0.15),rgba(67,56,202,0.08));">
                <h3><i class="fa-solid fa-money-bill-wave" style="color:#6366f1;"></i> Add Payroll Entry</h3>
                <button class="modal-close" onclick="closeModal('addPayrollModal')"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <div class="form-row">
                    <div class="form-group"><label>Employee *</label><select id="apEmp" class="form-control" onchange="hrPayrollPrefill()"></select></div>
                    <div class="form-group"><label>Status</label>
                        <select id="apStatus" class="form-control"><option>Pending</option><option>Paid</option><option>On Hold</option></select></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Basic Salary (Rs.) *</label><input type="number" id="apBasic" class="form-control" min="0" oninput="hrPayrollNet()"></div>
                    <div class="form-group"><label>HRA (Rs.)</label><input type="number" id="apHra" class="form-control" min="0" value="0" oninput="hrPayrollNet()"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Allowances (Rs.)</label><input type="number" id="apAllow" class="form-control" min="0" value="0" oninput="hrPayrollNet()"></div>
                    <div class="form-group"><label>Deductions (Rs.)</label><input type="number" id="apDed" class="form-control" min="0" value="0" oninput="hrPayrollNet()"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Net Pay (Auto)</label><input type="text" id="apNet" class="form-control" readonly style="opacity:.8;cursor:not-allowed;"></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-outline" onclick="closeModal('addPayrollModal')">Cancel</button>
                <button class="btn btn-primary" onclick="savePayrollEntry()"><i class="fa-solid fa-floppy-disk"></i> Save Entry</button>
            </div>
        </div>
    </div>`);
})();

function hrOpenKpi(type) {
    const title = document.getElementById('hrKpiTitle');
    const body = document.getElementById('hrKpiBody');
    const foot = document.getElementById('hrKpiFooter');
    const head = document.getElementById('hrKpiHeader');
    if (!title || !body || !foot) return;
    const close = `<button class="btn btn-outline" onclick="closeModal('hrKpiModal')">Close</button>`;
    let html = '', btns = '';

    if (type === 'employees') {
        head.style.background = 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(67,56,202,0.08))';
        title.innerHTML = '<i class="fa-solid fa-users" style="color:#6366f1;"></i> Total Employees';
        const rows = hrEmployees().map(e => `<tr><td>${hrEsc(e.id)}</td><td><strong>${hrEsc(e.name)}</strong></td><td>${hrEsc(e.dept)}</td><td>${hrEsc(e.pos)}</td><td>${hrEsc(e.salary)}</td><td>${hrBadge(e.status)}</td></tr>`).join('');
        html = `<table class="data-table"><thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Position</th><th>Salary</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`;
        btns = `<button class="btn btn-primary" onclick="closeModal('hrKpiModal');openModal('addEmployeeModal')"><i class="fa-solid fa-user-plus"></i> Add Employee</button>`;
    }
    else if (type === 'present') {
        head.style.background = 'linear-gradient(135deg,rgba(16,185,129,0.15),rgba(5,150,105,0.08))';
        title.innerHTML = '<i class="fa-solid fa-user-check" style="color:#10b981;"></i> Present Today';
        const rows = [...document.querySelectorAll('#attendanceBody tr')].map(tr => {
            const t = tr.children, st = t[5].textContent.trim();
            if (hrCat(st) !== 'present') return '';
            const inp = tr.querySelectorAll('input[type=time]');
            return `<tr><td>${hrEsc(t[0].textContent)}</td><td><strong>${hrEsc(t[1].textContent)}</strong></td><td>${hrEsc(t[2].textContent)}</td><td>${hrEsc(inp[0]?.value||'—')}</td><td>${hrEsc(inp[1]?.value||'—')}</td><td>${hrBadge(st)}</td></tr>`;
        }).join('');
        html = `<table class="data-table"><thead><tr><th>Employee ID</th><th>Name</th><th>Department</th><th>Check-In</th><th>Check-Out</th><th>Status</th></tr></thead><tbody>${rows || '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);">No attendance marked</td></tr>'}</tbody></table>`;
        btns = `<button class="btn btn-outline" onclick="closeModal('hrKpiModal');switchHRTab('attendance')"><i class="fa-solid fa-table"></i> Open Attendance Sheet</button>` +
               `<button class="btn btn-primary" onclick="hrOpenAddAttendance()"><i class="fa-solid fa-plus"></i> Add Attendance</button>`;
    }
    else if (type === 'leave') {
        head.style.background = 'linear-gradient(135deg,rgba(245,158,11,0.15),rgba(217,119,6,0.08))';
        title.innerHTML = '<i class="fa-solid fa-user-clock" style="color:#f59e0b;"></i> On Leave';
        const rows = [...document.querySelectorAll('#leaveBody tr')].map(tr => {
            const t = tr.children;
            return `<tr><td><strong>${hrEsc(t[0].textContent)}</strong></td><td>${hrEsc(t[1].textContent)}</td><td>${hrEsc(t[3].textContent)}</td><td>${hrEsc(t[4].textContent)}</td><td>${hrEsc(t[5].textContent)}</td><td>${hrEsc(t[6].textContent)}</td><td>${hrEsc(t[7].textContent.trim())}</td></tr>`;
        }).join('');
        html = `<table class="data-table"><thead><tr><th>Leave ID</th><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`;
        btns = `<button class="btn btn-outline" onclick="closeModal('hrKpiModal');switchHRTab('leave')"><i class="fa-solid fa-table"></i> Open Leave Management</button>` +
               `<button class="btn btn-primary" onclick="closeModal('hrKpiModal');openModal('applyLeaveModal')"><i class="fa-solid fa-plus"></i> Apply Leave</button>`;
    }
    else if (type === 'payroll') {
        head.style.background = 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(67,56,202,0.08))';
        title.innerHTML = '<i class="fa-solid fa-money-bill-wave" style="color:#6366f1;"></i> Monthly Payroll';
        const rows = [...document.querySelectorAll('#payrollBody tr')].map(tr => {
            const t = tr.children;
            return `<tr><td><strong>${hrEsc(t[0].firstChild?.textContent||'')}</strong><br><small style="color:var(--text-muted)">${hrEsc(t[0].querySelector('small')?.textContent||'')}</small></td><td>${hrEsc(t[1].textContent)}</td><td>${hrEsc(t[2].textContent)}</td><td>${hrEsc(t[5].textContent)}</td><td><strong class="text-success">${hrEsc(t[6].textContent)}</strong></td><td>${hrBadge(t[7].textContent.trim())}</td></tr>`;
        }).join('');
        html = `<table class="data-table"><thead><tr><th>Employee</th><th>Department</th><th>Basic</th><th>Deductions</th><th>Net Pay</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`;
        btns = `<button class="btn btn-outline" onclick="closeModal('hrKpiModal');switchHRTab('payroll')"><i class="fa-solid fa-table"></i> Open Salary Register</button>` +
               `<button class="btn btn-outline" onclick="runPayroll();hrOpenKpi('payroll')"><i class="fa-solid fa-play"></i> Run Payroll</button>` +
               `<button class="btn btn-primary" onclick="hrOpenAddPayroll()"><i class="fa-solid fa-plus"></i> Add Payroll Entry</button>`;
    }
    body.innerHTML = html;
    foot.innerHTML = `<div class="hr-kpi-actions" style="margin-left:auto;">${close}${btns}</div>`;
    openModal('hrKpiModal');
}

// ---------- Add Attendance ----------
function hrOpenAddAttendance() {
    closeModal('hrKpiModal');
    hrFillEmpSelect('aaEmp');
    document.getElementById('aaStatus').value = 'Present';
    document.getElementById('aaIn').value = '09:00';
    document.getElementById('aaOut').value = '18:00';
    openModal('addAttendanceModal');
}
function saveAttendanceEntry() {
    const id = document.getElementById('aaEmp').value;
    const status = document.getElementById('aaStatus').value;
    let inT = document.getElementById('aaIn').value, outT = document.getElementById('aaOut').value;
    if (!id) { showToast('Please select employee!', 'error'); return; }
    if (status === 'Absent' || status === 'On Leave') { inT = ''; outT = ''; }
    const emp = hrEmployees().find(e => e.id === id);
    const tbody = document.getElementById('attendanceBody');
    if (!emp || !tbody) return;
    const existing = [...tbody.querySelectorAll('tr')].find(tr => tr.children[0].textContent.trim() === id);
    const rowHtml = hrAttendRow(emp.id, emp.name, emp.dept, inT, outT, status);
    if (existing) {
        hrBump(hrCat(existing.children[5].textContent.trim()), -1);
        existing.outerHTML = rowHtml;
    } else {
        tbody.insertAdjacentHTML('afterbegin', rowHtml);
    }
    hrBump(hrCat(status), 1);
    closeModal('addAttendanceModal');
    showToast(`Attendance added for ${emp.name} (${status})`, 'success');
    hrOpenKpi('present');
}

// ---------- Add Payroll ----------
function hrOpenAddPayroll() {
    closeModal('hrKpiModal');
    hrFillEmpSelect('apEmp');
    ['apBasic'].forEach(i => document.getElementById(i).value = '');
    ['apHra','apAllow','apDed'].forEach(i => document.getElementById(i).value = 0);
    document.getElementById('apStatus').value = 'Pending';
    document.getElementById('apNet').value = '';
    openModal('addPayrollModal');
}
function hrPayrollPrefill() {
    const e = hrEmployees().find(x => x.id === document.getElementById('apEmp').value);
    if (!e) return;
    const basic = parseInt(e.salary.replace(/[^\d]/g, ''), 10) || 0;
    document.getElementById('apBasic').value = basic;
    document.getElementById('apHra').value = Math.round(basic * 0.4);
    hrPayrollNet();
}
function hrPayrollNet() {
    const v = i => parseFloat(document.getElementById(i).value) || 0;
    const net = v('apBasic') + v('apHra') + v('apAllow') - v('apDed');
    document.getElementById('apNet').value = 'Rs. ' + net.toLocaleString('en-IN');
    return net;
}
function savePayrollEntry() {
    const id = document.getElementById('apEmp').value;
    const emp = hrEmployees().find(e => e.id === id);
    const v = i => parseFloat(document.getElementById(i).value) || 0;
    if (!emp) { showToast('Please select employee!', 'error'); return; }
    if (v('apBasic') <= 0) { showToast('Basic salary is required!', 'error'); return; }
    const fmt = n => 'Rs. ' + Math.round(n).toLocaleString('en-IN');
    const net = hrPayrollNet();
    const status = document.getElementById('apStatus').value;
    const tbody = document.getElementById('payrollBody');
    const existing = [...tbody.querySelectorAll('tr')].find(tr => tr.querySelector('small')?.textContent.trim() === id);
    let oldNet = 0;
    if (existing) oldNet = parseInt(existing.children[6].textContent.replace(/[^\d]/g, ''), 10) || 0;
    const netFmt = Math.round(net).toLocaleString('en-IN');
    const rowHtml = `<tr><td><strong>${hrEsc(emp.name)}</strong><br><small style="color:var(--text-muted)">${hrEsc(emp.id)}</small></td><td>${hrEsc(emp.dept)}</td><td>${fmt(v('apBasic'))}</td><td>${fmt(v('apHra'))}</td><td>${fmt(v('apAllow'))}</td><td>${fmt(v('apDed'))}</td><td><strong class="text-success">${fmt(net)}</strong></td><td>${hrBadge(status)}</td><td><button class="btn-icon" onclick="openPayslip('${hrJs(emp.name)}', '${hrJs(emp.id)}', '${hrJs(emp.dept)}', '${netFmt}')"><i class="fa-solid fa-file-pdf"></i></button></td></tr>`;
    if (existing) existing.outerHTML = rowHtml; else tbody.insertAdjacentHTML('afterbegin', rowHtml);

    // Update Monthly Payroll KPI box
    const kpi = document.getElementById('hrPayrollKpi');
    if (kpi) {
        const cur = (parseFloat((kpi.textContent.match(/\d+(?:\.\d+)?/) || [0])[0]) || 0) * 100000;
        kpi.textContent = 'Rs. ' + (Math.max(0, cur + net - oldNet) / 100000).toFixed(1) + 'L';
    }
    closeModal('addPayrollModal');
    showToast(`Payroll entry saved for ${emp.name}`, 'success');
    hrOpenKpi('payroll');
}

function hrFillLeaveEmployees() {
    const sel = document.getElementById('lvEmployee');
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">Select Employee</option>' + hrEmployees().map(e => `<option>${hrEsc(e.name)}</option>`).join('');
    sel.value = cur;
}
(function injectLeaveModalIfMissing() {
    if (document.getElementById('applyLeaveModal')) return;
    document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="applyLeaveModal">
        <div class="modal" style="max-width:520px;">
            <div class="modal-header" style="background:linear-gradient(135deg,rgba(245,158,11,0.15),rgba(217,119,6,0.08));">
                <h3><i class="fa-solid fa-umbrella-beach" style="color:#f59e0b;"></i> Apply Leave</h3>
                <button class="modal-close" onclick="closeModal('applyLeaveModal')"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <div class="form-row">
                    <div class="form-group"><label>Employee *</label><select id="lvEmployee" class="form-control"><option value="">Select Employee</option></select></div>
                    <div class="form-group"><label>Leave Type *</label>
                        <select id="lvType" class="form-control"><option value="">Select Type</option><option>Casual</option><option>Medical</option><option>Earned</option><option>Sick</option><option>Maternity</option><option>Paternity</option></select></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>From Date *</label><input type="date" id="lvFrom" class="form-control"></div>
                    <div class="form-group"><label>To Date *</label><input type="date" id="lvTo" class="form-control"></div>
                </div>
                <div class="form-row">
                    <div class="form-group" style="flex:1;"><label>Reason</label><input type="text" id="lvReason" placeholder="Brief reason for leave..." class="form-control"></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-outline" onclick="closeModal('applyLeaveModal')">Cancel</button>
                <button class="btn btn-primary" onclick="applyLeave()" style="background:#f59e0b;border-color:#f59e0b;"><i class="fa-solid fa-paper-plane"></i> Submit Leave</button>
            </div>
        </div>
    </div>`);
})();


// ============================================
// DISPATCH MODULE
// ============================================
(function injectDispatchModal() {
    if (document.getElementById('addDispatchModal')) return;
    document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="addDispatchModal">
        <div class="modal" style="max-width:600px;">
            <div class="modal-header" style="background:linear-gradient(135deg,rgba(59,130,246,0.15),rgba(37,99,235,0.08));">
                <h3><i class="fa-solid fa-truck-ramp-box" style="color:#3b82f6;"></i> New Dispatch</h3>
                <button class="modal-close" onclick="closeModal('addDispatchModal')"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body">
                <div class="form-row">
                    <div class="form-group"><label>Dispatch No (Auto)</label><input type="text" id="dspNo" class="form-control" readonly style="opacity:.8;cursor:not-allowed;"></div>
                    <div class="form-group"><label>Order Ref</label><input type="text" id="dspOrder" class="form-control" placeholder="SO-2026-0001"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Customer *</label><input type="text" id="dspCustomer" class="form-control" placeholder="Customer name"></div>
                    <div class="form-group"><label>Destination *</label><input type="text" id="dspDest" class="form-control" placeholder="City"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Vehicle No</label><input type="text" id="dspVehicle" class="form-control" placeholder="KHI-0000"></div>
                    <div class="form-group"><label>Driver</label><input type="text" id="dspDriver" class="form-control" placeholder="Driver name"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Dispatch Date *</label><input type="date" id="dspDate" class="form-control"></div>
                    <div class="form-group"><label>Status</label><select id="dspStatus" class="form-control"><option>Pending</option><option>In Transit</option><option>Delivered</option></select></div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-outline" onclick="closeModal('addDispatchModal')">Cancel</button>
                <button class="btn btn-primary" onclick="saveDispatch()"><i class="fa-solid fa-floppy-disk"></i> Save Dispatch</button>
            </div>
        </div>
    </div>`);
})();

function dspNextNo() {
    let max = 0;
    document.querySelectorAll('#dispatchBody tr td:first-child').forEach(td => {
        const m = td.textContent.trim().match(/DSP-(\d+)/); if (m) max = Math.max(max, +m[1]);
    });
    return 'DSP-' + String(max + 1).padStart(3, '0');
}
(function hookDispatchOpen() {
    const o = openModal;
    openModal = function (id) {
        o(id);
        if (id === 'addDispatchModal') {
            document.getElementById('dspNo').value = dspNextNo();
            const d = document.getElementById('dspDate'); if (d && !d.value) d.value = new Date().toISOString().split('T')[0];
        }
    };
})();
function dspBadge(s) { return `<span class="badge ${ {'In Transit':'badge-blue', Delivered:'badge-success', Pending:'badge-orange'}[s] || 'badge-blue'}">${s}</span>`; }
function dspActions() {
    return `<button class="btn btn-sm success" title="Mark Delivered" onclick="dspMarkDelivered(this)"><i class="fa-solid fa-check"></i></button> ` +
           `<button class="btn-icon danger" title="Delete" onclick="this.closest('tr').remove();dspUpdateKpis();showToast('Dispatch removed','error')"><i class="fa-solid fa-trash"></i></button>`;
}
function dspUpdateKpis() {
    const rows = [...document.querySelectorAll('#dispatchBody tr')];
    const cnt = s => rows.filter(r => r.children[7].textContent.trim() === s).length;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('dspTotal', rows.length); set('dspTransit', cnt('In Transit')); set('dspDelivered', cnt('Delivered')); set('dspPending', cnt('Pending'));
    // actions for rows that have none yet
    rows.forEach(r => { const last = r.children[8]; if (last && !last.innerHTML.trim()) last.innerHTML = dspActions();
        if (last && r.children[7].textContent.trim() === 'Delivered') { const b = last.querySelector('.success'); if (b) b.remove(); } });
}
function dspMarkDelivered(btn) {
    const tr = btn.closest('tr'); tr.children[7].innerHTML = dspBadge('Delivered'); btn.remove();
    dspUpdateKpis(); showToast(`${tr.children[0].textContent.trim()} marked as Delivered`, 'success');
}
function saveDispatch() {
    const v = id => document.getElementById(id).value.trim();
    if (!v('dspCustomer')) { showToast('Customer is required!', 'error'); return; }
    if (!v('dspDest'))     { showToast('Destination is required!', 'error'); return; }
    if (!v('dspDate'))     { showToast('Dispatch date is required!', 'error'); return; }
    const no = dspNextNo(), esc = hrEsc;
    document.getElementById('dispatchBody').insertAdjacentHTML('afterbegin',
        `<tr><td><strong>${no}</strong></td><td>${esc(v('dspOrder')||'—')}</td><td>${esc(v('dspCustomer'))}</td><td>${esc(v('dspDest'))}</td><td>${esc(v('dspVehicle')||'—')}</td><td>${esc(v('dspDriver')||'—')}</td><td>${esc(v('dspDate'))}</td><td>${dspBadge(document.getElementById('dspStatus').value)}</td><td></td></tr>`);
    ['dspOrder','dspCustomer','dspDest','dspVehicle','dspDriver'].forEach(i => document.getElementById(i).value = '');
    document.getElementById('dspStatus').selectedIndex = 0;
    closeModal('addDispatchModal'); dspUpdateKpis(); showToast(`Dispatch ${no} created`, 'success');
}
function filterDispatch() {
    const q = (document.getElementById('dspSearch').value || '').toLowerCase();
    document.querySelectorAll('#dispatchBody tr').forEach(r => r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none');
}
dspUpdateKpis();

// ============================================
// ROW DETAIL VIEWER (replaces "coming soon" View buttons)
// ============================================
(function injectRowDetailModal() {
    if (document.getElementById('rowDetailModal')) return;
    document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay" id="rowDetailModal">
        <div class="modal" style="max-width:560px;">
            <div class="modal-header"><h3 id="rowDetailTitle"></h3><button class="modal-close" onclick="closeModal('rowDetailModal')"><i class="fa-solid fa-xmark"></i></button></div>
            <div class="modal-body" id="rowDetailBody" style="max-height:60vh;overflow:auto;"></div>
            <div class="modal-footer"><button class="btn btn-outline" onclick="closeModal('rowDetailModal')">Close</button></div>
        </div>
    </div>`);
})();
function viewRowDetail(btn, title) {
    const tr = btn && btn.closest('tr'); if (!tr) return;
    const table = tr.closest('table');
    const heads = [...table.querySelectorAll('thead th')].map(t => t.textContent.trim());
    const rows = [...tr.children].map((td, i) => {
        const label = heads[i] || ('Field ' + (i + 1));
        if (/action/i.test(label) || (!label && td.querySelector('button'))) return '';
        const txt = td.textContent.replace(/\s+/g, ' ').trim();
        return `<div style="display:flex;justify-content:space-between;gap:1rem;padding:.55rem 0;border-bottom:1px solid var(--border);"><span style="color:var(--text-muted);">${hrEsc(label)}</span><strong style="text-align:right;">${hrEsc(txt || '—')}</strong></div>`;
    }).join('');
    document.getElementById('rowDetailTitle').innerHTML = '<i class="fa-solid fa-eye" style="color:#6366f1;"></i> ' + hrEsc(title || 'Details');
    document.getElementById('rowDetailBody').innerHTML = rows;
    openModal('rowDetailModal');
}

// ============================================
// ALL MODULES — clickable KPI boxes (list + Add)
// ============================================
(function enableModuleKpiClicks() {
    if (!document.getElementById('kpiDetailModal')) {
        document.body.insertAdjacentHTML('beforeend', `
        <div class="modal-overlay" id="kpiDetailModal">
            <div class="modal" style="max-width:900px;">
                <div class="modal-header"><h3 id="kpiDetailTitle"></h3><button class="modal-close" onclick="closeModal('kpiDetailModal')"><i class="fa-solid fa-xmark"></i></button></div>
                <div class="modal-body" id="kpiDetailBody" style="max-height:60vh;overflow:auto;"></div>
                <div class="modal-footer" id="kpiDetailFooter"></div>
            </div>
        </div>`);
    }
    document.querySelectorAll('.module-page .small-kpi .kpi-mini').forEach(box => {
        if (box.hasAttribute('onclick')) return;
        const page = box.closest('.module-page');
        if (!page || !page.querySelector('table')) return;
        box.classList.add('kpi-click');
        box.title = 'Click to view details';
        box.addEventListener('click', () => openModuleKpi(box, page));
    });
})();
function openModuleKpi(box, page) {
    const label = box.querySelector('.km-label')?.textContent.trim() || 'Details';
    const value = box.querySelector('.km-val')?.textContent.trim() || '';
    const icon = box.querySelector('i')?.className || 'fa-solid fa-list';
    const pageTitle = page.querySelector('.page-title')?.textContent.trim() || '';
    const table = page.querySelector('table.data-table') || page.querySelector('table');
    const clone = table.cloneNode(true);
    clone.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    clone.querySelectorAll('button').forEach(b => b.remove());
    clone.querySelectorAll('tr').forEach(r => r.style.display = '');
    // drop the now-empty Actions column
    const heads = [...clone.querySelectorAll('thead th')];
    const ai = heads.findIndex(t => /^actions?$/i.test(t.textContent.trim()));
    if (ai > -1) clone.querySelectorAll('tr').forEach(r => r.children[ai] && r.children[ai].remove());
    document.getElementById('kpiDetailTitle').innerHTML = `<i class="${hrEsc(icon)}" style="color:#6366f1;"></i> ${hrEsc(pageTitle)} — ${hrEsc(label)}: ${hrEsc(value)}`;
    document.getElementById('kpiDetailBody').innerHTML = '';
    document.getElementById('kpiDetailBody').appendChild(clone);
    const foot = document.getElementById('kpiDetailFooter');
    foot.innerHTML = '<div class="hr-kpi-actions" style="margin-left:auto;"></div>';
    const wrap = foot.firstChild;
    const close = document.createElement('button'); close.className = 'btn btn-outline'; close.textContent = 'Close';
    close.onclick = () => closeModal('kpiDetailModal'); wrap.appendChild(close);
    const primary = page.querySelector('.page-actions .btn-primary');
    if (primary) {
        const add = document.createElement('button'); add.className = 'btn btn-primary';
        add.innerHTML = primary.innerHTML;
        add.onclick = () => { closeModal('kpiDetailModal'); primary.click(); };
        wrap.appendChild(add);
    }
    openModal('kpiDetailModal');
}
