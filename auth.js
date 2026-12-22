/* ============================================================
   PharmaCare ERP — Auth core (users, roles, rights, session)
   Shared by login.html and index.html.

   NOTE: Yeh sab browser ke localStorage mein save hota hai
   (backend nahi hai). Production ke liye server-side auth chahiye.
   ============================================================ */
(function () {
    'use strict';

    var USERS_KEY = 'pc_users';
    var SESSION_KEY = 'pc_session';

    // ---------------- Supabase (cloud) ----------------
    var CFG = window.RAJA_CLOUD || {};
    var CONFIGURED = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && !/YOUR-/.test(CFG.SUPABASE_URL + CFG.SUPABASE_ANON_KEY));
    var DOMAIN = CFG.EMAIL_DOMAIN || 'raja-pharmacare.app';
    function loginEmail(username) {
        var u = String(username || '').trim().toLowerCase();
        if (CFG.LOGIN_EMAIL_TEMPLATE) return CFG.LOGIN_EMAIL_TEMPLATE.replace('{u}', u);
        return u + '@' + DOMAIN;
    }
    var sb = (CONFIGURED && window.supabase && window.supabase.createClient)
        ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;

    // ---------------- Roles (login dropdown ke mutabiq) ----------------
    var ROLES = [
        'Super Admin', 'Admin', 'Sales Manager', 'Medical Representative',
        'Sales Executive', 'Accounts', 'HR', 'Store Manager', 'Purchase Officer'
    ];

    var ACTIONS = ['view', 'add', 'edit', 'delete'];
    var ACTION_LABELS = { view: 'View', add: 'Add', edit: 'Edit', delete: 'Delete' };

    // ---------------- Modules jin ke rights diye ja sakte hain ----------------
    // (Administration sirf Super Admin ke liye hai, isliye list mein nahi)
    var MODULE_GROUPS = [
        { group: 'Main', items: [['dashboard', 'Dashboard']] },
        { group: 'Management', items: [['hr', 'HR Management'], ['crm', 'CRM'], ['live-gps', 'Live GPS Tracking']] },
        { group: 'Purchase', items: [['vendors', 'Vendors'], ['raw-materials', 'Raw Materials'], ['purchase-orders', 'Purchase Orders'], ['grn', 'GRN']] },
        { group: 'Inventory', items: [['stock', 'Stock'], ['stock-in', 'Stock In'], ['stock-out', 'Stock Out'], ['inventory', 'Finished Goods'], ['stock-alerts', 'Stock Alerts']] },
        { group: 'Production', items: [['products', 'Products'], ['formulations', 'Formulations'], ['batch-records', 'Batch Records'], ['production-planning', 'Production Planning']] },
        { group: 'Sales', items: [['sales-dashboard', 'Sales Dashboard'], ['customers', 'Customers'], ['sales-orders', 'Sales Orders'], ['price-list', 'Price List']] },
        { group: 'Distribution', items: [['main-invoices', 'Invoices'], ['dispatch', 'Dispatch']] },
        { group: 'Medical Reps', items: [['sales-men', 'Sales Men'], ['daily-visits', 'Daily Visits'], ['mr-targets', 'Targets']] },
        { group: 'Quality', items: [['qc', 'Quality Control'], ['qa', 'Quality Assurance']] },
        { group: 'Finance', items: [['accounts-overview', 'Accounts Overview'], ['receipts', 'Receipts'], ['payments', 'Payments'], ['expenses', 'Expenses'], ['finance-reports', 'Finance Reports']] },
        { group: 'Analytics', items: [['sales-report', 'Sales Report'], ['client-ledger', 'Client Ledger'], ['stock-report', 'Stock Report'], ['reports', 'All Analytics']] }
    ];

    var ALL_MODULES = [];
    MODULE_GROUPS.forEach(function (g) {
        g.items.forEach(function (it) { ALL_MODULES.push({ key: it[0], label: it[1], group: g.group }); });
    });
    var MODULE_KEYS = ALL_MODULES.map(function (m) { return m.key; });

    // Group-level pages jo sidebar ke parent items se khulte hain
    var ALIASES = {
        purchase: ['vendors', 'raw-materials', 'purchase-orders', 'grn'],
        distribution: ['main-invoices', 'dispatch']
    };

    // ---------------- Role ke default rights (template) ----------------
    var ALL = ['view', 'add', 'edit', 'delete'];
    var RW = ['view', 'add', 'edit'];
    var R = ['view'];

    function g(map, keys, acts) {
        keys.forEach(function (k) { map[k] = acts.slice(); });
        return map;
    }

    function roleTemplate(role) {
        var p = {};
        switch (role) {
            case 'Super Admin':
                return {}; // full access, perms ki zaroorat nahi
            case 'Admin':
                return g(p, MODULE_KEYS, ALL);
            case 'Sales Manager':
                g(p, ['dashboard', 'sales-report', 'client-ledger', 'reports'], R);
                return g(p, ['crm', 'sales-dashboard', 'customers', 'sales-orders', 'price-list', 'main-invoices', 'dispatch', 'sales-men', 'daily-visits', 'mr-targets'], ALL);
            case 'Medical Representative':
                g(p, ['dashboard', 'customers', 'price-list', 'mr-targets', 'crm'], R);
                return g(p, ['sales-orders', 'daily-visits'], RW);
            case 'Sales Executive':
                g(p, ['dashboard', 'sales-dashboard', 'price-list', 'main-invoices'], R);
                return g(p, ['customers', 'sales-orders', 'crm'], RW);
            case 'Accounts':
                g(p, ['dashboard', 'finance-reports', 'client-ledger', 'sales-report', 'reports'], R);
                g(p, ['main-invoices'], RW);
                return g(p, ['accounts-overview', 'receipts', 'payments', 'expenses'], ALL);
            case 'HR':
                g(p, ['dashboard'], R);
                return g(p, ['hr'], ALL);
            case 'Store Manager':
                g(p, ['dashboard', 'vendors', 'products', 'stock-report'], R);
                g(p, ['grn'], RW);
                return g(p, ['stock', 'stock-in', 'stock-out', 'inventory', 'stock-alerts', 'raw-materials'], ALL);
            case 'Purchase Officer':
                g(p, ['dashboard', 'stock', 'stock-alerts', 'stock-report'], R);
                return g(p, ['vendors', 'raw-materials', 'purchase-orders', 'grn'], ALL);
            default:
                return g(p, ['dashboard'], R);
        }
    }

    // ---------------- SHA-256 (sync) — password hash ke liye ----------------
    var K = [], H0 = [];
    (function () {
        var p = 2, c = 0;
        function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
        while (c < 64) {
            var prime = true;
            for (var i = 2; i * i <= p; i++) { if (p % i === 0) { prime = false; break; } }
            if (prime) {
                if (c < 8) H0[c] = frac(Math.pow(p, 1 / 2));
                K[c] = frac(Math.pow(p, 1 / 3));
                c++;
            }
            p++;
        }
    })();
    function rr(n, x) { return (x >>> n) | (x << (32 - n)); }
    function sha256(msg) {
        var bytes = Array.prototype.slice.call(new TextEncoder().encode(msg));
        var l = bytes.length * 8;
        bytes.push(0x80);
        while (bytes.length % 64 !== 56) bytes.push(0);
        var hi = Math.floor(l / 4294967296), lo = l >>> 0, i;
        for (i = 3; i >= 0; i--) bytes.push((hi >>> (i * 8)) & 255);
        for (i = 3; i >= 0; i--) bytes.push((lo >>> (i * 8)) & 255);
        var H = H0.slice();
        for (var off = 0; off < bytes.length; off += 64) {
            var w = new Array(64);
            for (i = 0; i < 16; i++) {
                w[i] = (bytes[off + 4 * i] << 24) | (bytes[off + 4 * i + 1] << 16) | (bytes[off + 4 * i + 2] << 8) | bytes[off + 4 * i + 3];
            }
            for (i = 16; i < 64; i++) {
                var s0 = rr(7, w[i - 15]) ^ rr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
                var s1 = rr(17, w[i - 2]) ^ rr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
                w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
            }
            var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], gg = H[6], h = H[7];
            for (i = 0; i < 64; i++) {
                var S1 = rr(6, e) ^ rr(11, e) ^ rr(25, e);
                var ch = (e & f) ^ (~e & gg);
                var t1 = (h + S1 + ch + K[i] + w[i]) | 0;
                var S0 = rr(2, a) ^ rr(13, a) ^ rr(22, a);
                var maj = (a & b) ^ (a & c) ^ (b & c);
                var t2 = (S0 + maj) | 0;
                h = gg; gg = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
            }
            H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
            H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + gg) | 0; H[7] = (H[7] + h) | 0;
        }
        return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
    }

    function newSalt() {
        var s = '';
        for (var i = 0; i < 4; i++) s += Math.floor(Math.random() * 65536).toString(16);
        return s;
    }
    function hashPassword(salt, pw) { return sha256(salt + '::' + pw); }

    // ---------------- User store ----------------
    function load() {
        try {
            var raw = localStorage.getItem(USERS_KEY);
            if (raw) {
                var arr = JSON.parse(raw);
                if (Array.isArray(arr) && arr.length) return arr;
            }
        } catch (e) {}
        return null;
    }

    function seed() {
        var salt = newSalt();
        var users = [{
            id: 1,
            username: 'admin',
            name: 'Admin User',
            email: 'admin@pharmacare.com',
            phone: '',
            role: 'Super Admin',
            dept: 'Management',
            status: 'Active',
            salt: salt,
            hash: hashPassword(salt, 'admin123'),
            perms: {},
            createdAt: new Date().toISOString()
        }];
        save(users);
        return users;
    }

    function save(users) {
        try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (e) {}
    }

    function getUsers() { return load() || (CONFIGURED ? [] : seed()); }

    function findByUsername(username) {
        var u = String(username || '').trim().toLowerCase();
        return getUsers().filter(function (x) { return x.username.toLowerCase() === u; })[0] || null;
    }

    function nextId(users) {
        return users.reduce(function (m, u) { return Math.max(m, u.id || 0); }, 0) + 1;
    }

    // ---------------- Session ----------------
    function readSession() {
        try {
            var raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }

    function setSession(user, remember) {
        var data = JSON.stringify({ username: user.username, name: user.name, role: user.role, loginAt: new Date().toISOString() });
        try {
            localStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(SESSION_KEY);
            (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, data);
        } catch (e) {}
    }

    function logout() {
        try { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
        if (CONFIGURED) {
            try { localStorage.removeItem(USERS_KEY); } catch (e) {}
            try { if (sb) sb.auth.signOut(); } catch (e) {}
            try {
                Object.keys(localStorage).forEach(function (k) {
                    if (/^sb-.*-auth-token$/.test(k)) localStorage.removeItem(k);
                });
            } catch (e) {}
        }
    }

    // Logout: pehle bache hue changes cloud mein save, phir Supabase sign-out poora hone ka intezar, phir login page
    function logoutAndGo() {
        window.__rajaLeaving = true;
        var finished = false;
        function finish() {
            if (finished) return;
            finished = true;
            logout();
            location.replace('login.html');
        }
        setTimeout(finish, 2000);   // koi bhi step atke to bhi 2 second mein logout
        var flush = (window.RAJA_SYNC && window.RAJA_SYNC.flush) ? window.RAJA_SYNC.flush() : Promise.resolve();
        Promise.resolve(flush).catch(function () {}).then(function () {
            if (sb) return sb.auth.signOut();
        }).catch(function () {}).then(finish);
    }

    function currentUser() {
        var s = readSession();
        if (!s) return null;
        var u = findByUsername(s.username);
        if (!u || u.status !== 'Active') return null;
        return u;
    }

    function login(username, password, role) {
        var u = findByUsername(username);
        if (!u || u.hash !== hashPassword(u.salt, password) || u.role !== role) {
            return { ok: false, error: 'Invalid username, password or role. Please try again.' };
        }
        if (u.status !== 'Active') {
            return { ok: false, error: 'Your account is inactive. Please contact the Super Admin.' };
        }
        return { ok: true, user: u };
    }

    // ---------------- Rights check ----------------
    function can(moduleKey, action, user) {
        user = user || currentUser();
        if (!user) return false;
        action = action || 'view';
        if (user.role === 'Super Admin') return true;
        if (moduleKey === 'admin') return false; // sirf Super Admin
        if (ALIASES[moduleKey]) {
            return ALIASES[moduleKey].some(function (k) { return can(k, action, user); });
        }
        if (MODULE_KEYS.indexOf(moduleKey) === -1) return true; // catalog se bahar (internal pages)
        var p = (user.perms || {})[moduleKey];
        return !!p && p.indexOf(action) !== -1;
    }

    function accessCount(user) {
        if (user.role === 'Super Admin') return MODULE_KEYS.length;
        return Object.keys(user.perms || {}).filter(function (k) {
            return (user.perms[k] || []).indexOf('view') !== -1;
        }).length;
    }


    // ---------------- Cloud users (Supabase Auth + profiles) ----------------
    function mapProfiles(rows) {
        rows = rows.slice().sort(function (a, b) {
            return String(a.created_at).localeCompare(String(b.created_at)) || String(a.username).localeCompare(String(b.username));
        });
        return rows.map(function (p, i) {
            return { id: i + 1, uid: p.id, username: p.username, name: p.name, email: p.email || '', phone: p.phone || '',
                     role: p.role, dept: p.dept || '', status: p.status, perms: p.perms || {}, createdAt: p.created_at };
        });
    }
    function cacheUsers(list) { try { localStorage.setItem(USERS_KEY, JSON.stringify(list)); } catch (e) {} }

    var lastErr = '';
    function refreshUsers() {
        if (!sb) return Promise.resolve(null);
        return sb.from('profiles').select('*').then(function (r) {
            if (r.error) { lastErr = 'profile-read: ' + (r.error.message || r.error.code); return null; }
            var list = mapProfiles(r.data || []);
            cacheUsers(list);
            try { window.dispatchEvent(new Event('pc-users-updated')); } catch (e) {}
            return list;
        });
    }

    var BAD = 'Invalid username, password or role. Please try again.';
    function cloudLogin(username, password, role) {
        if (!sb) return Promise.resolve({ ok: false, error: 'Cloud connection load nahi hui. Internet check karke page refresh karein.' });
        var email = loginEmail(username);
        return sb.auth.signInWithPassword({ email: email, password: password }).then(function (r) {
            if (r.error || !r.data || !r.data.user) return { ok: false, error: BAD + ' [auth: ' + ((r.error && (r.error.code || r.error.message)) || 'no-user') + ']' };
            var uid = r.data.user.id;
            return refreshUsers().then(function (list) {
                var me = list && list.filter(function (x) { return x.uid === uid; })[0];
                if (!me) { logout(); return { ok: false, error: BAD + ' [' + (lastErr || 'no-profile') + ']' }; }
                if (me.role !== role) { logout(); return { ok: false, error: BAD + ' [role-mismatch: ' + me.role + ']' }; }
                if (me.status !== 'Active') { logout(); return { ok: false, error: 'Your account is inactive. Please contact the Super Admin.' }; }
                return { ok: true, user: me };
            });
        }).catch(function (e) { return { ok: false, error: 'Server se rabta nahi ho saka. Internet check karein. [' + (e && e.message) + ']' }; });
    }

    function notify(msg) {
        try { if (typeof window.showToast === 'function') return window.showToast(msg, 'danger'); } catch (e) {}
        alert(msg);
    }
    var opChain = Promise.resolve();
    function createCloudUser(u) {
        var sec = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY,
            { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'sb-raja-secondary' } });
        return sec.auth.signUp({ email: loginEmail(u.username), password: u._pw }).then(function (r) {
            if (r.error) throw r.error;
            if (!r.data.user || (r.data.user.identities && r.data.user.identities.length === 0)) throw new Error('Username already exists');
            return sb.from('profiles').insert({ id: r.data.user.id, username: u.username, name: u.name, email: u.email, phone: u.phone,
                role: u.role, dept: u.dept, status: u.status, perms: u.perms || {} });
        }).then(function (r) { if (r.error) throw r.error; });
    }
    function sameProfile(a, b) {
        return ['name', 'email', 'phone', 'role', 'dept', 'status'].every(function (k) { return (a[k] || '') === (b[k] || ''); }) &&
            JSON.stringify(a.perms || {}) === JSON.stringify(b.perms || {});
    }
    function cloudSaveUsers(users) {
        var prev = load() || [];
        var ops = [];
        cacheUsers(users.map(function (u) {
            var c = {}; Object.keys(u).forEach(function (k) { if (k !== '_pw' && k !== 'salt' && k !== 'hash') c[k] = u[k]; });
            return c;
        }));
        users.forEach(function (u) {
            if (!u.uid) { ops.push(function () { return createCloudUser(u); }); return; }
            var p = prev.filter(function (x) { return x.uid === u.uid; })[0];
            if (p && !sameProfile(p, u)) {
                ops.push(function () {
                    return sb.from('profiles').update({ name: u.name, email: u.email, phone: u.phone, role: u.role,
                        dept: u.dept, status: u.status, perms: u.perms || {} }).eq('id', u.uid).then(function (r) { if (r.error) throw r.error; });
                });
            }
            if (u._pw) ops.push(function () { return sb.rpc('admin_set_password', { target: u.uid, new_password: u._pw }).then(function (r) { if (r.error) throw r.error; }); });
        });
        prev.forEach(function (p) {
            if (!users.some(function (u) { return u.uid === p.uid; })) {
                ops.push(function () { return sb.rpc('admin_delete_user', { target: p.uid }).then(function (r) { if (r.error) throw r.error; }); });
            }
        });
        opChain = opChain.then(function () {
            return ops.reduce(function (pr, op) {
                return pr.then(op).catch(function (e) { notify('Cloud save failed: ' + (e && e.message ? e.message : e)); });
            }, Promise.resolve());
        }).then(refreshUsers);
    }

    window.PCAuth = {
        ROLES: ROLES,
        ACTIONS: ACTIONS,
        ACTION_LABELS: ACTION_LABELS,
        MODULE_GROUPS: MODULE_GROUPS,
        ALL_MODULES: ALL_MODULES,
        MODULE_KEYS: MODULE_KEYS,
        roleTemplate: roleTemplate,
        hashPassword: hashPassword,
        newSalt: newSalt,
        sha256: sha256,
        getUsers: getUsers,
        saveUsers: CONFIGURED ? cloudSaveUsers : save,
        cloudEnabled: CONFIGURED,
        client: function () { return sb; },
        refreshUsers: refreshUsers,
        cloudLogin: cloudLogin,
        findByUsername: findByUsername,
        nextId: nextId,
        login: login,
        setSession: setSession,
        logout: logout,
        logoutAndGo: logoutAndGo,
        currentUser: currentUser,
        can: can,
        accessCount: accessCount
    };
})();
