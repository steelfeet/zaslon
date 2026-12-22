/* ==========================================================================
   ГЛАВНЫЙ КОНТРОЛЛЕР BUBEN-ULTRA INTERACTIVE APP (v4.0 GRAND LIQUID GLASS)
   ========================================================================== */
window.BubenApp = window.BubenApp || {};

(function (App) {
    const state = {
        theme: localStorage.getItem("buben_theme_v43") || "book",
        accent: localStorage.getItem("buben_accent") || "classic",
        compact: localStorage.getItem("buben_compact") === "true",
        highContrast: localStorage.getItem("buben_contrast") === "true",
        navMode: localStorage.getItem("buben_nav_mode") || "scroll",
        pageIdx: 0,
        blurPx: Number(localStorage.getItem("buben_blur") || 16),
        glass: localStorage.getItem("buben_glass") !== "false",
        anim: localStorage.getItem("buben_anim") !== "false",
        eco: localStorage.getItem("buben_eco") === "true",
        uiSound: localStorage.getItem("buben_uisound") !== "false",
        fontScale: Number(localStorage.getItem("buben_font") || 100),
        paused: false,
        powerPlugged: true,
        irConnected: true,
        fuseOk: true,
        gndConnected: false,
        batLevel: 96,
        pcbView: "normal",
        powerOn: false,
        uzOn: false,
        acOn: false,
        uzFreq: 24.8,
        power: 80,
        deviceAngle: 0,
        obstacleOn: false,
        dictPos: { x: 0.72, y: 0.50 },
        inUzCone: false,
        inAcZone: false,
        shadowed: false,
        dictDistM: 2.0,
        dictAngleDiff: 0,
        smoothSnr: 18.0,
        smoothW: 90.0,
        dictView: false,
        soundOn: false,
        micLive: false,
        physUz: true,
        physMicMode: "mems",
        physPower: 80,
        stepsDone: { 1: false, 2: false, 3: false, 4: false, 5: false },
        isPowered: function () { return this.fuseOk && this.powerOn; }
    };

    const glossaryData = [
        { t: "Ультразвук (УЗ)", d: "Упругие звуковые колебания частотой выше 20 кГц, не воспринимаемые ухом человека (в БУ-24/8М: 24–26 кГц)." },
        { t: "Интермодуляция", d: "Возникновение слышимых помех в нелинейном усилителе диктофона под воздействием мощного УЗ-сигнала." },
        { t: "УЗ-тень", d: "Зона за плотной преградой (папка, сумка, перегородка), куда не проникает направленный ультразвуковой пучок." },
        { t: "Баббл-шум (Речеподобная помеха)", d: "Многоголосый акустический шум в полосе 0.3–4.5 кГц, маскирующий речь и огибающий препятствия." },
        { t: "Разборчивость речи W (%)", d: "Доля правильно понятых слов. Норма надёжной защиты речевой информации — W < 15% (ГОСТ Р 50840-95)." },
        { t: "Отношение С/Ш (дБ)", d: "Разность уровней полезного речевого сигнала и маскирующей помехи в точке перехвата." },
        { t: "Диаграмма направленности (60°)", d: "Пространственный сектор, в котором уровень УЗ-давления достаточен для подавления диктофона." },
        { t: "Усилитель класса D", d: "Импульсный оконечный каскад с высоким КПД (>88%), раскачивающий 8 пьезоизлучателей до 120 дБ." }
    ];

    const advisorData = [
        {
            id: "meeting", title: "🏛️ Переговорная комната", sub: "Классический стол, 2–6 человек",
            mode: "УЗ 24 кГц (75–85%) + при риске «АКУСТ. ШУМ» (40%)",
            setup: "Установите «Бубен-Ультра» (БУ-24/8М) напротив собеседников в секторе 60°, уберите папки и ноутбуки с линии луча.",
            extra: "Обязательно проведите контрольную запись на смартфон (норма W < 15%)."
        },
        {
            id: "field", title: "🚗 Выездная встреча", sub: "Нет розетки 220 В, шумный фон",
            mode: "Автономный режим от встроенного Li-Ion АКБ (до 2 ч) • УЗ + ШУМ (80%)",
            setup: "Отключите адаптер DC 12 В (автопереход на АКБ), направьте матрицу на собеседника на дистанции 1–2 м.",
            extra: "Используйте выносной ИК-приёмник и пульт ДУ для незаметного включения."
        },
        {
            id: "vip", title: "🔐 Повышенная секретность", sub: "Диктофоны с УЗ-фильтром / в сумке",
            mode: "Комбинированный режим: УЗ 24 кГц (85%) + АКУСТ. ШУМ (80%)",
            setup: "Речеподобный баббл-шум (360°) огибает одежду и сумки, перекрывая «УЗ-тень».",
            extra: "Дополнительно отключите смартфоны или поместите их в акустический сейф."
        },
        {
            id: "phone", title: "☎️ Проводные линии АТС", sub: "Защита телефонных переговоров",
            mode: "«Бубен-Ультра» (акустика комнаты) + УЗТЛ («Гранит-8» / «Протей-Т»)",
            setup: "Подавитель диктофонов защищает речевой канал в комнате, а УЗТЛ блокирует ВЧ-навязывание в линии связи.",
            extra: "Проверьте клемму защитного заземления GND на задней панели."
        }
    ];

    function flashEl(el) {
        if (!el) return;
        el.classList.remove("flash");
        void el.offsetWidth;
        el.classList.add("flash");
        setTimeout(() => el.classList.remove("flash"), 360);
    }

    function applyTheme(t) {
        state.theme = t;
        localStorage.setItem("buben_theme_v43", t);
        const lbl = document.getElementById("sb-theme-label");
        if (lbl) lbl.innerText = t === "book" ? "Старинная книжная" : (t === "light" ? "Светлая" : "Тёмная");
        document.documentElement.setAttribute("data-theme", t);
        document.querySelectorAll("[data-set-theme]").forEach(b => {
            b.classList.toggle("active", b.dataset.setTheme === t);
        });
    }

    function applySettings() {
        document.body.classList.toggle("eco-mode", state.eco);
        document.body.classList.toggle("no-glass", !state.glass || state.eco);
        document.body.classList.toggle("no-anim", !state.anim || state.eco);
        document.body.classList.toggle("compact-mode", state.compact);
        document.body.classList.toggle("high-contrast", state.highContrast);
        document.documentElement.setAttribute("data-accent", state.accent);
        localStorage.setItem("buben_accent", state.accent);
        localStorage.setItem("buben_compact", String(state.compact));
        localStorage.setItem("buben_contrast", String(state.highContrast));
        document.documentElement.style.fontSize = `${(state.fontScale / 100) * 16}px`;
        document.documentElement.style.setProperty("--glass-blur", (state.glass && !state.eco) ? `${state.blurPx}px` : "0px");
        localStorage.setItem("buben_blur", String(state.blurPx));
        App.Audio.setUiSounds(state.uiSound);

        localStorage.setItem("buben_glass", String(state.glass));
        localStorage.setItem("buben_anim", String(state.anim));
        localStorage.setItem("buben_eco", String(state.eco));
        localStorage.setItem("buben_font", String(state.fontScale));
    }

    function updateOverallProgress() {
        const stepsCount = Object.values(state.stepsDone).filter(Boolean).length;
        const toChecks = document.querySelectorAll(".to-check input:checked").length;
        const quizDone = Number(localStorage.getItem("buben_best_score_v535") || 0) > 0 ? 1 : 0;
        const pct = Math.min(100, Math.round(((stepsCount + toChecks + quizDone * 2) / 11) * 100));
        const fill = document.getElementById("overall-fill");
        const txt = document.getElementById("overall-pct");
        if (fill) fill.style.width = `${pct}%`;
        if (txt) txt.innerText = `${pct}%`;
        const sbFill = document.getElementById("sb-prog-fill");
        const sbTxt = document.getElementById("sb-prog-pct");
        if (sbFill) sbFill.style.width = `${pct}%`;
        if (sbTxt) sbTxt.innerText = `${pct}%`;
    }

    function showPart(partId, el) {
        const info = App.Parts[partId];
        if (!info) return;
        document.querySelectorAll(".selected-part").forEach(n => n.classList.remove("selected-part"));
        if (el) el.classList.add("selected-part");
        document.getElementById("insp-tag").innerText = info.tag;
        document.getElementById("insp-title").innerText = info.title;
        document.getElementById("insp-desc").innerText = info.desc;
    }

    function syncAll() {
        const powered = state.isPowered();

        document.getElementById("buben-chassis").classList.toggle("powered-on", powered);
        document.getElementById("pcb-ctrl").classList.toggle("live", powered);
        document.getElementById("pcb-bat").classList.toggle("live", powered && !state.powerPlugged);
        document.getElementById("pcb-uz").classList.toggle("live", powered && state.uzOn);
        document.getElementById("pcb-dsp").classList.toggle("live", powered && state.acOn);
        document.getElementById("pcb-amp").classList.toggle("live", powered && (state.uzOn || state.acOn));

        document.getElementById("port-dc").classList.toggle("connected", state.powerPlugged);
        document.getElementById("port-dc-st").innerText = state.powerPlugged ? "Сеть 12 В (клик)" : "От АКБ (клик)";
        document.getElementById("port-ir").classList.toggle("connected", state.irConnected);
        document.getElementById("port-ir-st").innerText = state.irConnected ? "ПДУ активен" : "Отключён";
        const fuseEl = document.getElementById("port-fuse");
        fuseEl.classList.toggle("connected", state.fuseOk);
        fuseEl.classList.toggle("fault", !state.fuseOk);
        document.getElementById("port-fuse-st").innerText = state.fuseOk ? "Исправен (2 А)" : "ПЕРЕГОРЕЛ!";

        const oled = document.getElementById("mini-oled");
        if (!state.fuseOk) {
            oled.className = "oled-mini mono err";
            oled.innerHTML = "<span>АВАРИЯ: ПРЕДОХРАНИТЕЛЬ 2А</span><span>0.0 В</span>";
        } else if (!powered) {
            oled.className = "oled-mini mono off";
            oled.innerHTML = `<span>ОЖИДАНИЕ (${state.powerPlugged ? "DC 12В" : "АКБ 96%"})</span><span>OFF</span>`;
        } else {
            oled.className = "oled-mini mono";
            const srcTxt = state.powerPlugged ? "DC 12.0В" : "АКБ 96%";
            const modeTxt = (state.uzOn && state.acOn) ? "УЗ+ШУМ" : (state.uzOn ? `УЗ ${state.uzFreq}кГц` : (state.acOn ? "ШУМ" : "ГОТОВ"));
            oled.innerHTML = `<span>${srcTxt} • ${modeTxt}</span><span>${state.power}%</span>`;
        }

        document.getElementById("led-pwr").className = "led" + (powered ? " green" : "");
        document.getElementById("led-uz").className = "led" + (powered && state.uzOn ? " cyan" : "");
        document.getElementById("led-ac").className = "led" + (powered && state.acOn ? " amber" : "");
        document.getElementById("led-err").className = "led" + (!state.fuseOk ? " red" : "");

        document.getElementById("uz-matrix").classList.toggle("emitting", powered && state.uzOn);
        document.getElementById("speaker-grille").classList.toggle("emitting", powered && state.acOn);

        const bPwr = document.getElementById("btn-hw-pwr");
        bPwr.classList.toggle("active-green", powered);
        bPwr.innerText = powered ? "⏻ ПИТАНИЕ: ВКЛ" : "⏻ ПИТАНИЕ: ВЫКЛ";

        const bUz = document.getElementById("btn-hw-uz");
        bUz.disabled = !powered;
        bUz.classList.toggle("active-cyan", powered && state.uzOn);
        bUz.innerText = powered && state.uzOn ? "УЗ 24 кГц: ВКЛ" : "УЗ 24 кГц: ВЫКЛ";

        const bAc = document.getElementById("btn-hw-ac");
        bAc.disabled = !powered;
        bAc.classList.toggle("active-amber", powered && state.acOn);
        bAc.innerText = powered && state.acOn ? "АКУСТ. ШУМ: ВКЛ" : "АКУСТ. ШУМ: ВЫКЛ";

        document.getElementById("btn-ir-remote").disabled = !state.irConnected;
        document.getElementById("btn-ir-remote").innerText = state.irConnected ? "📡 Пульт ДУ: Вкл/Выкл" : "Пульт ДУ (нет ИК)";

        // Синхронизация ползунков и числовых полей
        const pRange = document.getElementById("hw-power-range");
        const pNum = document.getElementById("hw-power-num");
        if (pRange) pRange.value = state.power;
        if (pNum && document.activeElement !== pNum) pNum.value = state.power;

        const aRange = document.getElementById("angle-range");
        const aNum = document.getElementById("angle-num");
        if (aRange) aRange.value = state.deviceAngle;
        if (aNum && document.activeElement !== aNum) aNum.value = state.deviceAngle;

        // Единая синхронизация Раздела 03 (Физика УЗ) с Разделами 01 и 02
        state.physUz = powered && state.uzOn;
        state.physPower = state.power;
        const bPhysSync = document.getElementById("btn-phys-uz");
        const rPhysSync = document.getElementById("phys-power-range");
        const nPhysSync = document.getElementById("phys-power-num");
        if (bPhysSync) {
            bPhysSync.classList.toggle("active-cyan", state.physUz);
            bPhysSync.innerText = !state.fuseOk ? "⚡ АВАРИЯ ПРЕД. 2 А" : (state.physUz ? "УЗ-помеха 24 кГц: ВКЛ" : "УЗ-помеха 24 кГц: ВЫКЛ");
        }
        if (rPhysSync) rPhysSync.value = String(Math.min(100, state.power));
        if (nPhysSync && document.activeElement !== nPhysSync) nPhysSync.value = String(Math.min(100, state.power));

        if (powered) state.stepsDone[1] = true;
        if (powered && state.uzOn) state.stepsDone[2] = true;
        if (powered && state.acOn) state.stepsDone[3] = true;
        if (state.deviceAngle !== 0 || state.obstacleOn) state.stepsDone[4] = true;
        if (powered && state.soundOn) state.stepsDone[5] = true;

        for (let i = 1; i <= 5; i++) {
            const el = document.getElementById(`step-${i}`);
            if (el) el.classList.toggle("done", state.stepsDone[i]);
        }
        updateOverallProgress();

        // Синхронизация мини-пульта и статус-бейджа в боковом меню (v6.0)
        const sbPill = document.getElementById("sb-live-pill");
        const sbLiveTxt = document.getElementById("sb-live-txt");
        const sbPwrBtn = document.getElementById("sb-btn-pwr");
        const sbTelePwr = document.getElementById("sb-tele-pwr");
        const sbTeleMode = document.getElementById("sb-tele-mode");
        if (sbPill && sbLiveTxt) {
            sbPill.className = "sb-live-pill mono" + (!state.fuseOk ? " err" : (powered ? " on" : ""));
            sbLiveTxt.innerText = !state.fuseOk ? "БУ-24/8М • АВАРИЯ" : (powered ? `БУ-24/8М • ВКЛ (${state.power}%)` : "БУ-24/8М • ВЫКЛ");
        }
        if (sbPwrBtn) {
            sbPwrBtn.classList.toggle("active-green", powered);
            sbPwrBtn.innerText = powered ? "⏻ Питание: ВКЛ" : "⏻ Питание: ВЫКЛ";
        }
        const sbUzBtn = document.getElementById("sb-btn-uz");
        const sbAcBtn = document.getElementById("sb-btn-ac");
        if (sbUzBtn) { sbUzBtn.disabled = !powered; sbUzBtn.classList.toggle("active-cyan", powered && state.uzOn); }
        if (sbAcBtn) { sbAcBtn.disabled = !powered; sbAcBtn.classList.toggle("active-amber", powered && state.acOn); }
        if (sbTelePwr) sbTelePwr.innerText = `${state.power}%`;
        if (sbTeleMode) {
            sbTeleMode.innerText = !powered ? "OFF" : ((state.uzOn && state.acOn) ? "УЗ+ШУМ" : (state.uzOn ? "УЗ 24кГц" : (state.acOn ? "ШУМ" : "ГОТОВ")));
        }

        // Синхронизация улучшенной Задней панели и платы PCB (v7.8)
        const portGnd = document.getElementById("port-gnd");
        const portGndSt = document.getElementById("port-gnd-st");
        if (portGnd) portGnd.classList.toggle("connected", state.gndConnected);
        if (portGndSt) portGndSt.innerText = state.gndConnected ? "Подкл. (0.4 Ом)" : "Отключено";

        const rmVolt = document.getElementById("rm-volt");
        const rmAmp = document.getElementById("rm-amp");
        const rmGnd = document.getElementById("rm-gnd");
        const rmBat = document.getElementById("rm-bat");
        const loadAmp = !powered ? 0 : (0.18 + (state.uzOn ? 0.95 * (state.power / 100) : 0) + (state.acOn ? 0.58 * (state.power / 100) : 0));
        if (rmVolt) {
            rmVolt.innerText = !state.fuseOk ? "0.0 В (АВАР)" : (state.powerPlugged ? "12.0 В" : `${(10.8 + state.batLevel * 0.015).toFixed(1)} В (АКБ)`);
            rmVolt.style.color = !state.fuseOk ? "#fb7185" : (state.powerPlugged ? "#34d399" : "#fbbf24");
        }
        if (rmAmp) rmAmp.innerText = `${loadAmp.toFixed(2)} А`;
        if (rmGnd) {
            rmGnd.innerText = state.gndConnected ? "0.4 Ом ✓" : "НЕТ";
            rmGnd.style.color = state.gndConnected ? "#34d399" : "#94a3b8";
        }
        if (rmBat) rmBat.innerText = `${Math.round(state.batLevel)}%`;

        // Живые шины PCB, SMD-светодиоды и расчёт температур для Тепловизора
        const pcbBoard = document.getElementById("pcb-board-el");
        const uzFreqLbl = document.getElementById("pcb-uz-freq-lbl");
        const busBadge = document.getElementById("pcb-bus-badge");
        if (uzFreqLbl) uzFreqLbl.innerText = `${state.uzFreq.toFixed(1)} кГц (Модуляция)`;
        if (pcbBoard) {
            pcbBoard.classList.toggle("bus-pwr-on", powered);
            pcbBoard.classList.toggle("bus-uz-on", powered && state.uzOn);
            pcbBoard.classList.toggle("bus-ac-on", powered && state.acOn);
            pcbBoard.classList.toggle("bus-fault", !state.fuseOk);
        }
        if (busBadge) {
            busBadge.innerText = !state.fuseOk ? "⚡ ОБРЫВ ШИНЫ +12В" : (!powered ? "ШИНЫ: ОЖИДАНИЕ" : (
                (state.uzOn && state.acOn) ? "ШИНЫ: 12В + УЗ + DSP" : (state.uzOn ? "ШИНЫ: 12В + УЗ 24кГц" : (state.acOn ? "ШИНЫ: 12В + DSP" : "ШИНА +12В АКТИВНА"))
            ));
            busBadge.className = "pcb-bus-badge mono" + (!state.fuseOk ? " err" : (powered ? " on" : ""));
        }

        const pwrK = state.power / 100;
        const temps = {
            ctrl: powered ? Math.round(31 + pwrK * 7) : 24,
            uz: (powered && state.uzOn) ? Math.round(34 + pwrK * 18) : (powered ? 27 : 24),
            dsp: (powered && state.acOn) ? Math.round(33 + pwrK * 15) : (powered ? 27 : 24),
            bat: (powered && !state.powerPlugged) ? Math.round(32 + pwrK * 11) : 23,
            amp: (powered && (state.uzOn || state.acOn)) ? Math.round(38 + pwrK * 28 + (state.uzOn && state.acOn ? 6 : 0)) : (powered ? 29 : 25)
        };
        Object.keys(temps).forEach(k => {
            const tEl = document.getElementById(`temp-${k}`);
            const chip = document.getElementById(`pcb-${k}`);
            if (tEl) tEl.innerText = `${temps[k]}°C`;
            if (chip) {
                chip.dataset.heat = temps[k] >= 54 ? "hot" : (temps[k] >= 38 ? "warm" : "cool");
            }
        });

        const batPctEl = document.getElementById("pcb-bat-pct");
        const batFillEl = document.getElementById("pcb-bat-fill");
        if (batPctEl) batPctEl.innerText = `${Math.round(state.batLevel)}%`;
        if (batFillEl) batFillEl.style.width = `${Math.round(state.batLevel)}%`;

        if (state.soundOn) {
            App.Audio.play(state);
        }
    }

    function syncTelemetry() {
        const powered = state.isPowered();
        const dist = Math.max(0.4, state.dictDistM || 2.0);
        const angleDeg = ((state.dictAngleDiff || 0) * 180) / Math.PI;
        const pwrNorm = state.power / 100;

        // Плавная физическая модель: затухание по дистанции 20*lg(r) + диаграмма направленности 60° + УЗ-тень
        const speechAtDict = 68 - 14 * Math.log10(dist);
        let jammerEff = 42; // фоновый шум комнаты

        if (powered) {
            let uzJam = 0;
            if (state.uzOn) {
                // Плавный спад УЗ-пучка по углу (максимум в 0°, спад к границам 30° и плавный хвост до 48°)
                const angFactor = angleDeg <= 26
                    ? Math.cos((angleDeg / 26) * (Math.PI / 4))
                    : Math.max(0, Math.cos(((angleDeg - 26) / 24) * (Math.PI / 2)) * 0.7);
                const shadowFactor = state.shadowed ? 0.14 : 1.0; // Папка ослабляет УЗ на ~86%
                const uzRaw = (58 + 30 * pwrNorm - 19 * Math.log10(dist)) * angFactor * shadowFactor;
                uzJam = Math.max(0, uzRaw);
            }
            let acJam = 0;
            if (state.acOn) {
                // Круговая речеподобная помеха (огибает преграды, плавно затухает с дистанцией)
                const acRaw = 54 + 27 * pwrNorm - 16 * Math.log10(dist);
                acJam = Math.max(0, acRaw);
            }
            if (uzJam > 0 && acJam > 0) {
                jammerEff = Math.max(uzJam, acJam) + 4.5; // суммарный эффект двух каналов
            } else {
                jammerEff = Math.max(42, uzJam, acJam);
            }
        }

        const targetSnr = Math.max(-24, Math.min(24, speechAtDict - jammerEff));
        // Плавная S-образная кривая словесной разборчивости W (%) по ГОСТ Р 50840-95
        const targetW = Math.max(2, Math.min(96, 100 / (1 + Math.exp(-(targetSnr + 3.5) * 0.24))));

        // Плавная интерполяция (экспоненциальное сглаживание без резких скачков)
        state.smoothSnr += (targetSnr - state.smoothSnr) * 0.16;
        state.smoothW += (targetW - state.smoothW) * 0.16;

        const snrVal = Math.round(state.smoothSnr * 10) / 10;
        const wPct = Math.round(state.smoothW);
        const sup = powered && wPct < 15;

        const pill = document.getElementById("scope-pill");
        if (pill) {
            if (!state.fuseOk) {
                pill.className = "status-pill pill-alert";
                pill.innerText = "⚡ АВАРИЯ: ПРЕД. 2 А";
            } else {
                pill.className = "status-pill " + (sup ? "pill-ok" : (powered && wPct < 45 ? "pill-info" : "pill-alert"));
                pill.innerText = sup ? "ДИКТОФОН ПОДАВЛЕН" : (powered ? (wPct < 45 ? "ЧАСТИЧНОЕ ПОДАВЛЕНИЕ" : "СЛАБОЕ ПОДАВЛЕНИЕ") : "ПРИБОР ВЫКЛЮЧЕН");
            }
        }

        const snrEl = document.getElementById("oled-snr");
        const wEl = document.getElementById("oled-w");
        const dEl = document.getElementById("oled-dist");
        if (snrEl) {
            snrEl.innerText = `${snrVal > 0 ? "+" : ""}${snrVal.toFixed(1)} дБ`;
            snrEl.className = "mono " + (snrVal <= -8 ? "ok" : (snrVal <= 2 ? "warn" : "alert"));
        }
        if (wEl) {
            wEl.innerText = `${wPct}%`;
            wEl.className = "mono " + (wPct < 15 ? "ok" : (wPct < 45 ? "warn" : "alert"));
        }
        if (dEl) dEl.innerText = `${dist.toFixed(2)} м`;
        const sbW = document.getElementById("sb-tele-w");
        const sbDist = document.getElementById("sb-tele-dist");
        if (sbW) sbW.innerText = `${wPct}%`;
        if (sbDist) sbDist.innerText = `${dist.toFixed(2)} м`;
        if (state.soundOn && App.Audio && App.Audio.update) {
            App.Audio.update(state);
        }
    }

    function togglePowerAction(el) {
        if (!state.fuseOk) {
            App.Audio.playClick(200, 0.12, true);
            showPart("port_fuse", document.getElementById("port-fuse"));
            syncAll();
        window.addEventListener("buben:quiz-finished", updateOverallProgress);
            return;
        }
        state.powerOn = !state.powerOn;
        if (!state.powerOn) { state.uzOn = false; state.acOn = false; }
        App.Audio.playClick(state.powerOn ? 780 : 340, 0.06, true);
        if (App.Admin) App.Admin.logEvent(`Питание БУ-24/8М: ${state.powerOn ? "ВКЛ" : "ВЫКЛ"}`);
        if (el) showPart("power_btn", el);
        syncAll();
    }

    function initDeviceUI() {
        const faces = ["front", "rear", "pcb"];
        faces.forEach(f => {
            document.getElementById(`btn-face-${f}`).onclick = () => {
                App.Audio.playClick(580, 0.04);
                faces.forEach(other => {
                    document.getElementById(`btn-face-${other}`).classList.toggle("active", other === f);
                    document.getElementById(`face-${other}`).classList.toggle("active", other === f);
                });
            };
        });

        document.querySelectorAll("[data-part]").forEach(el => {
            el.addEventListener("click", () => showPart(el.dataset.part, el));
        });

        document.getElementById("port-dc").onclick = () => { state.powerPlugged = !state.powerPlugged; App.Audio.playClick(540, 0.05); syncAll(); };
        document.getElementById("port-ir").onclick = () => { state.irConnected = !state.irConnected; App.Audio.playClick(600, 0.05); syncAll(); };
        document.getElementById("port-fuse").onclick = () => {
            state.fuseOk = !state.fuseOk;
            if (!state.fuseOk) { state.powerOn = false; state.uzOn = false; state.acOn = false; }
            App.Audio.playClick(state.fuseOk ? 700 : 220, 0.08, true);
            if (App.Admin) App.Admin.logEvent(`Предохранитель 2 А: ${state.fuseOk ? "исправен" : "АВАРИЯ"}`);
            syncAll();
        };

        const portGndEl = document.getElementById("port-gnd");
        if (portGndEl) {
            portGndEl.onclick = () => {
                state.gndConnected = !state.gndConnected;
                App.Audio.playClick(state.gndConnected ? 740 : 420, 0.05);
                if (App.Admin) App.Admin.logEvent(`Заземление GND: ${state.gndConnected ? "подключено" : "отключено"}`);
                syncAll();
            };
        }

        // Режимы платы PCB: Схема / Тепловизор / Щуп мультиметра
        const pcbBoardEl = document.getElementById("pcb-board-el");
        const probeOut = document.getElementById("pcb-probe-readout");
        const probeIc = document.getElementById("pcb-probe-ic");
        document.querySelectorAll("[data-pcb-view]").forEach(btn => {
            btn.onclick = () => {
                state.pcbView = btn.dataset.pcbView;
                App.Audio.playClick(660, 0.045);
                document.querySelectorAll("[data-pcb-view]").forEach(b => b.classList.toggle("active", b === btn));
                if (pcbBoardEl) {
                    pcbBoardEl.classList.toggle("view-thermal", state.pcbView === "thermal");
                    pcbBoardEl.classList.toggle("view-probe", state.pcbView === "probe");
                }
                if (probeOut && probeIc) {
                    if (state.pcbView === "thermal") {
                        probeIc.innerText = "🌡️";
                        probeOut.innerText = "Тепловизор FLIR активен: включите каналы УЗ/ШУМ и регулируйте мощность, чтобы наблюдать нагрев каскадов (°C)";
                    } else if (state.pcbView === "probe") {
                        probeIc.innerText = "⚡";
                        probeOut.innerText = "Режим щупа мультиметра: кликните по контрольным точкам TP1–TP4 на плате для замера напряжения и частоты";
                    } else {
                        probeIc.innerText = "🔬";
                        probeOut.innerText = "Режим принципиальной схемы: медные шины подсвечиваются при прохождении питания, УЗ-сигнала и DSP";
                    }
                }
            };
        });

        // Замеры по контрольным точкам TP1–TP4
        document.querySelectorAll("[data-tp]").forEach(tp => {
            tp.onclick = (e) => {
                e.stopPropagation();
                const id = tp.dataset.tp;
                const powered = state.isPowered();
                App.Audio.playClick(920, 0.05);
                showPart(tp.dataset.part, tp);
                if (!probeOut) return;
                if (id === "tp1") {
                    const v = !state.fuseOk ? "0.00 В (ОБРЫВ ПРЕД. 2 А!)" : (state.powerPlugged ? "12.02 В (DC Сеть)" : `${(10.8 + state.batLevel * 0.015).toFixed(2)} В (Li-Ion АКБ)`);
                    probeOut.innerText = `TP1 [Вход питания]: ${v}`;
                } else if (id === "tp2") {
                    probeOut.innerText = `TP2 [Шина MCU/DSP]: ${powered ? "3.30 В • Пульсации 6 мВ (НОРМА)" : "0.00 В (Прибор выключен)"}`;
                } else if (id === "tp3") {
                    probeOut.innerText = `TP3 [Синтезатор УЗ]: ${(powered && state.uzOn) ? `${state.uzFreq.toFixed(1)} кГц • 2.40 В p-p (АКТИВНО)` : "0.0 кГц • 0.00 В (Канал УЗ выкл.)"}`;
                } else if (id === "tp4") {
                    const vOut = (powered && (state.uzOn || state.acOn)) ? `${(4.5 + state.power * 0.14).toFixed(1)} В RMS • До 120 дБ` : "0.0 В (Выход в ожидании)";
                    probeOut.innerText = `TP4 [Выход Усилителя D]: ${vOut}`;
                }
            };
        });

        // Плавная имитация разряда/заряда Li-Ion АКБ
        setInterval(() => {
            if (state.isPowered() && !state.powerPlugged) {
                state.batLevel = Math.max(12, state.batLevel - 0.15);
                const rmBat = document.getElementById("rm-bat");
                const bPct = document.getElementById("pcb-bat-pct");
                const bFill = document.getElementById("pcb-bat-fill");
                if (rmBat) rmBat.innerText = `${Math.round(state.batLevel)}%`;
                if (bPct) bPct.innerText = `${Math.round(state.batLevel)}%`;
                if (bFill) bFill.style.width = `${Math.round(state.batLevel)}%`;
            } else if (state.powerPlugged && state.batLevel < 100) {
                state.batLevel = Math.min(100, state.batLevel + 0.25);
            }
        }, 3000);

        document.getElementById("btn-hw-pwr").onclick = (e) => togglePowerAction(e.currentTarget);
        document.getElementById("btn-ir-remote").onclick = () => {
            const irLed = document.getElementById("ir-rx-led");
            if (irLed) {
                irLed.classList.add("rx-blink");
                setTimeout(() => irLed.classList.remove("rx-blink"), 420);
            }
            togglePowerAction(document.getElementById("btn-hw-pwr"));
        };

        document.getElementById("btn-hw-uz").onclick = () => { if (!state.isPowered()) return; state.uzOn = !state.uzOn; App.Audio.playClick(860, 0.05); syncAll(); };
        document.getElementById("btn-hw-ac").onclick = () => { if (!state.isPowered()) return; state.acOn = !state.acOn; App.Audio.playClick(680, 0.05); syncAll(); };

        // Мощность: ползунок + прямой числовой ввод с подсветкой
        const pRange = document.getElementById("hw-power-range");
        const pNum = document.getElementById("hw-power-num");
        pRange.oninput = (e) => { state.power = Number(e.target.value); pNum.value = state.power; flashEl(pNum); syncAll(); };
        pNum.oninput = (e) => {
            let v = Number(e.target.value);
            if (Number.isNaN(v)) return;
            v = Math.max(10, Math.min(100, v));
            state.power = v; pRange.value = v;
            flashEl(pNum); App.Audio.playClick(620 + v * 2, 0.03); syncAll();
        };

        // Поворот корпуса: ползунок + прямой числовой ввод с подсветкой
        const aRange = document.getElementById("angle-range");
        const aNum = document.getElementById("angle-num");
        aRange.oninput = (e) => { state.deviceAngle = Number(e.target.value); aNum.value = state.deviceAngle; flashEl(aNum); syncAll(); };
        aNum.oninput = (e) => {
            let v = Number(e.target.value);
            if (Number.isNaN(v)) return;
            v = Math.max(-90, Math.min(90, v));
            state.deviceAngle = v; aRange.value = v;
            flashEl(aNum); App.Audio.playClick(540 + v, 0.03); syncAll();
        };

        document.getElementById("btn-toggle-obs").onclick = (e) => {
            state.obstacleOn = !state.obstacleOn;
            App.Audio.playClick(500, 0.05);
            e.target.classList.toggle("active-amber", state.obstacleOn);
            e.target.innerText = state.obstacleOn ? "Преграда на столе: ВКЛ" : "Поставить преграду (папку)";
            syncAll();
        };

        document.getElementById("scen-1").onclick = () => {
            state.fuseOk = true; state.powerOn = true; state.uzOn = true; state.acOn = false;
            state.obstacleOn = false; state.deviceAngle = 0; state.dictPos = { x: 0.70, y: 0.50 };
            document.getElementById("btn-toggle-obs").classList.remove("active-amber");
            document.getElementById("btn-toggle-obs").innerText = "Поставить преграду (папку)";
            App.Audio.playClick(720, 0.05); syncAll();
        };
        document.getElementById("scen-2").onclick = () => {
            state.fuseOk = true; state.powerOn = true; state.uzOn = true; state.acOn = false;
            state.obstacleOn = true; state.deviceAngle = 0; state.dictPos = { x: 0.72, y: 0.50 };
            document.getElementById("btn-toggle-obs").classList.add("active-amber");
            document.getElementById("btn-toggle-obs").innerText = "Преграда на столе: ВКЛ";
            App.Audio.playClick(640, 0.05); syncAll();
        };
        document.getElementById("scen-3").onclick = () => {
            state.fuseOk = true; state.powerOn = true; state.uzOn = true; state.acOn = false;
            state.obstacleOn = false; state.deviceAngle = -45; state.dictPos = { x: 0.70, y: 0.72 };
            App.Audio.playClick(580, 0.05); syncAll();
        };
        document.getElementById("scen-4").onclick = () => {
            state.fuseOk = false; state.powerOn = false; state.uzOn = false; state.acOn = false;
            state.obstacleOn = false;
            document.getElementById("btn-toggle-obs").classList.remove("active-amber");
            document.getElementById("btn-toggle-obs").innerText = "Поставить преграду (папку)";
            App.Audio.playError();
            if (App.Admin) App.Admin.logEvent("Сценарий 4: Авария предохранителя 2 А");
            syncAll();
        };

        document.getElementById("btn-listen-mode").onclick = (e) => {
            state.dictView = !state.dictView;
            App.Audio.playClick(610, 0.04);
            e.target.innerText = state.dictView ? "Слух: Запись диктофона" : "Слух: Ухо человека";
            e.target.classList.toggle("active-red", state.dictView);
            syncAll();
        };
        document.getElementById("btn-listen-audio").onclick = (e) => {
            if (!state.isPowered()) { state.fuseOk = true; state.powerOn = true; state.uzOn = true; }
            state.soundOn = !state.soundOn;
            e.target.classList.toggle("active-green", state.soundOn);
            e.target.innerText = state.soundOn ? "Остановить звук" : "Контрольное прослушивание";
            if (!state.soundOn) App.Audio.stop();
            syncAll();
        };
        document.getElementById("btn-mic-live").onclick = async (e) => {
            const on = await App.Audio.toggleMic();
            state.micLive = on;
            e.target.classList.toggle("active", on);
            e.target.innerText = on ? "🎙️ Микрофон: ВКЛ" : "🎙️ Микрофон ПК";
        };
        document.getElementById("btn-pause-scope").onclick = (e) => {
            state.paused = !state.paused;
            App.Audio.playClick(520, 0.04);
            e.target.classList.toggle("active", state.paused);
            e.target.innerText = state.paused ? "▶ Продолжить" : "⏸ Пауза";
        };

        // Физика мембраны: ползунок + прямой числовой ввод
        const bPhysUz = document.getElementById("btn-phys-uz");
        const rPhysPwr = document.getElementById("phys-power-range");
        const nPhysPwr = document.getElementById("phys-power-num");
        bPhysUz.onclick = () => {
            if (!state.fuseOk) { App.Audio.playError(); return; }
            if (!state.powerOn) state.powerOn = true;
            state.uzOn = !state.uzOn;
            App.Audio.playClick(state.uzOn ? 820 : 480, 0.05);
            syncAll();
        };
        rPhysPwr.oninput = (e) => {
            state.power = Number(e.target.value);
            nPhysPwr.value = state.power;
            flashEl(nPhysPwr);
            syncAll();
        };
        nPhysPwr.oninput = (e) => {
            let v = Number(e.target.value);
            if (Number.isNaN(v)) return;
            v = Math.max(10, Math.min(100, v));
            state.power = v; rPhysPwr.value = v;
            flashEl(nPhysPwr); App.Audio.playClick(640 + v, 0.03);
            syncAll();
        };

        // Диагностика неисправностей
        const diagList = document.getElementById("diag-list");
        const renderDiag = (item) => {
            document.getElementById("diag-title").innerText = item.symptom;
            document.getElementById("diag-cause").innerText = item.cause;
            document.getElementById("diag-check").innerText = item.check;
            document.getElementById("diag-fix").innerText = item.fix;
        };
        App.Diagnostics.forEach((item, i) => {
            const btn = document.createElement("button");
            btn.className = "diag-btn" + (i === 0 ? " active" : "");
            btn.innerText = `${i + 1}. ${item.symptom}`;
            btn.onclick = () => {
                App.Audio.playClick(590, 0.04);
                diagList.querySelectorAll(".diag-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                renderDiag(item);
            };
            diagList.appendChild(btn);
        });
        renderDiag(App.Diagnostics[0]);

                // Интерактивный стенд сравнения типов диктофонов (Раздел 08)
        const recBench = [
            {
                id: "phone", name: "📱 Смартфон (MEMS-микрофон)",
                uzW: 6, acW: 11, bothW: 3,
                desc: "Современные смартфоны используют миниатюрные MEMS-микрофоны, которые крайне чувствительны к нелинейному детектированию УЗ 24 кГц.",
                rec: "Достаточно штатного УЗ-канала (75–80%) на дистанции до 2.5 м."
            },
            {
                id: "edic", name: "🎙️ Цифровой диктофон (Edic-Mini)",
                uzW: 12, acW: 14, bothW: 4,
                desc: "Профессиональные диктофоны имеют широкий динамический диапазон и высокую чувствительность, но не имеют аппаратного УЗ-барьера.",
                rec: "УЗ-канал 85% в секторе 60° + контроль отсутствия преград."
            },
            {
                id: "filtered", name: "🛡️ Диктофон с УЗ-фильтром",
                uzW: 68, acW: 12, bothW: 8,
                desc: "Специализированные устройства с входным ФНЧ отсекают ультразвук 24 кГц, поэтому один УЗ-канал их не подавляет (W ≈ 68%).",
                rec: "Обязательно включать комбинированный режим: УЗ 24 кГц + АКУСТ. ШУМ (баббл-шум)."
            },
            {
                id: "pocket", name: "🧥 Диктофон в кармане / сумке",
                uzW: 74, acW: 14, bothW: 9,
                desc: "Плотная ткань и кожа создают «УЗ-тень», отражая ультразвук. Акустическая речеподобная помеха огибает препятствие.",
                rec: "Включить канал «АКУСТ. ШУМ» (70–85%) для кругового перекрытия 360°."
            }
        ];
        const recGrid = document.getElementById("recorder-grid");
        if (recGrid) {
            const renderRec = (item) => {
                document.getElementById("rec-desc").innerText = item.desc;
                document.getElementById("rec-tip").innerText = item.rec;
                const setBar = (idBar, idVal, val) => {
                    const b = document.getElementById(idBar);
                    const v = document.getElementById(idVal);
                    if (b) {
                        b.style.width = `${val}%`;
                        b.style.background = val < 15 ? "var(--success)" : (val < 45 ? "var(--warning)" : "var(--danger)");
                    }
                    if (v) v.innerText = `W = ${val}% (${val < 15 ? "Подавлен" : "Утечка!"})`;
                };
                setBar("rec-bar-uz", "rec-val-uz", item.uzW);
                setBar("rec-bar-ac", "rec-val-ac", item.acW);
                setBar("rec-bar-both", "rec-val-both", item.bothW);
            };
            recBench.forEach((item, i) => {
                const btn = document.createElement("button");
                btn.className = "advisor-card" + (i === 0 ? " active" : "");
                btn.innerHTML = `<strong>${item.name}</strong><span>Нажмите для анализа</span>`;
                btn.onclick = () => {
                    App.Audio.playClick(660, 0.04);
                    recGrid.querySelectorAll(".advisor-card").forEach(c => c.classList.remove("active"));
                    btn.classList.add("active");
                    renderRec(item);
                };
                recGrid.appendChild(btn);
            });
            renderRec(recBench[0]);
        }

        // Интерактивный подборщик СЗИ (Раздел 07)
        const advGrid = document.getElementById("advisor-grid");
        const renderAdv = (item) => {
            document.getElementById("adv-mode").innerText = item.mode;
            document.getElementById("adv-setup").innerText = item.setup;
            document.getElementById("adv-extra").innerText = item.extra;
        };
        advisorData.forEach((item, i) => {
            const card = document.createElement("button");
            card.className = "advisor-card" + (i === 0 ? " active" : "");
            card.innerHTML = `<strong>${item.title}</strong><span>${item.sub}</span>`;
            card.onclick = () => {
                App.Audio.playClick(640, 0.04);
                advGrid.querySelectorAll(".advisor-card").forEach(c => c.classList.remove("active"));
                card.classList.add("active");
                renderAdv(item);
            };
            advGrid.appendChild(card);
        });
        renderAdv(advisorData[0]);

        // Drag & Drop диктофона
        const cPlace = document.getElementById("canvas-placement");
        let dragging = false;
        const moveDict = (clientX, clientY) => {
            const r = cPlace.getBoundingClientRect();
            state.dictPos.x = Math.max(0.10, Math.min(0.90, (clientX - r.left) / r.width));
            state.dictPos.y = Math.max(0.18, Math.min(0.80, (clientY - r.top) / r.height));
            if (state.soundOn && App.Audio.update) App.Audio.update(state);
        };
        cPlace.addEventListener("pointerdown", e => { dragging = true; moveDict(e.clientX, e.clientY); });
        window.addEventListener("pointermove", e => { if (dragging) moveDict(e.clientX, e.clientY); });
        window.addEventListener("pointerup", () => { dragging = false; });

        // Протокол лабораторной работы
        document.getElementById("btn-export-report").onclick = () => {
            App.Audio.playChime();
            const op = document.getElementById("rep-operator").value.trim() || "Оператор стенда";
            const room = document.getElementById("rep-room").value.trim() || "Переговорная №1";
            const notes = document.getElementById("rep-notes").value.trim() || "Замечаний нет. Норма W < 15% выполнена.";
            const best = localStorage.getItem("buben_best_score_v535") || "Не пройден";
            const text = [
                "ПРОТОКОЛ ЛАБОРАТОРНОЙ ПРОВЕРКИ ПОДАВИТЕЛЯ «БУБЕН-УЛЬТРА» (МОДЕЛЬ БУ-24/8М)",
                "==========================================================================",
                `Дата: ${new Date().toLocaleDateString("ru-RU")}`,
                `Оператор / Студент: ${op}`,
                `Помещение: ${room}`,
                `Текущая дистанция на стенде: ${state.dictDistM.toFixed(2)} м`,
                `Мощность излучения: ${state.power}%`,
                `Режимы: УЗ=${state.uzOn ? "ВКЛ" : "ВЫКЛ"}, АКУСТ.ШУМ=${state.acOn ? "ВКЛ" : "ВЫКЛ"}`,
                `Итоговый тест оператора: ${best}%`,
                "--------------------------------------------------------------------------",
                "ВЫВОДЫ И НАБЛЮДЕНИЯ:",
                notes
            ].join("\n");
            const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = "Protokol_Buben_Ultra_BU24_8M.txt";
            a.click();
            if (App.Admin) App.Admin.logEvent("Экспортирован протокол лабораторной проверки");
        };

        // Глоссарий с поиском
        const renderGlossary = (q) => {
            const box = document.getElementById("glossary-grid");
            if (!box) return;
            const term = (q || "").toLowerCase();
            const filtered = glossaryData.filter(g => g.t.toLowerCase().includes(term) || g.d.toLowerCase().includes(term));
            box.innerHTML = filtered.map(g => `<div class="gloss-item"><b>${g.t}</b><span>${g.d}</span></div>`).join("")
                || `<div style="color:var(--text-muted); font-size:13px;">Ничего не найдено.</div>`;
        };
        renderGlossary("");
        const gSearch = document.getElementById("glossary-search");
        if (gSearch) gSearch.addEventListener("input", e => renderGlossary(e.target.value));

        document.querySelectorAll(".to-check input").forEach(cb => cb.addEventListener("change", () => {
            App.Audio.playClick(700, 0.03);
            updateOverallProgress();
        }));
    }

    function initAppShell() {
        const splash = document.getElementById("splash-overlay");
        const cookieBanner = document.getElementById("cookie-banner");

        const enterMainApp = (openAdminAfter) => {
            const boot = document.getElementById("app-boot-overlay");
            const bFill = document.getElementById("boot-bar-fill");
            const bTxt = document.getElementById("boot-status-txt");
            splash.classList.add("hidden");
            App.Audio.playChime();

            if (boot && !state.eco) {
                boot.classList.add("show");
                if (bFill) bFill.style.width = "18%";
                if (bTxt) bTxt.innerText = "Инициализация ядра БУ-24/8М...";
                setTimeout(() => {
                    if (bFill) bFill.style.width = "64%";
                    if (bTxt) bTxt.innerText = "Калибровка УЗ-матрицы 24 кГц...";
                }, 180);
                setTimeout(() => {
                    if (bFill) bFill.style.width = "100%";
                    if (bTxt) bTxt.innerText = "Стенд готов к работе";
                }, 400);
                setTimeout(() => {
                    boot.classList.remove("show");
                    if (openAdminAfter && App.Admin) App.Admin.openModal();
                    if (!localStorage.getItem("buben_cookie_consent")) cookieBanner.classList.add("show");
                }, 640);
            } else {
                if (openAdminAfter && App.Admin) setTimeout(() => App.Admin.openModal(), 260);
                if (!localStorage.getItem("buben_cookie_consent")) setTimeout(() => cookieBanner.classList.add("show"), 450);
            }
        };

        // Показать активную сессию на приветственном экране, если уже выполнен вход
        const syncSplashSession = () => {
            const box = document.getElementById("splash-active-session");
            const u = App.Admin ? App.Admin.getCurrentUser() : null;
            if (box && u) {
                box.style.display = "block";
                box.innerText = `Активная сессия: ${u.avatar} ${u.name} (@${u.login})`;
            }
        };
        syncSplashSession();

        // Переключение вкладок на приветственном экране (Запуск / Вход Админа)
        document.querySelectorAll("[data-splash-tab]").forEach(btn => {
            btn.onclick = () => {
                const target = btn.dataset.splashTab;
                App.Audio.playClick(620, 0.04);
                document.querySelectorAll("[data-splash-tab]").forEach(b => b.classList.toggle("active", b === btn));
                document.getElementById("splash-panel-launch").classList.toggle("active", target === "launch");
                document.getElementById("splash-panel-login").classList.toggle("active", target === "login");
            };
        });

        document.getElementById("btn-enter-app").onclick = () => enterMainApp(false);

        // Вход в аккаунт прямо с приветственного экрана
        const doSplashLogin = () => {
            const l = document.getElementById("splash-login-inp").value;
            const p = document.getElementById("splash-pass-inp").value;
            const openAdm = document.getElementById("splash-open-admin-cb").checked;
            const err = document.getElementById("splash-login-err");
            const user = App.Admin ? App.Admin.authenticate(l, p) : null;
            if (!user) {
                err.innerText = "Неверный логин или пароль. Доступ запрещён.";
                App.Audio.playError();
                return;
            }
            err.innerText = "";
            enterMainApp(openAdm);
        };
        const btnSpLogin = document.getElementById("btn-splash-login");
        if (btnSpLogin) btnSpLogin.onclick = doSplashLogin;
        ["splash-login-inp", "splash-pass-inp"].forEach(id => {
            const inp = document.getElementById(id);
            if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") doSplashLogin(); });
        });

        document.getElementById("btn-cookie-all").onclick = () => {
            localStorage.setItem("buben_cookie_consent", "all");
            cookieBanner.classList.remove("show");
            App.Audio.playClick(740, 0.04);
        };
        document.getElementById("btn-cookie-ess").onclick = () => {
            localStorage.setItem("buben_cookie_consent", "essential");
            cookieBanner.classList.remove("show");
            App.Audio.playClick(540, 0.04);
        };

        document.querySelectorAll("[data-set-theme]").forEach(btn => {
            btn.onclick = () => {
                applyTheme(btn.dataset.setTheme);
                App.Audio.playClick(660, 0.04);
                if (App.Admin) App.Admin.logEvent(`Смена темы на «${btn.dataset.setTheme}»`);
            };
        });

        // Настройки
        const setModal = document.getElementById("settings-modal");
        document.getElementById("btn-open-settings").onclick = () => { setModal.classList.add("open"); App.Audio.playModal(true); };
        document.getElementById("btn-close-settings").onclick = () => { setModal.classList.remove("open"); App.Audio.playModal(false); };
        setModal.addEventListener("click", e => { if (e.target === setModal) setModal.classList.remove("open"); });

        const cbGlass = document.getElementById("set-glass");
        const cbAnim = document.getElementById("set-anim");
        const cbEco = document.getElementById("set-eco");
        const cbSound = document.getElementById("set-sound");
        const selFont = document.getElementById("set-font");

        cbGlass.checked = state.glass;
        cbAnim.checked = state.anim;
        cbEco.checked = state.eco;
        cbSound.checked = state.uiSound;
        selFont.value = String(state.fontScale);

        cbGlass.onchange = () => { state.glass = cbGlass.checked; applySettings(); };
        cbAnim.onchange = () => { state.anim = cbAnim.checked; applySettings(); };
        cbEco.onchange = () => { state.eco = cbEco.checked; const s = document.getElementById("sb-eco-cb"); if (s) s.checked = state.eco; applySettings(); };
        cbSound.onchange = () => { state.uiSound = cbSound.checked; const s = document.getElementById("sb-sound-cb"); if (s) s.checked = state.uiSound; applySettings(); };
        selFont.onchange = () => { state.fontScale = Number(selFont.value); applySettings(); };

        document.getElementById("btn-reset-progress").onclick = () => {
            localStorage.removeItem("buben_best_score_v535");
            state.stepsDone = { 1: false, 2: false, 3: false, 4: false, 5: false };
            document.querySelectorAll(".to-check input").forEach(c => { c.checked = false; });
            App.Audio.playClick(340, 0.06);
            syncAll();
        };

                // Боковое стеклянное меню (слева рядом с логотипом)
        const sidebar = document.getElementById("app-sidebar");
        const sbBack = document.getElementById("sidebar-backdrop");
        const toggleSidebar = (open) => {
            sidebar.classList.toggle("open", open);
            sbBack.classList.toggle("open", open);
            App.Audio.playClick(open ? 640 : 460, 0.04);
        };
        document.getElementById("btn-open-sidebar").onclick = () => toggleSidebar(true);
        document.getElementById("btn-close-sidebar").onclick = () => toggleSidebar(false);
        sbBack.onclick = () => toggleSidebar(false);
        sidebar.querySelectorAll("a, button.sidebar-link").forEach(el => {
            el.addEventListener("click", () => toggleSidebar(false));
        });
        document.getElementById("sb-open-settings").onclick = () => setModal.classList.add("open");
        document.getElementById("sb-open-admin").onclick = () => document.getElementById("btn-open-admin").click();

        // Переключение 3 вкладок внутри бокового меню (v6.0)
        document.querySelectorAll("[data-sb-tab]").forEach(btn => {
            btn.onclick = () => {
                const target = btn.dataset.sbTab;
                App.Audio.playClick(640, 0.035);
                document.querySelectorAll("[data-sb-tab]").forEach(b => b.classList.toggle("active", b === btn));
                ["nav", "ref", "ctrl"].forEach(k => {
                    const p = document.getElementById(`sb-panel-${k}`);
                    if (p) p.classList.toggle("active", k === target);
                });
            };
        });

        // Быстрый поиск внутри бокового меню (фильтрует разделы и карточки справочника)
        const sbSearch = document.getElementById("sb-search-inp");
        if (sbSearch) {
            sbSearch.addEventListener("input", () => {
                const q = sbSearch.value.trim().toLowerCase();
                document.querySelectorAll("#sb-nav-links .sidebar-link").forEach(a => {
                    a.style.display = (!q || a.innerText.toLowerCase().includes(q)) ? "flex" : "none";
                });
                document.querySelectorAll("#sb-panel-ref .sb-ref-card").forEach(card => {
                    const match = !q || card.innerText.toLowerCase().includes(q);
                    card.style.display = match ? "block" : "none";
                    if (q && match) card.open = true;
                });
            });
        }

        // Быстрый пульт внутри бокового меню (Питание, Эко, Звук)
        const sbPwr = document.getElementById("sb-btn-pwr");
        if (sbPwr) sbPwr.onclick = () => togglePowerAction(document.getElementById("btn-hw-pwr"));
        const sbUz = document.getElementById("sb-btn-uz");
        const sbAc = document.getElementById("sb-btn-ac");
        if (sbUz) sbUz.onclick = () => { if (!state.isPowered()) return; state.uzOn = !state.uzOn; App.Audio.playClick(860, 0.05); syncAll(); };
        if (sbAc) sbAc.onclick = () => { if (!state.isPowered()) return; state.acOn = !state.acOn; App.Audio.playClick(680, 0.05); syncAll(); };

        // Отдельное окно Справочника (#ref-modal)
        const refModal = document.getElementById("ref-modal");
        const btnOpenRef = document.getElementById("btn-open-ref-modal");
        const btnCloseRef = document.getElementById("btn-close-ref");
        if (btnOpenRef && refModal) {
            btnOpenRef.onclick = () => {
                toggleSidebar(false);
                refModal.classList.add("open");
                App.Audio.playModal(true);
            };
        }
        if (btnCloseRef && refModal) {
            btnCloseRef.onclick = () => { refModal.classList.remove("open"); App.Audio.playModal(false); };
            refModal.addEventListener("click", e => { if (e.target === refModal) { refModal.classList.remove("open"); App.Audio.playModal(false); } });
        }

        const sbEcoCb = document.getElementById("sb-eco-cb");
        const sbSoundCb = document.getElementById("sb-sound-cb");
        if (sbEcoCb) {
            sbEcoCb.checked = state.eco;
            sbEcoCb.onchange = () => {
                state.eco = sbEcoCb.checked;
                cbEco.checked = state.eco;
                applySettings();
            };
        }
        if (sbSoundCb) {
            sbSoundCb.checked = state.uiSound;
            sbSoundCb.onchange = () => {
                state.uiSound = sbSoundCb.checked;
                cbSound.checked = state.uiSound;
                applySettings();
            };
        }

        // Глобальные горячие клавиши оператора (Alt+M, Alt+P, Alt+T, Alt+S, Esc)
        window.addEventListener("keydown", e => {
            if (e.key === "Escape") {
                toggleSidebar(false);
                document.querySelectorAll(".modal-backdrop.open").forEach(m => m.classList.remove("open"));
                return;
            }
            if (!e.altKey) return;
            const k = e.key.toLowerCase();
            if (k === "m" || k === "ь") { e.preventDefault(); toggleSidebar(!sidebar.classList.contains("open")); }
            else if (k === "p" || k === "з") { e.preventDefault(); togglePowerAction(document.getElementById("btn-hw-pwr")); }
            else if (k === "t" || k === "е") { e.preventDefault(); if (App.Quiz) App.Quiz.open(); }
            else if (k === "s" || k === "ы") { e.preventDefault(); setModal.classList.toggle("open"); App.Audio.playModal(setModal.classList.contains("open")); }
        });

        // Ползунок интенсивности стекла (Blur)
        const blurRange = document.getElementById("set-blur-range");
        const blurVal = document.getElementById("set-blur-val");
        if (blurRange && blurVal) {
            blurRange.value = String(state.blurPx);
            blurVal.innerText = `${state.blurPx}px`;
            blurRange.oninput = (e) => {
                state.blurPx = Number(e.target.value);
                blurVal.innerText = `${state.blurPx}px`;
                applySettings();
            };
        }

                // Переключение языка (RU / EN)
        document.querySelectorAll("[data-set-lang]").forEach(btn => {
            btn.onclick = () => {
                if (App.I18n) App.I18n.apply(btn.dataset.setLang);
                App.Audio.playClick(680, 0.04);
                if (App.Admin) App.Admin.logEvent(`Язык интерфейса: ${btn.dataset.setLang.toUpperCase()}`);
            };
        });
        if (App.I18n) App.I18n.apply();

        // Глазок просмотра пароля (показать / скрыть)
        document.querySelectorAll("[data-toggle-pass]").forEach(btn => {
            btn.onclick = () => {
                const inp = document.getElementById(btn.dataset.togglePass);
                if (!inp) return;
                const isHidden = inp.type === "password";
                inp.type = isHidden ? "text" : "password";
                btn.innerText = isHidden ? "🙈" : "👁️";
                App.Audio.playClick(isHidden ? 720 : 520, 0.035);
            };
        });

        // Анимация печати, подсветка и мягкий звук ввода во всех текстовых полях
        document.querySelectorAll("input[type='text'], input[type='password'], textarea").forEach(inp => {
            inp.addEventListener("input", () => {
                if (!state.eco) {
                    inp.classList.remove("typing-pulse");
                    void inp.offsetWidth;
                    inp.classList.add("typing-pulse");
                    clearTimeout(inp._tPulse);
                    inp._tPulse = setTimeout(() => inp.classList.remove("typing-pulse"), 240);
                }
                App.Audio.playClick(600 + Math.random() * 140, 0.02);
            });
        });

        // Доп. фишки Админа: Симулятор сбоя и Системное объявление
        const btnFault = document.getElementById("btn-adm-fault");
        if (btnFault) {
            btnFault.onclick = () => {
                state.fuseOk = false; state.powerOn = false; state.uzOn = false; state.acOn = false;
                App.Audio.playError();
                if (App.Admin) App.Admin.logEvent("Симуляция аварии предохранителя (Admin)");
                syncAll();
            };
        }
        const btnBroad = document.getElementById("btn-adm-broadcast");
        if (btnBroad) {
            btnBroad.onclick = () => {
                const val = (document.getElementById("adm-broadcast-inp").value || "").trim();
                const banner = document.getElementById("admin-broadcast-banner");
                const txt = document.getElementById("admin-broadcast-text");
                if (val && banner && txt) {
                    txt.innerText = `📢 Администратор: ${val}`;
                    banner.style.display = "flex";
                    document.getElementById("adm-broadcast-inp").value = "";
                    App.Audio.playChime();
                    if (App.Admin) App.Admin.logEvent(`Объявление на стенде: «${val}»`);
                }
            };
        }

        // Выход на экран приветствия / блокировка приложения
        const lockApp = () => {
            App.Audio.playModal(false);
            syncSplashSession();
            splash.classList.remove("hidden");
        };
        const btnLock = document.getElementById("btn-lock-app");
        const sbLock = document.getElementById("sb-lock-app");
        if (btnLock) btnLock.onclick = lockApp;
        if (sbLock) sbLock.onclick = lockApp;

        // Эксклюзивный Инженерный Овердрайв Администратора (частота 22–28 кГц, Турбо 130%)
        const admFreqRange = document.getElementById("adm-freq-range");
        const admFreqVal = document.getElementById("adm-freq-val");
        if (admFreqRange && admFreqVal) {
            admFreqRange.oninput = (e) => {
                state.uzFreq = Number(e.target.value);
                admFreqVal.innerText = `${state.uzFreq.toFixed(1)} кГц`;
                syncAll();
            };
        }
        const btnTurbo = document.getElementById("btn-adm-turbo");
        if (btnTurbo) {
            btnTurbo.onclick = () => {
                const isTurbo = state.power > 100;
                state.power = isTurbo ? 80 : 130;
                const pRange = document.getElementById("hw-power-range");
                const pNum = document.getElementById("hw-power-num");
                if (pRange) { pRange.max = isTurbo ? "100" : "130"; pRange.value = String(state.power); }
                if (pNum) { pNum.max = isTurbo ? "100" : "130"; pNum.value = String(state.power); flashEl(pNum); }
                btnTurbo.classList.toggle("active", !isTurbo);
                App.Audio.playClick(isTurbo ? 560 : 940, 0.06);
                if (App.Admin) App.Admin.logEvent(`Инженерный режим: мощность ${state.power}%`);
                syncAll();
            };
        }
        const btnResetHw = document.getElementById("btn-adm-reset-hw");
        if (btnResetHw) {
            btnResetHw.onclick = () => {
                state.uzFreq = 24.8; state.power = 80; state.deviceAngle = 0; state.fuseOk = true;
                if (admFreqRange) admFreqRange.value = "24.8";
                if (admFreqVal) admFreqVal.innerText = "24.8 кГц";
                if (btnTurbo) btnTurbo.classList.remove("active");
                App.Audio.playChime();
                if (App.Admin) App.Admin.logEvent("Сброс параметров стенда (Admin)");
                syncAll();
            };
        }

        // Интерактивная подсветка за курсором мыши (Spotlight Hover)
        document.querySelectorAll(".glass-surface, .nav-tile").forEach(card => {
            card.addEventListener("pointermove", e => {
                if (state.eco) return;
                const r = card.getBoundingClientRect();
                card.style.setProperty("--mx", `${e.clientX - r.left}px`);
                card.style.setProperty("--my", `${e.clientY - r.top}px`);
            });
        });

        // Вкладки документации
        document.querySelectorAll(".ref-tab").forEach(tab => {
            tab.onclick = () => {
                App.Audio.playClick(620, 0.04);
                document.querySelectorAll(".ref-tab").forEach(t => t.classList.remove("active"));
                document.querySelectorAll(".ref-panel").forEach(p => p.classList.remove("active"));
                tab.classList.add("active");
                document.getElementById(tab.dataset.panel).classList.add("active");
            };
        });

        // Боковая навигация и активные пункты меню
        const dots = document.querySelectorAll(".rail-dot");
        const navLinks = document.querySelectorAll(".app-nav .nav-link");
        dots.forEach(d => {
            d.onclick = () => {
                App.Audio.playClick(650, 0.03);
                const target = document.getElementById(d.dataset.target);
                if (target) target.scrollIntoView({ behavior: "smooth" });
            };
        });

        const pillTxt = document.getElementById("bar-section-txt");
        const secObs = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (en.isIntersecting && state.navMode !== "paged") {
                    const id = en.target.id;
                    dots.forEach(d => {
                        const isAct = d.dataset.target === id;
                        d.classList.toggle("active", isAct);
                        if (isAct && pillTxt) pillTxt.innerText = d.dataset.label || "Buben-Ultra";
                    });
                    document.querySelectorAll("#sb-nav-links .sidebar-link").forEach(lnk => {
                        lnk.classList.toggle("active", lnk.dataset.sec === id);
                    });
                }
            });
        }, { threshold: 0.18 });
        dots.forEach(d => { const sec = document.getElementById(d.dataset.target); if (sec) secObs.observe(sec); });

        // Анимация появления блоков при скролле
        const revObs = new IntersectionObserver(entries => {
            entries.forEach(en => { if (en.isIntersecting) en.target.classList.add("visible"); });
        }, { threshold: 0.02, rootMargin: "0px 0px -20px 0px" });
        document.querySelectorAll(".reveal").forEach(el => revObs.observe(el));
        // Страховка: при быстром скролле или печати все видимые блоки гарантированно открываются
        window.addEventListener("scroll", () => {
            document.querySelectorAll(".reveal:not(.visible)").forEach(el => {
                if (el.getBoundingClientRect().top < window.innerHeight * 0.96) el.classList.add("visible");
            });
        }, { passive: true });

        // Плавная умная полоска скролла внутри верхней панели (через scaleX)
        const scrollFill = document.getElementById("bar-scroll-fill");
        let ticking = false;
        window.addEventListener("scroll", () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const docH = document.documentElement.scrollHeight - window.innerHeight;
                    const ratio = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
                    if (scrollFill && state.navMode !== "paged") scrollFill.style.transform = `scaleX(${ratio})`;
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    
    // =========================================================================
    // СИСТЕМА ПЕРЕКЛЮЧЕНИЯ РЕЖИМОВ НАВИГАЦИИ: ОБЫЧНЫЙ СКРОЛЛ vs ЛИСТАНИЕ ВБОК (v6.7)
    // =========================================================================
    let pageSections = [];
    const pageTitles = [
        "00 • Главная",
        "01 • Корпус и PCB",
        "02 • Диаграмма 60° и спектр",
        "03 • Физика УЗ",
        "04 • Калькулятор зоны",
        "05 • Диагностика",
        "06 • Протокол",
        "07 • Подборщик СЗИ",
        "08 • Тест диктофонов",
        "09 • ТТХ и ГОСТ"
    ];

    function renderPageState(direction) {
        if (!pageSections.length) return;
        const total = pageSections.length;
        state.pageIdx = Math.max(0, Math.min(total - 1, state.pageIdx));

        pageSections.forEach((sec, i) => {
            const isAct = i === state.pageIdx;
            sec.classList.toggle("page-active", isAct);
            sec.classList.remove("page-enter-next", "page-enter-prev");
            if (isAct) {
                sec.classList.add("visible");
                if (direction && !state.eco && state.anim) {
                    void sec.offsetWidth;
                    sec.classList.add(direction > 0 ? "page-enter-next" : "page-enter-prev");
                }
            }
        });

        const curId = pageSections[state.pageIdx].id;
        const numBadge = document.getElementById("page-num-badge");
        const titleLbl = document.getElementById("page-title-label");
        const btnPrev = document.getElementById("btn-page-prev");
        const btnNext = document.getElementById("btn-page-next");
        const pillTxt = document.getElementById("bar-section-txt");
        const scrollFill = document.getElementById("bar-scroll-fill");

        const pNum = String(state.pageIdx + 1).padStart(2, "0");
        const pTot = String(total).padStart(2, "0");
        if (numBadge) numBadge.innerText = `${pNum} / ${pTot}`;
        const locTitle = (App.I18n && App.I18n.getPageTitle) ? App.I18n.getPageTitle(state.pageIdx) : (pageTitles[state.pageIdx] || curId);
        if (titleLbl) titleLbl.innerText = locTitle;
        if (numBadge && direction) { numBadge.classList.remove("badge-pop"); void numBadge.offsetWidth; numBadge.classList.add("badge-pop"); }
        if (btnPrev) btnPrev.disabled = state.pageIdx === 0;
        if (btnNext) btnNext.disabled = state.pageIdx === total - 1;

        if (state.navMode === "paged") {
            if (pillTxt) pillTxt.innerText = locTitle;
            if (scrollFill) scrollFill.style.transform = `scaleX(${total > 1 ? state.pageIdx / (total - 1) : 1})`;
            document.querySelectorAll(".rail-dot").forEach(d => d.classList.toggle("active", d.dataset.target === curId));
            document.querySelectorAll("#sb-nav-links .sidebar-link").forEach(a => a.classList.toggle("active", a.dataset.sec === curId));
        }

        document.querySelectorAll("#page-nav-dots .pn-dot").forEach((dot, i) => {
            dot.classList.toggle("active", i === state.pageIdx);
        });
    }

    function goToPage(index, silent) {
        if (!pageSections.length) return;
        const clamped = Math.max(0, Math.min(pageSections.length - 1, index));
        const dir = clamped >= state.pageIdx ? 1 : -1;
        state.pageIdx = clamped;
        renderPageState(dir);
        if (!silent) App.Audio.playClick(dir > 0 ? 640 : 520, 0.045);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function goToSectionId(secId) {
        const idx = pageSections.findIndex(s => s.id === secId);
        if (idx === -1) return false;
        if (state.navMode === "paged") {
            goToPage(idx, false);
            return true;
        }
        return false;
    }

    function applyNavMode(mode, silent) {
        state.navMode = mode === "paged" ? "paged" : "scroll";
        localStorage.setItem("buben_nav_mode", state.navMode);
        document.body.classList.toggle("paged-mode", state.navMode === "paged");

        document.querySelectorAll("[data-set-navmode]").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.setNavmode === state.navMode);
        });
        const sbPaged = document.getElementById("sb-paged-cb");
        if (sbPaged) sbPaged.checked = state.navMode === "paged";

        if (state.navMode === "paged") {
            renderPageState(0);
            window.scrollTo({ top: 0, behavior: "instant" });
        } else {
            pageSections.forEach(s => s.classList.remove("page-active", "page-enter-next", "page-enter-prev"));
            const scrollFill = document.getElementById("bar-scroll-fill");
            if (scrollFill) {
                const docH = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
                scrollFill.style.transform = `scaleX(${ratio})`;
            }
        }
        if (!silent) {
            App.Audio.playClick(state.navMode === "paged" ? 720 : 560, 0.045);
            if (App.Admin) App.Admin.logEvent(`Режим навигации: ${state.navMode === "paged" ? "Листание вбок" : "Обычный скролл"}`);
        }
    }

    function initPagedNav() {
        pageSections = Array.from(document.querySelectorAll("main.page-wrap > section"));
        const dotsWrap = document.getElementById("page-nav-dots");
        if (dotsWrap) {
            dotsWrap.innerHTML = "";
            pageSections.forEach((sec, i) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "pn-dot" + (i === 0 ? " active" : "");
                dot.title = pageTitles[i] || sec.id;
                dot.onclick = () => goToPage(i, false);
                dotsWrap.appendChild(dot);
            });
        }

        const btnPrev = document.getElementById("btn-page-prev");
        const btnNext = document.getElementById("btn-page-next");
        if (btnPrev) btnPrev.onclick = () => goToPage(state.pageIdx - 1, false);
        if (btnNext) btnNext.onclick = () => goToPage(state.pageIdx + 1, false);

        document.querySelectorAll("[data-set-navmode]").forEach(btn => {
            btn.onclick = () => applyNavMode(btn.dataset.setNavmode, false);
        });
        const sbPaged = document.getElementById("sb-paged-cb");
        if (sbPaged) {
            sbPaged.checked = state.navMode === "paged";
            sbPaged.onchange = () => applyNavMode(sbPaged.checked ? "paged" : "scroll", false);
        }

        // Перехват всех якорных ссылок (#sec-...) в постраничном режиме
        document.querySelectorAll('a[href^="#sec-"]').forEach(a => {
            a.addEventListener("click", e => {
                if (state.navMode === "paged") {
                    const targetId = a.getAttribute("href").slice(1);
                    if (goToSectionId(targetId)) e.preventDefault();
                }
            });
        });

        // Перехват нажатий по боковым кружочкам side-rail
        document.querySelectorAll(".rail-dot").forEach(d => {
            d.addEventListener("click", () => {
                if (state.navMode === "paged") goToSectionId(d.dataset.target);
            });
        });

        // Клавиши стрелок ← и → на клавиатуре в режиме листания вбок
        window.addEventListener("keydown", e => {
            if (state.navMode !== "paged") return;
            const tag = (document.activeElement && document.activeElement.tagName) || "";
            if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
            if (document.querySelector(".modal-backdrop.open")) return;
            if (e.key === "ArrowRight") { e.preventDefault(); goToPage(state.pageIdx + 1, false); }
            else if (e.key === "ArrowLeft") { e.preventDefault(); goToPage(state.pageIdx - 1, false); }
        });

        applyNavMode(state.navMode, true);
    }

    
    // =========================================================================
    // v7.5: БЛОКИРОВКА СКРОЛЛА ПРИ ОТКРЫТЫХ ОКНАХ, СЕКУНДОМЕР, ЗАМЕТКИ, ЭКРАН, АКЦЕНТЫ
    // =========================================================================
    function initV75Features() {
        // 1. Надёжная блокировка прокрутки главной страницы при любой открытой модалке или боковом меню
        const syncScrollLock = () => {
            const anyOpen = !!document.querySelector(".modal-backdrop.open, #app-sidebar.open");
            document.body.classList.toggle("modal-open", anyOpen);
        };
        const lockObs = new MutationObserver(syncScrollLock);
        document.querySelectorAll(".modal-backdrop, #app-sidebar").forEach(el => {
            lockObs.observe(el, { attributes: true, attributeFilter: ["class"] });
        });
        syncScrollLock();

        // 2. Цветовые акценты, компактный режим, высокий контраст, экспорт JSON
        document.querySelectorAll("[data-set-accent]").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.setAccent === state.accent);
            btn.onclick = () => {
                state.accent = btn.dataset.setAccent;
                document.querySelectorAll("[data-set-accent]").forEach(b => b.classList.toggle("active", b === btn));
                applySettings();
                App.Audio.playClick(700, 0.04);
            };
        });
        const cbComp = document.getElementById("set-compact");
        const cbCont = document.getElementById("set-contrast");
        if (cbComp) { cbComp.checked = state.compact; cbComp.onchange = () => { state.compact = cbComp.checked; applySettings(); }; }
        if (cbCont) { cbCont.checked = state.highContrast; cbCont.onchange = () => { state.highContrast = cbCont.checked; applySettings(); }; }

        const btnExpCfg = document.getElementById("btn-export-config");
        if (btnExpCfg) {
            btnExpCfg.onclick = () => {
                const payload = {
                    app: "Buben-Ultra BU-24/8M PWA v8.0",
                    date: new Date().toISOString(),
                    theme: state.theme, accent: state.accent, navMode: state.navMode,
                    fontScale: state.fontScale, eco: state.eco,
                    notes: localStorage.getItem("buben_quick_notes") || "",
                    bestQuiz: localStorage.getItem("buben_best_score_v535") || "0"
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "BubenUltra_Config_v80.json";
                a.click();
                App.Audio.playChime();
            };
        }

        const sysDiag = document.getElementById("set-sys-diag");
        if (sysDiag) {
            const hasAudio = !!(window.AudioContext || window.webkitAudioContext);
            sysDiag.innerText = `PWA v8.0 • ${window.innerWidth}×${window.innerHeight} • WebAudio: ${hasAudio ? "OK" : "NO"} • Storage: OK`;
        }

        // 3. Полноэкранный режим из бокового меню (для проектора / защиты)
        const btnFs = document.getElementById("sb-btn-fullscreen");
        if (btnFs) {
            btnFs.onclick = () => {
                App.Audio.playClick(680, 0.04);
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
                } else {
                    document.exitFullscreen && document.exitFullscreen().catch(() => {});
                }
            };
        }

        // 4. Секундомер эксперимента в боковом меню
        const swDisp = document.getElementById("sb-sw-display");
        const swTog = document.getElementById("sb-sw-toggle");
        const swRes = document.getElementById("sb-sw-reset");
        let swTimer = null, swMs = 0, swStart = 0;
        const fmtSw = (ms) => {
            const mins = String(Math.floor(ms / 60000)).padStart(2, "0");
            const secs = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
            const dec = Math.floor((ms % 1000) / 100);
            return `${mins}:${secs}.${dec}`;
        };
        if (swTog && swRes && swDisp) {
            swTog.onclick = () => {
                App.Audio.playClick(swTimer ? 480 : 760, 0.04);
                if (swTimer) {
                    clearInterval(swTimer); swTimer = null;
                    swTog.innerText = "▶";
                } else {
                    swStart = Date.now() - swMs;
                    swTog.innerText = "⏸";
                    swTimer = setInterval(() => { swMs = Date.now() - swStart; swDisp.innerText = fmtSw(swMs); }, 100);
                }
            };
            swRes.onclick = () => {
                clearInterval(swTimer); swTimer = null; swMs = 0;
                swDisp.innerText = "00:00.0"; swTog.innerText = "▶";
                App.Audio.playClick(400, 0.04);
            };
        }

        // 5. Быстрые заметки оператора (автосохранение в localStorage)
        const qNotes = document.getElementById("sb-quick-notes");
        if (qNotes) {
            qNotes.value = localStorage.getItem("buben_quick_notes") || "";
            qNotes.addEventListener("input", () => {
                localStorage.setItem("buben_quick_notes", qNotes.value);
            });
        }

        // 6. Обновление заголовков страниц при смене языка RU/EN
        window.addEventListener("buben:lang-changed", () => {
            if (state.navMode === "paged") renderPageState(0);
        });

        // 7. v8.0: Выбор типа микрофона/усилителя в Разделе 03
        document.querySelectorAll("[data-phys-mic]").forEach(btn => {
            btn.onclick = () => {
                state.physMicMode = btn.dataset.physMic;
                document.querySelectorAll("[data-phys-mic]").forEach(b => b.classList.toggle("active", b === btn));
                App.Audio.playClick(680, 0.04);
            };
        });

        // 8. v8.0: Интерактивная кнопка «Устранить неисправность на стенде» (Раздел 05)
        const btnDiagFix = document.getElementById("btn-diag-apply-fix");
        const diagFixSt = document.getElementById("diag-fix-status");
        if (btnDiagFix && diagFixSt) {
            btnDiagFix.onclick = () => {
                state.fuseOk = true;
                state.powerOn = true;
                state.uzOn = true;
                state.acOn = true;
                state.irConnected = true;
                state.obstacleOn = false;
                state.power = 80;
                state.deviceAngle = 0;
                App.Audio.playChime();
                syncAll();
                diagFixSt.innerText = "✓ Исправлено! Стенд переведён в штатный режим.";
                setTimeout(() => { diagFixSt.innerText = ""; }, 3500);
            };
        }

        // 9. v8.0: Таблица живых замеров в Протоколе (Раздел 06)
        const protoSnaps = [];
        const protoList = document.getElementById("proto-log-list");
        const btnSnap = document.getElementById("btn-proto-snap");
        const btnClrSnap = document.getElementById("btn-proto-clear");
        const renderSnaps = () => {
            if (!protoList) return;
            protoList.innerHTML = protoSnaps.length
                ? protoSnaps.map((s, i) => `<div>#${i + 1} [${s.time}] r=${s.dist}м • С/Ш=${s.snr}дБ • W=${s.w}% • ${s.mode}</div>`).join("")
                : "Замеров пока нет — нажмите «➕ Снять замер», чтобы зафиксировать текущие С/Ш и W% со стенда.";
        };
        if (btnSnap) {
            btnSnap.onclick = () => {
                const mode = !state.isPowered() ? "ВЫКЛ" : ((state.uzOn && state.acOn) ? "УЗ+ШУМ" : (state.uzOn ? "УЗ" : (state.acOn ? "ШУМ" : "ГОТОВ")));
                protoSnaps.push({
                    time: new Date().toLocaleTimeString("ru-RU"),
                    dist: state.dictDistM.toFixed(2),
                    snr: state.smoothSnr.toFixed(1),
                    w: Math.round(state.smoothW),
                    mode
                });
                App.Audio.playClick(760, 0.045);
                renderSnaps();
            };
        }
        if (btnClrSnap) {
            btnClrSnap.onclick = () => { protoSnaps.length = 0; App.Audio.playClick(380, 0.04); renderSnaps(); };
        }

        // 10. v8.0: Кнопка «Применить режим на 2D-стенде» в Подборщике СЗИ (Раздел 07)
        const btnAdvApply = document.getElementById("btn-adv-apply");
        const advStatus = document.getElementById("adv-apply-status");
        if (btnAdvApply && advStatus) {
            btnAdvApply.onclick = () => {
                const activeCard = document.querySelector("#advisor-grid .advisor-card.active");
                const txt = activeCard ? activeCard.innerText : "";
                state.fuseOk = true; state.powerOn = true; state.uzOn = true;
                if (txt.includes("Выездная")) { state.powerPlugged = false; state.acOn = true; state.power = 80; }
                else if (txt.includes("секретность")) { state.powerPlugged = true; state.acOn = true; state.power = 85; }
                else if (txt.includes("АТС")) { state.powerPlugged = true; state.gndConnected = true; state.acOn = false; state.power = 80; }
                else { state.powerPlugged = true; state.acOn = false; state.power = 80; }
                App.Audio.playChime();
                syncAll();
                advStatus.innerText = "✓ Режим активирован на 2D-стенде!";
                setTimeout(() => { advStatus.innerText = ""; }, 3200);
            };
        }

        // 11. v8.0: Ползунок дистанции в Стенде диктофонов (Раздел 08)
        const recRange = document.getElementById("rec-dist-range");
        const recDistVal = document.getElementById("rec-dist-val");
        if (recRange && recDistVal) {
            recRange.oninput = () => {
                const d = Number(recRange.value);
                recDistVal.innerText = `${d.toFixed(1)} м`;
                const factor = Math.max(0.5, Math.min(2.2, d / 1.5));
                const activeRec = document.querySelector("#recorder-grid .advisor-card.active");
                if (activeRec) activeRec.click();
                ["rec-bar-uz", "rec-bar-ac", "rec-bar-both"].forEach(id => {
                    const b = document.getElementById(id);
                    const v = document.getElementById(id.replace("bar", "val"));
                    if (b && v) {
                        const baseW = parseInt(b.style.width, 10) || 10;
                        const adj = Math.max(2, Math.min(96, Math.round(baseW * factor)));
                        b.style.width = `${adj}%`;
                        b.style.background = adj < 15 ? "var(--success)" : (adj < 45 ? "var(--warning)" : "var(--danger)");
                        v.innerText = `W = ${adj}% (${adj < 15 ? "Подавлен" : "Утечка!"})`;
                    }
                });
            };
        }

        // 12. v8.0: Индикатор готовности ТО (Раздел 09)
        const syncToReady = () => {
            const cbs = document.querySelectorAll(".to-check input");
            const checked = document.querySelectorAll(".to-check input:checked").length;
            const badge = document.getElementById("to-ready-badge");
            const fill = document.getElementById("to-ready-fill");
            if (badge) {
                badge.innerText = checked === cbs.length ? "✓ ГОТОВ К РАБОТЕ (4/4)" : `${checked} / ${cbs.length}`;
                badge.style.color = checked === cbs.length ? "var(--success)" : "var(--warning)";
            }
            if (fill) fill.style.width = `${Math.round((checked / Math.max(1, cbs.length)) * 100)}%`;
        };
        document.querySelectorAll(".to-check input").forEach(cb => cb.addEventListener("change", syncToReady));
        syncToReady();
    }

    window.addEventListener("DOMContentLoaded", () => {
        applyTheme(state.theme);
        applySettings();
        initDeviceUI();
        initAppShell();
        initPagedNav();
        initV75Features();
        if (App.Admin) App.Admin.init();
        App.Calc.init();
        syncAll();
        App.Canvas.start(() => state, syncTelemetry);

        if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
            navigator.serviceWorker.register("./sw.js").catch(() => {});
        }
    });
})(window.BubenApp);
