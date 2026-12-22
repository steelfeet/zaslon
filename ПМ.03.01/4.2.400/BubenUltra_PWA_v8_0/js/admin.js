/* ==========================================================================
   МОДУЛЬ БЕЗОПАСНОСТИ, RBAC-ПРАВ, УСТРОЙСТВ И АДМИН-ПАНЕЛИ (v5.0)
   ========================================================================== */
window.BubenApp = window.BubenApp || {};

window.BubenApp.Admin = (function () {
    const AVATARS = ["🛡️", "👨‍💻", "🎓", "🔬", "⚙️", "📡", "🔐", "🧭"];

    function detectDevice() {
        const ua = navigator.userAgent;
        let os = "Неизвестная ОС";
        if (/Windows/i.test(ua)) os = "Windows PC";
        else if (/Macintosh|Mac OS X/i.test(ua)) os = "macOS";
        else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS / iPadOS";
        else if (/Android/i.test(ua)) os = "Android";
        else if (/Linux/i.test(ua)) os = "Linux";

        let browser = "Браузер";
        if (/Edg/i.test(ua)) browser = "Edge";
        else if (/Chrome/i.test(ua)) browser = "Chrome";
        else if (/Firefox/i.test(ua)) browser = "Firefox";
        else if (/Safari/i.test(ua)) browser = "Safari";

        return `${os} • ${browser} (${window.innerWidth}×${window.innerHeight})`;
    }

    const defaultUsers = [
        {
            login: "admin", pass: "buben2026", name: "Администратор ТЗИ", role: "admin", avatar: "🛡️",
            devices: [
                { id: "d1", name: detectDevice(), ip: "127.0.0.1 (Текущее)", status: "Активно" },
                { id: "d2", name: "Linux Workstation • Контроллер БУ-24/8М", ip: "192.168.10.14", status: "В сети" }
            ]
        },
        {
            login: "student", pass: "46gr", name: "Студент (Оператор)", role: "operator", avatar: "👨‍💻",
            devices: [
                { id: "d3", name: "Windows 11 • Стенд ПМ.03", ip: "192.168.10.22", status: "Активно" },
                { id: "d4", name: "iOS Safari • Мобильный контроль", ip: "192.168.10.45", status: "Ожидание" }
            ]
        },
        {
            login: "teacher", pass: "nppk", name: "Преподаватель (Эксперт)", role: "reviewer", avatar: "🎓",
            devices: [
                { id: "d5", name: "Windows • Аудитория 204 (Проектор)", ip: "192.168.10.5", status: "В сети" }
            ]
        }
    ];

    let users = JSON.parse(localStorage.getItem("buben_users_v53") || "null") || defaultUsers;
    let currentUser = JSON.parse(localStorage.getItem("buben_current_user") || "null");
    if (!currentUser) {
        const defSt = defaultUsers.find(u => u.login === "student");
        if (defSt) currentUser = { login: defSt.login, name: defSt.name, role: defSt.role, avatar: defSt.avatar };
    }
    let auditLogs = JSON.parse(localStorage.getItem("buben_audit") || "[]");
    let onRoleChangeCb = null;

    function save() {
        localStorage.setItem("buben_users_v53", JSON.stringify(users));
        localStorage.setItem("buben_current_user", JSON.stringify(currentUser));
        localStorage.setItem("buben_audit", JSON.stringify(auditLogs.slice(0, 50)));
    }

    function getRole() {
        return currentUser ? currentUser.role : "guest";
    }

    function logEvent(action) {
        const who = currentUser ? `${currentUser.avatar} ${currentUser.name}` : "Гость";
        const time = new Date().toLocaleTimeString("ru-RU");
        auditLogs.unshift({ time, who, action });
        if (auditLogs.length > 50) auditLogs.pop();
        save();
        renderAdmin();
    }

    function syncRoleUI() {
        const role = getRole();
        document.body.classList.toggle("admin-red-mode", role === "admin");
        const btn = document.getElementById("btn-open-admin");
        const sbRole = document.getElementById("sb-role-label");
        const adminLabBox = document.getElementById("admin-overdrive-box");
        

        const roleLabels = {
            admin: "🛡️ ADMIN",
            reviewer: "🎓 EXPERT",
            operator: "👨‍💻 OPERATOR",
            guest: "🔐 Вход"
        };

        if (btn) {
            const loginLbl = window.BubenApp.I18n ? window.BubenApp.I18n.t("bar_login") : "Вход";
            btn.innerHTML = currentUser
                ? `${currentUser.avatar} <span>${currentUser.login}</span>`
                : `🔐 <span>${loginLbl}</span>`;
            btn.classList.toggle("active", !!currentUser);
        }
        if (sbRole) {
            sbRole.innerText = roleLabels[role] || "Гость";
        }
        // Эксклюзивный инженерный овердрайв на стенде — только для Администратора!
        if (adminLabBox) {
            adminLabBox.style.display = role === "admin" ? "block" : "none";
        }

        if (onRoleChangeCb) onRoleChangeCb(role);
    }

    function renderAdmin() {
        const loginView = document.getElementById("admin-login-view");
        const dashView = document.getElementById("admin-dash-view");
        if (!loginView || !dashView) return;

        syncRoleUI();

        if (!currentUser) {
            loginView.style.display = "block";
            dashView.style.display = "none";
            return;
        }

        loginView.style.display = "none";
        dashView.style.display = "block";

        const uObj = users.find(u => u.login === currentUser.login) || currentUser;
        const isAdmin = uObj.role === "admin";
        const isExpert = uObj.role === "reviewer" || isAdmin;

        document.getElementById("adm-cur-avatar").innerText = uObj.avatar;
        document.getElementById("adm-cur-name").innerText = uObj.name;
        document.getElementById("adm-cur-role").innerText =
            isAdmin ? "Уровень доступа: Администратор (Полный контроль + Инженерный Овердрайв)" :
            (uObj.role === "reviewer" ? "Уровень доступа: Преподаватель / Эксперт (Аудит и статистика)" : "Уровень доступа: Оператор стенда (Базовый)");

        // Блок прав и привилегий
        const permsEl = document.getElementById("adm-perms-badges");
        if (permsEl) {
            const perms = isAdmin
                ? ["✅ Инженерный Овердрайв (130% / 22–28 кГц)", "✅ Управление аккаунтами и устройствами", "✅ Полный журнал аудита и очистка"]
                : (uObj.role === "reviewer"
                    ? ["✅ Просмотр журнала аудита", "✅ Экспертная ведомость теста", "🔒 Овердрайв (только Admin)"]
                    : ["✅ Работа на 2D-стенде и тест", "🔒 Управление устройствами (только Admin)", "🔒 Инженерный Овердрайв (только Admin)"]);
            permsEl.innerHTML = perms.map(p => `<span class="perm-pill">${p}</span>`).join("");
        }

        // Создание пользователя (только для Admin)
        const addUserSection = document.getElementById("adm-create-user-wrap");
        if (addUserSection) addUserSection.style.display = isAdmin ? "block" : "none";

        // Выбор иконки профиля
        const avBox = document.getElementById("adm-avatar-picker");
        avBox.innerHTML = AVATARS.map(ic =>
            `<button class="avatar-chip ${uObj.avatar === ic ? "active" : ""}" data-pick-av="${ic}">${ic}</button>`
        ).join("");
        avBox.querySelectorAll("[data-pick-av]").forEach(b => {
            b.onclick = () => {
                uObj.avatar = b.dataset.pickAv;
                currentUser.avatar = b.dataset.pickAv;
                window.BubenApp.Audio.playClick(720, 0.04);
                logEvent(`Смена иконки профиля на ${uObj.avatar}`);
                save(); renderAdmin();
            };
        });

        // Список аккаунтов и подключённых устройств
        const accBox = document.getElementById("adm-accounts-list");
        const visibleUsers = isAdmin ? users : [uObj];
        accBox.innerHTML = visibleUsers.map(u => `
            <div class="adm-user-card">
                <div class="adm-user-head">
                    <div>
                        <span style="font-size:18px; margin-right:6px;">${u.avatar}</span>
                        <b>${u.name}</b> <span class="mono" style="font-size:11px; color:var(--text-muted);">(@${u.login} • ${u.role})</span>
                    </div>
                    <span class="mono" style="font-size:11px; color:var(--success);">${u.devices.length} устр.</span>
                </div>
                <div class="adm-dev-list">
                    ${u.devices.map(d => `
                        <div class="adm-dev-row">
                            <div>
                                <b>💻 ${d.name}</b>
                                <small class="mono">${d.ip} • ${d.status}</small>
                            </div>
                            ${isAdmin ? `<button class="mini-btn" style="color:var(--danger); border-color:var(--danger);" data-kick="${u.login}:${d.id}">Откл.</button>` : ""}
                        </div>
                    `).join("")}
                </div>
            </div>
        `).join("");

        accBox.querySelectorAll("[data-kick]").forEach(btn => {
            btn.onclick = () => {
                const [uLogin, dId] = btn.dataset.kick.split(":");
                const target = users.find(x => x.login === uLogin);
                if (target) {
                    target.devices = target.devices.filter(x => x.id !== dId);
                    window.BubenApp.Audio.playClick(300, 0.06);
                    logEvent(`Отключено устройство (${dId}) у @${uLogin}`);
                    save(); renderAdmin();
                }
            };
        });

        // Журнал аудита (виден Админу и Преподавателю; очистка — только Админу)
        const auditWrap = document.getElementById("adm-audit-wrap");
        const clearBtn = document.getElementById("btn-adm-clear-log");
        if (auditWrap) auditWrap.style.display = isExpert ? "block" : "none";
        if (clearBtn) clearBtn.style.display = isAdmin ? "inline-flex" : "none";

        const logBox = document.getElementById("adm-audit-list");
        logBox.innerHTML = auditLogs.length
            ? auditLogs.map(l => `<div class="audit-row"><span class="mono" style="color:var(--accent);">[${l.time}]</span> <b>${l.who}:</b> ${l.action}</div>`).join("")
            : `<div style="color:var(--text-muted); font-size:12px;">Событий пока нет.</div>`;
    }

    function authenticate(loginStr, passStr) {
        const l = (loginStr || "").trim().toLowerCase();
        const p = (passStr || "").trim();
        const found = users.find(u => u.login === l && u.pass === p);
        if (!found) return null;

        if (!found.devices.some(d => d.ip.includes("Текущее"))) {
            found.devices.unshift({ id: "cur_" + Date.now(), name: detectDevice(), ip: "127.0.0.1 (Текущее)", status: "Активно" });
        }
        currentUser = { login: found.login, name: found.name, role: found.role, avatar: found.avatar };
        window.BubenApp.Audio.playChime();
        logEvent("Авторизация в системе");
        save();
        renderAdmin();
        return currentUser;
    }

    function openModal() {
        const modal = document.getElementById("admin-modal");
        if (modal) {
            modal.classList.add("open");
            window.BubenApp.Audio.playModal(true);
            renderAdmin();
        }
    }

    function logout() {
        logEvent("Выход из аккаунта");
        currentUser = null;
        save();
        renderAdmin();
    }

    function init(onRoleChange) {
        onRoleChangeCb = onRoleChange || null;
        const modal = document.getElementById("admin-modal");
        document.getElementById("btn-open-admin").onclick = () => openModal();
        document.getElementById("btn-close-admin").onclick = () => {
            modal.classList.remove("open");
            window.BubenApp.Audio.playModal(false);
        };
        modal.addEventListener("click", e => {
            if (e.target === modal) {
                modal.classList.remove("open");
                window.BubenApp.Audio.playModal(false);
            }
        });

        const doModalLogin = () => {
            const l = document.getElementById("adm-login-inp").value;
            const p = document.getElementById("adm-pass-inp").value;
            const err = document.getElementById("adm-login-err");
            const u = authenticate(l, p);
            if (!u) {
                err.innerText = window.BubenApp.I18n ? window.BubenApp.I18n.t("adm_err") : "Неверный логин или пароль. Доступ запрещён.";
                window.BubenApp.Audio.playError();
                return;
            }
            err.innerText = "";
            document.getElementById("adm-login-inp").value = "";
            document.getElementById("adm-pass-inp").value = "";
            modal.classList.remove("open");
        };
        document.getElementById("btn-admin-login").onclick = doModalLogin;
        ["adm-login-inp", "adm-pass-inp"].forEach(id => {
            const inp = document.getElementById(id);
            if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") doModalLogin(); });
        });

        document.getElementById("btn-admin-logout").onclick = () => {
            window.BubenApp.Audio.playModal(false);
            logout();
        };

        // Добавление нового пользователя (только Admin)
        const addBtn = document.getElementById("btn-adm-add-user");
        if (addBtn) {
            addBtn.onclick = () => {
                if (getRole() !== "admin") return;
                const nl = document.getElementById("new-u-login").value.trim().toLowerCase();
                const np = document.getElementById("new-u-pass").value.trim();
                const nn = document.getElementById("new-u-name").value.trim();
                const nr = document.getElementById("new-u-role").value;
                if (!nl || !np || !nn || users.some(u => u.login === nl)) {
                    window.BubenApp.Audio.playError();
                    return;
                }
                users.push({ login: nl, pass: np, name: nn, role: nr, avatar: "🧭", devices: [] });
                document.getElementById("new-u-login").value = "";
                document.getElementById("new-u-pass").value = "";
                document.getElementById("new-u-name").value = "";
                window.BubenApp.Audio.playChime();
                logEvent(`Создан аккаунт @${nl} (${nr})`);
                save(); renderAdmin();
            };
        }

        document.getElementById("btn-adm-export-log").onclick = () => {
            const lines = auditLogs.map(l => `[${l.time}] ${l.who}: ${l.action}`).join("\n");
            const blob = new Blob([lines || "Журнал пуст"], { type: "text/plain;charset=utf-8" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "BubenUltra_Security_Audit.txt";
            a.click();
            window.BubenApp.Audio.playClick(740, 0.05);
        };

        const clearBtn = document.getElementById("btn-adm-clear-log");
        if (clearBtn) {
            clearBtn.onclick = () => {
                if (getRole() !== "admin") return;
                auditLogs = [];
                save(); renderAdmin();
                window.BubenApp.Audio.playClick(340, 0.06);
            };
        }

        syncRoleUI();
    }

    return { init, logEvent, authenticate, openModal, logout, getCurrentUser: () => currentUser, getRole };
})();
