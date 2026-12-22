/* ============================================================
   PharmaCare ERP - Supabase cloud sync
   - Har collection (employees, attendance, payroll, sales, inventory,
     customers, purchase ...) Supabase table `app_data` mein save hoti hai.
   - Add / Edit / Delete ke baad ~1 second mein cloud mein save.
   - Doosre laptop par Realtime se foran update.
   - index.html mein users-admin.js ke BAAD load hota hai.
   ============================================================ */
(function () {
    'use strict';

    var A = window.PCAuth;
    if (!A || !A.cloudEnabled) return;            // cloud configure nahi -> purana local mode

    var CFG = window.RAJA_CLOUD || {};
    var SEED = CFG.SEED_DEMO_DATA !== false;
    var sb = A.client();

    // ---------- 1) Jo data JS arrays mein hai ----------
    function arr(name, get, set, renderFns) {
        return { key: 'arr:' + name, get: get, set: set, render: renderFns };
    }
    var ARRAYS = [
        arr('inventoryData',   function () { return inventoryData; },   function (v) { inventoryData = v; },   ['renderInventory']),
        arr('salesData',       function () { return salesData; },       function (v) { salesData = v; },       ['renderSales']),
        arr('invoiceData',     function () { return invoiceData; },     function (v) { invoiceData = v; },     ['renderInvoices']),
        arr('transactionData', function () { return transactionData; }, function (v) { transactionData = v; }, ['renderTransactions']),
        arr('expenseData',     function () { return expenseData; },     function (v) { expenseData = v; },     ['renderExpenses']),
        arr('crmCustomersData',function () { return crmCustomersData; },function (v) { crmCustomersData = v; }, ['_persistCRMCustomers', 'renderCRMCustomers', 'updateCRMKPIs']),
        arr('medicalRepsData', function () { return medicalRepsData; }, function (v) { medicalRepsData = v; }, ['renderSalesMen']),
        arr('dailyVisitsData', function () { return dailyVisitsData; }, function (v) { dailyVisitsData = v; }, ['renderDailyVisits']),
        arr('mrTargetsData',   function () { return mrTargetsData; },   function (v) { mrTargetsData = v; },   ['renderMRTargets']),
        arr('stockInData',     function () { return stockInData; },     function (v) { stockInData = v; },     ['renderStockIn']),
        arr('stockOutData',    function () { return stockOutData; },    function (v) { stockOutData = v; },    ['renderStockOut']),
        arr('receiptsData',    function () { return receiptsData; },    function (v) { receiptsData = v; },    ['renderReceipts']),
        arr('paymentsData',    function () { return paymentsData; },    function (v) { paymentsData = v; },    ['renderPayments'])
    ];

    // ---------- 2) Jo data HTML tables mein hai (HR, purchase, production, customers ...) ----------
    var TABLES = [
        'employeeBody', 'attendanceBody', 'leaveBody', 'payrollBody',
        'vendorsBody', 'rawMaterialsBody', 'purchaseOrdersBody', 'poBody', 'grnTableBody',
        'productsBody', 'formulationsBody', 'batchRecordsBody', 'productionPlanBody', 'sopBody',
        'customersBody', 'salesOrdersBody', 'priceListBody',
        'dispatchBody', 'shipmentsBody', 'branchesBody'
    ];

    var items = {};          // key -> {kind, ...}
    ARRAYS.forEach(function (a) { items[a.key] = { kind: 'arr', cfg: a }; });
    TABLES.forEach(function (id) { items['tbl:' + id] = { kind: 'tbl', id: id }; });

    var lastSaved = {};      // key -> string jo cloud mein hai (ya abhi push hui)
    var inflight = {};
    var ready = false;
    var failing = false;
    var me = A.currentUser();

    // ---------- status badge ----------
    var badge = document.createElement('div');
    badge.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:99999;padding:6px 12px;border-radius:999px;' +
        'font:600 12px/1.2 system-ui,sans-serif;color:#fff;background:#64748b;box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none';
    function status(kind, text) {
        var colors = { ok: '#16a34a', busy: '#d97706', err: '#dc2626', info: '#64748b' };
        badge.style.background = colors[kind] || colors.info;
        badge.textContent = '\u2601 ' + text;
    }
    status('info', 'Connecting...');
    (document.body || document.documentElement).appendChild(badge);

    // ---------- serialize / read ----------
    function serializeTable(tb) {
        var c = tb.cloneNode(true);
        var live = tb.querySelectorAll('input,select,textarea');
        var cl = c.querySelectorAll('input,select,textarea');
        for (var i = 0; i < live.length; i++) {
            var s = live[i], d = cl[i];
            if (s.tagName === 'SELECT') {
                for (var j = 0; j < d.options.length; j++) {
                    if (s.options[j].selected) d.options[j].setAttribute('selected', ''); else d.options[j].removeAttribute('selected');
                }
            } else if (s.tagName === 'TEXTAREA') {
                d.textContent = s.value;
            } else if (s.type === 'checkbox' || s.type === 'radio') {
                if (s.checked) d.setAttribute('checked', ''); else d.removeAttribute('checked');
            } else {
                d.setAttribute('value', s.value);
            }
        }
        // search filter se chhupi hui rows bhi save hon
        var rows = c.querySelectorAll('tr');
        for (var k = 0; k < rows.length; k++) { if (rows[k].style && rows[k].style.display === 'none') rows[k].style.display = ''; }
        return c.innerHTML;
    }

    // current local value as string (null agar abhi available nahi)
    function current(key) {
        var it = items[key];
        try {
            if (it.kind === 'arr') return JSON.stringify(it.cfg.get());
            var tb = document.getElementById(it.id);
            return tb ? serializeTable(tb) : null;
        } catch (e) { return null; }
    }
    function toValue(key, str) { return items[key].kind === 'arr' ? JSON.parse(str) : { html: str }; }

    // ---------- apply cloud -> screen ----------
    function callFn(name) {
        try { if (typeof window[name] === 'function') window[name](); } catch (e) { console.warn('[cloud] ' + name + ' failed', e); }
    }
    function applyValue(key, value) {
        var it = items[key];
        if (!it) return;
        if (it.kind === 'arr') {
            if (!Array.isArray(value)) return;
            try { it.cfg.set(value); } catch (e) { return; }
            it.cfg.render.forEach(callFn);
            lastSaved[key] = JSON.stringify(value);
        } else {
            var tb = document.getElementById(it.id);
            if (!tb || !value || typeof value.html !== 'string') return;
            var ae = document.activeElement;
            if (ae && tb.contains(ae) && /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)) {   // user type kar raha hai
                setTimeout(function () { applyValue(key, value); }, 3000);
                return;
            }
            tb.innerHTML = value.html;
            lastSaved[key] = serializeTable(tb);
            if (it.id === 'employeeBody') { callFn('hrFillLeaveEmployees'); callFn('refreshEmpAutoId'); }
        }
    }
    function canon(v) {            // jsonb key-order badal deta hai, isliye sorted-keys compare
        if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
        if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
        return JSON.stringify(v);
    }
    function applyRemote(key, value) {
        if (!items[key] || !ready) return;
        var cur = current(key);
        if (cur !== null && cur !== lastSaved[key]) return;      // local unsaved change hai -> woh push hoga
        if (items[key].kind === 'arr') {                        // apni hi save ki hui echo -> dobara render na karein
            try { if (canon(JSON.parse(lastSaved[key])) === canon(value)) return; } catch (e) { }
        } else if (value && value.html === lastSaved[key]) return;
        applyValue(key, value);
    }

    // ---------- push screen -> cloud ----------
    function push(key, str, seed) {
        inflight[key] = true;
        var row = { key: key, value: toValue(key, str), updated_at: new Date().toISOString() };
        if (me && me.uid) row.updated_by = me.uid;
        var q = sb.from('app_data').upsert(row, seed ? { onConflict: 'key', ignoreDuplicates: true } : { onConflict: 'key' });
        return q.then(function (r) {
            inflight[key] = false;
            if (r.error) throw r.error;
            lastSaved[key] = str;
            return true;
        }).catch(function (e) {
            inflight[key] = false;
            failing = true;
            console.warn('[cloud] save failed for ' + key, e);
            return false;
        });
    }

    var checking = false;
    function pending() {
        var n = 0;
        Object.keys(items).forEach(function (k) {
            var cur = current(k);
            if (cur !== null && cur !== lastSaved[k]) n++;
        });
        return n;
    }
    function checkAll() {
        if (!ready || checking) return;
        checking = true;
        var jobs = [];
        Object.keys(items).forEach(function (k) {
            if (inflight[k]) return;
            var cur = current(k);
            if (cur === null || cur === lastSaved[k]) return;
            jobs.push(push(k, cur, false));
        });
        if (!jobs.length) { checking = false; if (!failing) status('ok', 'Synced'); return; }
        status('busy', 'Saving...');
        Promise.all(jobs).then(function (res) {
            checking = false;
            var bad = res.some(function (x) { return !x; });
            if (bad) status('err', 'Save failed - retrying...');
            else { failing = false; status('ok', 'Saved to cloud'); }
        });
    }

    var debounceT = null;
    function schedule() { clearTimeout(debounceT); debounceT = setTimeout(checkAll, 600); }
    ['click', 'change', 'input', 'keyup', 'submit'].forEach(function (ev) { document.addEventListener(ev, schedule, true); });
    setInterval(checkAll, 2500);

    window.addEventListener('beforeunload', function (e) {
        if (window.__rajaLeaving) return;
        if (ready && (pending() > 0 || Object.keys(inflight).some(function (k) { return inflight[k]; }))) {
            checkAll();
            e.preventDefault();
            e.returnValue = '';
        }
    });

    // ---------- pull everything ----------
    function pullAll(initial) {
        return sb.from('app_data').select('key,value').then(function (r) {
            if (r.error) throw r.error;
            var remote = {};
            (r.data || []).forEach(function (row) { remote[row.key] = row.value; });
            return remote;
        });
    }

    function start() {
        sb.auth.getSession().then(function (s) {
            if (!s.data || !s.data.session) { A.logout(); location.replace('login.html'); return null; }
            sb.auth.onAuthStateChange(function (ev) {
                if (ev === 'SIGNED_OUT') { A.logout(); location.replace('login.html'); }
            });
            return pullAll(true);
        }).then(function (remote) {
            if (!remote) return;
            var seeds = [];
            Object.keys(items).forEach(function (k) {
                var it = items[k];
                if (it.kind === 'tbl' && !document.getElementById(it.id)) return;
                if (remote[k] !== undefined) {
                    applyValue(k, remote[k]);
                } else if (SEED) {
                    var cur = current(k);
                    if (cur !== null) seeds.push([k, cur]);
                } else {
                    applyValue(k, it.kind === 'arr' ? [] : { html: '' });
                    var cur2 = current(k);
                    if (cur2 !== null) seeds.push([k, cur2]);
                }
            });
            status('busy', 'Setting up cloud data...');
            return Promise.all(seeds.map(function (p) { return push(p[0], p[1], true); })).then(function () {
                seeds.forEach(function (p) { if (lastSaved[p[0]] === undefined) lastSaved[p[0]] = p[1]; });
                ready = true;
                status('ok', 'Synced');
                subscribe();
                A.refreshUsers().then(function (list) {
                    var m = list && list.filter(function (u) { return u.uid === (me && me.uid); })[0];
                    if (!m || m.status !== 'Active') { A.logout(); location.replace('login.html'); return; }
                    if (me && (m.role !== me.role || JSON.stringify(m.perms) !== JSON.stringify(me.perms))) location.reload();
                });
            });
        }).catch(function (e) {
            console.error('[cloud] startup failed', e);
            status('err', 'Cloud connect failed - check internet / setup');
        });
    }

    var wasDown = false;
    function subscribe() {
        sb.channel('raja-app-data')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'app_data' }, function (p) {
                if (p.eventType === 'DELETE' || !p.new) return;
                applyRemote(p.new.key, p.new.value);
            })
            .subscribe(function (st) {
                if (st === 'SUBSCRIBED') {
                    if (wasDown) refresh();
                    wasDown = false;
                } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') {
                    wasDown = true;
                    status('err', 'Offline - changes will sync when back online');
                }
            });
    }

    function refresh() {
        pullAll(false).then(function (remote) {
            Object.keys(remote).forEach(function (k) { applyRemote(k, remote[k]); });
        }).catch(function () { });
    }
    setInterval(function () { if (ready && !document.hidden) refresh(); }, 60000);   // safety net
    window.addEventListener('online', function () { if (ready) { refresh(); checkAll(); } });

    // app.js ke DOMContentLoaded init ke baad chalao
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 0); });
    else setTimeout(start, 0);

    function flush() {
        return new Promise(function (resolve) {
            var t0 = Date.now();
            (function loop() {
                if (!ready) return resolve();
                checkAll();
                var busy = pending() > 0 || Object.keys(inflight).some(function (k) { return inflight[k]; });
                if (!busy || Date.now() - t0 > 1200) return resolve();
                setTimeout(loop, 300);
            })();
        });
    }

    window.RAJA_SYNC = { checkAll: checkAll, refresh: refresh, pending: pending, flush: flush };
})();
