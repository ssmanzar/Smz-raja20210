/* ============================================================
   PharmaCare ERP — User Management + Rights enforcement
   (index.html mein app.js ke BAAD load hota hai)
   ============================================================ */
(function () {
    'use strict';

    var A = window.PCAuth;
    var me = A && A.currentUser();

    // Login nahi hai (ya user delete/inactive ho gaya) -> login page
    if (!me) {
        if (A) A.logout();
        location.replace('login.html');
        return;
    }

    var isSuper = me.role === 'Super Admin';

    // ---------- helpers ----------
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function $(id) { return document.getElementById(id); }
    function toast(msg, type) { if (typeof window.showToast === 'function') window.showToast(msg, type || 'info'); }
    function initials(name) {
        var p = String(name || '').trim().split(/\s+/);
        return ((p[0] || '')[0] || '').toUpperCase() + ((p[1] || '')[0] || '').toUpperCase();
    }

    // ---------- styles ----------
    var css = document.createElement('style');
    css.textContent = [
        '.um-note{font-size:.78rem;color:var(--text-muted);margin:.25rem 0 .75rem}',
        '.um-rights-head{display:flex;justify-content:space-between;align-items:center;gap:.75rem;flex-wrap:wrap;margin:.5rem 0 .5rem;padding-top:.85rem;border-top:1px solid var(--border)}',
        '.um-rights-head h4{font-size:.95rem;color:var(--text-primary)}',
        '.um-rights-btns{display:flex;gap:.4rem;flex-wrap:wrap}',
        '.um-rights-btns .btn{padding:.3rem .7rem;font-size:.75rem}',
        '.um-box{border:1px solid var(--border);border-radius:10px;max-height:340px;overflow:auto;background:var(--bg-card)}',
        '.um-table{width:100%;border-collapse:collapse;font-size:.82rem}',
        '.um-table th,.um-table td{padding:.45rem .75rem;text-align:center;border-bottom:1px solid var(--border)}',
        '.um-table th:first-child,.um-table td:first-child{text-align:left}',
        '.um-table thead th{position:sticky;top:0;background:var(--bg-surface);z-index:1;font-size:.74rem;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.4px}',
        '.um-table tr.um-group td{background:var(--bg-card2);font-weight:700;color:var(--text-primary);font-size:.78rem}',
        '.um-table input[type=checkbox]{width:16px;height:16px;accent-color:var(--primary-500);cursor:pointer}',
        '.um-table label{display:inline-flex;align-items:center;gap:.4rem;cursor:pointer}',
        '.um-box.um-disabled{opacity:.45;pointer-events:none}',
        '.um-super{display:none;background:var(--primary-900);border:1px solid var(--primary-700);color:var(--primary-100);padding:.65rem .9rem;border-radius:10px;font-size:.82rem;margin-bottom:.6rem}',
        '.um-super.show{display:block}',
        '.um-pwd-wrap{position:relative}',
        '.um-pwd-wrap .form-control{padding-right:2.4rem}',
        '.um-pwd-eye{position:absolute;right:.5rem;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--text-muted);cursor:pointer;padding:.25rem}',
        '.topbar-btn.logout-btn:hover{color:var(--danger)}'
    ].join('');
    document.head.appendChild(css);

    // Action rights (Add / Edit / Delete) — CSS se hide hote hain
    (function () {
        var rules = [];
        A.ALL_MODULES.forEach(function (m) {
            var s = '#module-' + m.key;
            if (!A.can(m.key, 'add', me)) {
                rules.push(s + ' .page-actions .btn-primary,' + s + ' .card-header-row .btn-primary{display:none!important}');
            }
            if (!A.can(m.key, 'edit', me)) {
                rules.push(s + ' .btn-icon:has(i.fa-pen),' + s + ' .btn-icon:has(i.fa-pen-to-square),' + s + ' .btn-icon:has(i.fa-edit){display:none!important}');
            }
            if (!A.can(m.key, 'delete', me)) {
                rules.push(s + ' .btn-icon.danger,' + s + ' .btn-icon:has(i.fa-trash),' + s + ' .btn-icon:has(i.fa-trash-can){display:none!important}');
            }
        });
        var st = document.createElement('style');
        st.textContent = rules.join('\n');
        document.head.appendChild(st);
    })();

    // ============================================================
    // 1) Navigation guard + sidebar
    // ============================================================
    var originalShow = window.showModule;
    window.showModule = function (name) {
        if (name === 'sales') name = 'sales-dashboard';
        if (!A.can(name, 'view', me)) {
            toast('Access denied — you do not have rights for this module', 'danger');
            return;
        }
        return originalShow.apply(this, arguments);
    };

    function moduleKeyOf(el) {
        if (el.dataset && el.dataset.module) return el.dataset.module;
        var oc = el.getAttribute('onclick') || '';
        var m = oc.match(/showModule\('([^']+)'\)/);
        if (m) return m[1];
        if (oc.indexOf('showFinishedGoods') !== -1) return 'inventory';
        return null;
    }

    function applySidebar() {
        var nav = document.querySelector('.sidebar-nav');
        if (!nav) return;

        nav.querySelectorAll('.nav-item[data-module], .submenu-item').forEach(function (el) {
            var key = moduleKeyOf(el);
            if (key && !A.can(key, 'view', me)) el.style.display = 'none';
        });

        nav.querySelectorAll('.nav-item-group').forEach(function (grp) {
            var subs = grp.querySelectorAll('.submenu-item');
            var any = Array.prototype.some.call(subs, function (s) { return s.style.display !== 'none'; });
            if (!any) grp.style.display = 'none';
        });

        // khali sections ke labels chhupao
        var children = Array.prototype.slice.call(nav.children);
        var label = null, visible = 0;
        function flush() { if (label) label.style.display = visible ? '' : 'none'; }
        children.forEach(function (c) {
            if (c.classList.contains('nav-section-label')) {
                flush(); label = c; visible = 0;
            } else if (c.style.display !== 'none') {
                visible++;
            }
        });
        flush();
    }

    function firstAllowedModule() {
        var order = ['dashboard'].concat(A.MODULE_KEYS);
        for (var i = 0; i < order.length; i++) if (A.can(order[i], 'view', me)) return order[i];
        return null;
    }

    // ============================================================
    // 2) Identity (sidebar / topbar) + Logout
    // ============================================================
    function applyIdentity() {
        var av = document.querySelector('.sidebar-user .user-avatar');
        var nm = document.querySelector('.sidebar-user .user-name');
        var rl = document.querySelector('.sidebar-user .user-role');
        var tav = document.querySelector('.topbar-avatar');
        if (av) av.textContent = initials(me.name);
        if (nm) nm.textContent = me.name;
        if (rl) rl.textContent = me.role;
        if (tav) {
            tav.textContent = initials(me.name);
            tav.title = me.name + ' (' + me.role + ')';
            if (!document.getElementById('logoutBtn')) {
                var b = document.createElement('button');
                b.className = 'topbar-btn logout-btn';
                b.id = 'logoutBtn';
                b.title = 'Logout';
                b.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i>';
                b.addEventListener('click', function () {
                    if (A.logoutAndGo) { A.logoutAndGo(); return; }
                    A.logout();
                    location.replace('login.html');
                });
                tav.parentNode.insertBefore(b, tav);
            }
        }
    }

    // ============================================================
    // 3) User Management (Super Admin only)
    // ============================================================
    var editingId = null;

    function roleBadge(role) {
        var cls = role === 'Super Admin' ? 'badge-purple' : (role === 'Admin' ? 'badge-orange' : 'badge-blue');
        return '<span class="badge ' + cls + '">' + esc(role) + '</span>';
    }

    function renderUsers() {
        var body = $('adminUsersBody');
        if (!body) return;
        var users = A.getUsers();
        body.innerHTML = users.map(function (u, i) {
            var access = u.role === 'Super Admin' ? 'Full Access' : (A.accessCount(u) + ' modules');
            var statusCls = u.status === 'Active' ? 'badge-success' : 'badge-warning';
            return '<tr>' +
                '<td>' + (i + 1) + '</td>' +
                '<td><strong>' + esc(u.name) + '</strong></td>' +
                '<td>' + esc(u.username) + '</td>' +
                '<td>' + esc(u.email || '—') + '</td>' +
                '<td>' + roleBadge(u.role) + '</td>' +
                '<td>' + esc(u.dept || '—') + '</td>' +
                '<td>' + esc(access) + '</td>' +
                '<td><span class="badge ' + statusCls + '">' + esc(u.status) + '</span></td>' +
                '<td><button class="btn-icon" title="Edit user & rights" onclick="editUser(' + u.id + ')"><i class="fa-solid fa-pen"></i></button>' +
                '<button class="btn-icon danger" title="Delete user" onclick="deleteUser(' + u.id + ')"><i class="fa-solid fa-trash"></i></button></td>' +
                '</tr>';
        }).join('');
        if (typeof window.filterAdminUsers === 'function') window.filterAdminUsers();
    }

    function renderRolesCard() {
        var grid = document.querySelector('#adminTab-users .role-perm-grid');
        if (!grid) return;
        grid.innerHTML = A.ROLES.map(function (r) {
            var t = A.roleTemplate(r);
            var n = Object.keys(t).length;
            var txt = r === 'Super Admin' ? 'Full Access' : (n >= A.MODULE_KEYS.length ? 'All modules' : n + ' modules (default)');
            var icon = r === 'Super Admin' ? 'fa-crown' : 'fa-user-tag';
            return '<div class="role-item"><span class="role-name"><i class="fa-solid ' + icon + '"></i> ' + esc(r) + '</span><span class="role-access">' + txt + '</span></div>';
        }).join('');
    }

    // ----- rights matrix -----
    function renderMatrix(perms) {
        var h = '<table class="um-table"><thead><tr><th>Module</th>';
        A.ACTIONS.forEach(function (a) {
            h += '<th><label><input type="checkbox" data-col="' + a + '"> ' + A.ACTION_LABELS[a] + '</label></th>';
        });
        h += '</tr></thead><tbody>';
        A.MODULE_GROUPS.forEach(function (g, gi) {
            h += '<tr class="um-group"><td colspan="5"><label><input type="checkbox" data-grp="' + gi + '"> ' + esc(g.group) + '</label></td></tr>';
            g.items.forEach(function (it) {
                var have = (perms && perms[it[0]]) || [];
                h += '<tr data-grprow="' + gi + '" data-mod="' + it[0] + '"><td>' + esc(it[1]) + '</td>';
                A.ACTIONS.forEach(function (a) {
                    h += '<td><input type="checkbox" data-act="' + a + '"' + (have.indexOf(a) !== -1 ? ' checked' : '') + '></td>';
                });
                h += '</tr>';
            });
        });
        h += '</tbody></table>';
        $('umRights').innerHTML = h;
    }

    function collectPerms() {
        var perms = {};
        document.querySelectorAll('#umRights tr[data-mod]').forEach(function (tr) {
            var acts = [];
            tr.querySelectorAll('input[data-act]').forEach(function (cb) { if (cb.checked) acts.push(cb.dataset.act); });
            if (acts.length) perms[tr.dataset.mod] = acts;
        });
        return perms;
    }

    function setAll(checked) {
        document.querySelectorAll('#umRights input[type=checkbox]').forEach(function (cb) { cb.checked = checked; });
    }

    function toggleSuperUI() {
        var isSA = $('umRole').value === 'Super Admin';
        $('umSuper').classList.toggle('show', isSA);
        $('umRights').classList.toggle('um-disabled', isSA);
    }

    function applyRoleDefaults() {
        var role = $('umRole').value;
        renderMatrix(role ? A.roleTemplate(role) : {});
        toggleSuperUI();
    }

    function bindMatrixEvents() {
        var box = $('umRights');
        box.addEventListener('change', function (e) {
            var t = e.target;
            if (t.dataset.act) {
                var tr = t.closest('tr');
                if (t.dataset.act === 'view' && !t.checked) {
                    tr.querySelectorAll('input[data-act]').forEach(function (cb) { cb.checked = false; });
                } else if (t.dataset.act !== 'view' && t.checked) {
                    tr.querySelector('input[data-act="view"]').checked = true;
                }
            } else if (t.dataset.col) {
                var col = t.dataset.col, on = t.checked;
                box.querySelectorAll('tr[data-mod]').forEach(function (tr) {
                    var cb = tr.querySelector('input[data-act="' + col + '"]');
                    cb.checked = on;
                    if (col === 'view' && !on) tr.querySelectorAll('input[data-act]').forEach(function (x) { x.checked = false; });
                    if (col !== 'view' && on) tr.querySelector('input[data-act="view"]').checked = true;
                });
            } else if (t.dataset.grp !== undefined) {
                var on2 = t.checked;
                box.querySelectorAll('tr[data-grprow="' + t.dataset.grp + '"] input[data-act]').forEach(function (cb) { cb.checked = on2; });
            }
        });
    }

    // ----- modal open / save -----
    function openUserModal(user) {
        editingId = user ? user.id : null;
        $('umTitle').innerHTML = user
            ? '<i class="fa-solid fa-user-pen"></i> Edit User &amp; Rights'
            : '<i class="fa-solid fa-user-plus"></i> Add New User';
        $('umName').value = user ? user.name : '';
        $('umUsername').value = user ? user.username : '';
        $('umUsername').readOnly = !!user;
        $('umEmail').value = user ? (user.email || '') : '';
        $('umPhone').value = user ? (user.phone || '') : '';
        $('umRole').value = user ? user.role : '';
        $('umDept').value = user ? (user.dept || '') : '';
        $('umStatus').value = user ? user.status : 'Active';
        $('umPass').value = '';
        $('umPass').placeholder = user ? 'Leave blank to keep current password' : 'Min 6 characters';
        $('umPassLbl').textContent = user ? 'New Password' : 'Password *';
        $('umSave').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> ' + (user ? 'Save Changes' : 'Save User');

        // apna role/status khud na badle (lock-out se bachne ke liye)
        var self = user && user.id === me.id;
        $('umRole').disabled = !!self;
        $('umStatus').disabled = !!self;

        renderMatrix(user ? user.perms : {});
        toggleSuperUI();
        window.openModal('addUserModal');
    }

    function activeSuperAdmins(users) {
        return users.filter(function (u) { return u.role === 'Super Admin' && u.status === 'Active'; }).length;
    }

    function saveUserForm() {
        var users = A.getUsers();
        var name = $('umName').value.trim();
        var username = $('umUsername').value.trim();
        var email = $('umEmail').value.trim();
        var phone = $('umPhone').value.trim();
        var role = $('umRole').value;
        var dept = $('umDept').value;
        var status = $('umStatus').value;
        var pass = $('umPass').value;

        if (!name || !username || !role) { toast('Name, username and role are required', 'danger'); return; }
        if (!/^[A-Za-z0-9._-]{3,}$/.test(username)) { toast('Username: min 3 characters (letters, numbers, . _ -)', 'danger'); return; }
        if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('Please enter a valid email', 'danger'); return; }

        var dup = users.filter(function (u) { return u.username.toLowerCase() === username.toLowerCase() && u.id !== editingId; })[0];
        if (dup) { toast('Username already exists', 'danger'); return; }

        var perms = role === 'Super Admin' ? {} : collectPerms();
        if (role !== 'Super Admin' && !Object.keys(perms).length) {
            toast('Please give at least one module right', 'danger'); return;
        }

        if (editingId === null) {
            if (pass.length < 6) { toast('Password must be at least 6 characters', 'danger'); return; }
            var salt = A.newSalt();
            users.push({
                id: A.nextId(users), username: username, name: name, email: email, phone: phone,
                role: role, dept: dept, status: status, salt: salt, hash: A.hashPassword(salt, pass),
                perms: perms, createdAt: new Date().toISOString(), _pw: pass
            });
            A.saveUsers(users);
            toast('User "' + name + '" added with selected rights', 'success');
        } else {
            var u = users.filter(function (x) { return x.id === editingId; })[0];
            if (!u) return;
            if (pass && pass.length < 6) { toast('Password must be at least 6 characters', 'danger'); return; }
            // last active Super Admin ko demote / inactive na karne do
            var wasSA = u.role === 'Super Admin' && u.status === 'Active';
            var staysSA = role === 'Super Admin' && status === 'Active';
            if (wasSA && !staysSA && activeSuperAdmins(users) <= 1) {
                toast('At least one active Super Admin is required', 'danger'); return;
            }
            u.name = name; u.email = email; u.phone = phone; u.role = role; u.dept = dept; u.status = status; u.perms = perms;
            if (pass) { u.salt = A.newSalt(); u.hash = A.hashPassword(u.salt, pass); u._pw = pass; }
            A.saveUsers(users);
            toast('User "' + name + '" updated', 'success');
        }
        window.closeModal('addUserModal');
        renderUsers();
    }

    // ---- globals jo index.html / app.js ke buttons use karte hain ----
    window.showAddUserModal = function () { openUserModal(null); };
    window.saveUser = saveUserForm;
    window.addEventListener('pc-users-updated', function () { try { renderUsers(); } catch (e) {} });
    window.editUser = function (id) {
        var u = A.getUsers().filter(function (x) { return x.id === id; })[0];
        if (u) openUserModal(u);
    };
    window.openEditSystemUser = function (id) { window.editUser(Number(id)); };
    window.deleteUser = function (id) {
        var users = A.getUsers();
        var u = users.filter(function (x) { return x.id === id; })[0];
        if (!u) return;
        if (u.id === me.id) { toast('You cannot delete your own account', 'danger'); return; }
        if (u.role === 'Super Admin' && u.status === 'Active' && activeSuperAdmins(users) <= 1) {
            toast('At least one active Super Admin is required', 'danger'); return;
        }
        if (!confirm('Delete user "' + u.name + '"? This cannot be undone.')) return;
        A.saveUsers(users.filter(function (x) { return x.id !== id; }));
        renderUsers();
        toast('User deleted', 'success');
    };

    function initUserAdmin() {
        if (!$('umName')) return;
        // role dropdown (screenshot wali list)
        $('umRole').innerHTML = '<option value="">-- Select Role --</option>' +
            A.ROLES.map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('');

        bindMatrixEvents();

        $('umRole').addEventListener('change', function () {
            if (editingId === null) {
                applyRoleDefaults();
            } else {
                toggleSuperUI();
            }
        });
        $('umApplyDefaults').addEventListener('click', applyRoleDefaults);
        $('umSelectAll').addEventListener('click', function () { setAll(true); });
        $('umClearAll').addEventListener('click', function () { setAll(false); });
        $('umPassEye').addEventListener('click', function () {
            var p = $('umPass');
            var show = p.type === 'password';
            p.type = show ? 'text' : 'password';
            this.innerHTML = '<i class="fa-solid ' + (show ? 'fa-eye-slash' : 'fa-eye') + '"></i>';
        });

        renderUsers();
        renderRolesCard();
    }

    // ============================================================
    // Boot
    // ============================================================
    function boot() {
        applyIdentity();
        applySidebar();

        if (isSuper) {
            initUserAdmin();
        }

        var first = firstAllowedModule();
        if (!first) {
            alert('No modules have been assigned to your account. Please contact the Super Admin.');
            A.logout();
            location.replace('login.html');
            return;
        }
        // Dashboard ka right nahi to pehla allowed module kholo
        if (!A.can('dashboard', 'view', me)) window.showModule(first);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
