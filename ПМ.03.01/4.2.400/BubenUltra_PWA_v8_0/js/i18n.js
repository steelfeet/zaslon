/* ==========================================================================
   МОДУЛЬ ПОЛНОЙ ЛОКАЛИЗАЦИИ (RU / EN) — BUBEN-ULTRA v8.0
   ========================================================================== */
window.BubenApp = window.BubenApp || {};

window.BubenApp.I18n = (function () {
    const dict = {
        ru: {
            splash_kicker: "§ ПМ.03 • ТЕХНИЧЕСКАЯ ЗАЩИТА ИНФОРМАЦИИ",
            splash_sub: "Акустический и ультразвуковой подавитель диктофонов",
            splash_desc: "Интерактивное учебное приложение и 2D-симулятор ультразвукового и акустического подавителя диктофонов «Бубен-Ультра» (БУ-24/8М) для изучения конструкции, физики подавления и методики защиты речевой информации.",
            splash_spec_uz: "УЗ-канал",
            splash_spec_sec: "Сектор",
            splash_spec_gost: "Норма ГОСТ",
            splash_feat_1: "✦ 3 вида корпуса: передняя, задняя панель и плата PCB (16 узлов)",
            splash_feat_2: "✦ План стола 60°, «УЗ-тень», живой речевой спектр и аудио",
            splash_feat_3: "✦ Физика мембраны, калькулятор, Справочник ГОСТ и тест 33+",
            splash_start: "Запустить приложение →",
            splash_beta_note: "ℹ️ По умолчанию открывается профиль Студента (Оператор). Функция входа Администратора (Beta) доступна внутри приложения через кнопку профиля в верхней панели.",
            bar_subtitle: "Мод. БУ-24/8М • v8.0",
            bar_quiz: "🎓 Тест",
            bar_login: "Вход",
            sb_search_ph: "Быстрый поиск раздела...",
            sb_ref_btn: "📚 Справочник оператора и ГОСТ",
            sb_ref_win: "Окно ↗",
            sb_tab_nav: "🧭 Меню",
            sb_tab_ctrl: "⚡ Пульт",
            sb_prog_lbl: "Освоение руководства",
            sb_grp_sections: "Разделы комплекса",
            sb_grp_tools: "Инструменты",
            sb_00: "Главная и обзор",
            sb_01: "Корпус, PCB и запуск",
            sb_02: "Диаграмма 60° и спектр",
            sb_03: "Физика подавления УЗ",
            sb_04: "Калькулятор зоны",
            sb_05: "Диагностика сбоев",
            sb_06: "Протокол лаборатории",
            sb_07: "Подборщик СЗИ",
            sb_08: "Тест диктофонов",
            sb_09: "ТТХ, глоссарий и ГОСТ",
            sb_dock_quiz: "Тест",
            sb_dock_themes: "Темы",
            sb_dock_profile: "Профиль",
            sb_dock_full: "Экран",
            sb_dock_print: "Печать",
            sb_grp_look: "Оформление и язык",
            sb_eco: "⚡ Эко-режим (слабый ПК)",
            sb_sound: "🔊 Звуки интерфейса",
            sb_paged: "📖 Листание вбок (страницы)",
            sb_sw_title: "⏱️ Секундомер эксперимента",
            sb_notes_title: "📝 Быстрые заметки оператора",
            sb_notes_ph: "Запишите замеры С/Ш, W% или вывод...",
            sb_exit: "🚪 Выйти на экран приветствия",
            hero_eyebrow: "ПМ.03 • Техническая защита информации • Интерактивное приложение (PWA v8.0)",
            hero_progress: "Прогресс освоения руководства:",
            hero_start_btn: "Начать работу с прибором ↓",
            tile_1_h: "Корпус и плата PCB",
            tile_1_p: "3 вида (спереди, сзади, внутри), 16 узлов, питание и пульт ДУ.",
            tile_2_h: "Диаграмма 60° и спектр",
            tile_2_p: "Перетаскивание диктофона, УЗ-тень, ввод угла и микрофон ПК.",
            tile_3_h: "Физика, расчёт и ремонт",
            tile_3_p: "Анимация мембраны, калькулятор зоны и диагност неисправностей.",
            tile_4_h: "Протокол, подбор и ГОСТ",
            tile_4_p: "Экспорт отчёта, подборщик СЗИ, глоссарий, чеклист ТО и тест.",
            sec1_idx: "Раздел 01 • Устройство, внутренняя схема и порядок запуска",
            sec1_h2: "Интерактивная модель прибора «Бубен-Ультра» (модель БУ-24/8М)",
            sec1_sub: "Переключайте виды корпуса (Передняя панель / Задняя панель / Внутри PCB), кликайте по узлам, регулируйте мощность ползунком или точным вводом числа.",
            sec2_idx: "Раздел 02 • Методика расстановки и спектральный контроль",
            sec2_h2: "Диаграмма направленности (60°), УЗ-тень и живой спектр",
            sec2_sub: "Перетаскивайте диктофон мышкой или пальцем по столу, вводите точный угол поворота прибора (-90°…+90°), ставьте преграду или включите микрофон ПК.",
            sec3_idx: "Раздел 03 • Физический принцип работы",
            sec3_h2: "Как ультразвук 24 кГц подавляет микрофон диктофона",
            sec3_sub: "Человеческое ухо не воспринимает частоты выше 20 кГц, но мощное УЗ-давление перегружает мембрану и нелинейный усилитель диктофона, превращая запись в интермодуляционный шум.",
            sec4_idx: "Раздел 04 • Инженерный расчёт",
            sec4_h2: "Калькулятор эффективности подавления в помещении",
            sec4_sub: "Рассчитайте ожидаемое отношение сигнал/шум (С/Ш) и словесную разборчивость W (%) для конкретной дистанции и параметров кабинета.",
            sec5_idx: "Раздел 05 • Интерактивная диагностика",
            sec5_h2: "Тренажёр поиска и устранения неисправностей",
            sec5_sub: "Выберите признак неисправности слева, чтобы получить пошаговый алгоритм проверки и устранения согласно инструкции по эксплуатации.",
            sec6_idx: "Раздел 06 • Практикум и фиксация результатов",
            sec6_h2: "Протокол лабораторной проверки",
            sec6_sub: "Заполните поля по итогам экспериментов на стенде — приложение автоматически подставит текущие параметры прибора и сформирует отчёт (.txt).",
            sec7_idx: "Раздел 07 • Инженерный выбор конфигурации",
            sec7_h2: "Интерактивный подборщик режима и комплекса СЗИ",
            sec7_sub: "Выберите типовые условия переговоров, чтобы получить рекомендованный режим работы «Бубен-Ультра» (БУ-24/8М) и состав дополнительных мер защиты.",
            sec8_idx: "Раздел 08 • Испытания на реальных устройствах",
            sec8_h2: "Сравнительный стенд устойчивости диктофонов",
            sec8_sub: "Выберите тип скрытого диктофона, чтобы сравнить остаточную разборчивость речи W (%) при работе УЗ-канала, акустического баббл-шума и комбинированного режима.",
            sec9_idx: "Раздел 09 • Паспорт, глоссарий, ТО и литература",
            sec9_h2: "Эксплуатационная документация прибора",
            pager_prev: "Назад",
            pager_next: "Далее",
            set_kicker: "Центр управления интерфейсом",
            set_title: "⚙️ Настройки приложения",
            set_sub: "Все параметры применяются мгновенно и сохраняются локально.",
            set_lang: "Язык интерфейса / Language",
            set_lang_sub: "Мгновенный перевод приложения",
            set_sec1: "1. Тема и цветовой акцент",
            set_sec2: "2. Режим навигации и листания",
            set_sec3: "3. Стекло, графика и доступность",
            set_sec4: "4. Производительность, звук и данные",
            set_nav_scroll_h: "Обычный скролл",
            set_nav_scroll_s: "Автоматический режим сайта",
            set_nav_paged_h: "Листание вбок",
            set_nav_paged_s: "Постранично со стрелками",
            adm_title: "🔐 Вход Администратора (Beta)",
            adm_sub: "Введите учётные данные для активации привилегий роли, управления устройствами и журнала аудита.",
            adm_login_btn: "Войти в систему →",
            adm_err: "Неверный логин или пароль. Доступ запрещён.",
            cookie_title: "🍪 Локальное хранилище и Cookie",
            cookie_ess: "Только необходимые",
            cookie_all: "Принять всё"
        },
        en: {
            splash_kicker: "§ INFOSEC • TECHNICAL SPEECH PROTECTION",
            splash_sub: "Ultrasonic & Acoustic Voice Recorder Suppressor",
            splash_desc: "An interactive educational manual and 2D simulator for the Buben-Ultra (model BU-24/8M) ultrasonic & acoustic suppressor: hardware layout, suppression physics, and speech protection methodology.",
            splash_spec_uz: "US Channel",
            splash_spec_sec: "Beam Angle",
            splash_spec_gost: "GOST Norm",
            splash_feat_1: "✦ 3 Chassis Views: Front, Rear Panel & Internal PCB (16 nodes)",
            splash_feat_2: "✦ 60° Desk Map, Ultrasonic Shadow, Live Speech Spectrum & Audio",
            splash_feat_3: "✦ Diaphragm Physics, Zone Calculator, GOST Reference & 33+ Quiz",
            splash_start: "Launch Application →",
            splash_beta_note: "ℹ️ Launches as Student (Operator) by default. Administrator login (Beta) is available inside the app via the Profile button on the top bar.",
            bar_subtitle: "Model BU-24/8M • v8.0",
            bar_quiz: "🎓 Quiz",
            bar_login: "Sign In",
            sb_search_ph: "Quick section search...",
            sb_ref_btn: "📚 Operator Reference & GOST",
            sb_ref_win: "Open ↗",
            sb_tab_nav: "🧭 Menu",
            sb_tab_ctrl: "⚡ Remote",
            sb_prog_lbl: "Manual completion",
            sb_grp_sections: "Manual Sections",
            sb_grp_tools: "Quick Tools",
            sb_00: "Home & Overview",
            sb_01: "Chassis, PCB & Startup",
            sb_02: "60° Beam & Spectrum",
            sb_03: "Ultrasonic Physics",
            sb_04: "Zone Calculator",
            sb_05: "Troubleshooting",
            sb_06: "Lab Protocol",
            sb_07: "Security Advisor",
            sb_08: "Recorder Bench",
            sb_09: "Specs, Glossary & GOST",
            sb_dock_quiz: "Quiz",
            sb_dock_themes: "Themes",
            sb_dock_profile: "Profile",
            sb_dock_full: "Full",
            sb_dock_print: "Print",
            sb_grp_look: "Appearance & Language",
            sb_eco: "⚡ Eco Mode (Low-end PC)",
            sb_sound: "🔊 Interface Sounds",
            sb_paged: "📖 Side Paging (Slides)",
            sb_sw_title: "⏱️ Lab Experiment Stopwatch",
            sb_notes_title: "📝 Quick Operator Notes",
            sb_notes_ph: "Write down SNR, W% or observations...",
            sb_exit: "🚪 Return to Welcome Screen",
            hero_eyebrow: "Information Security • Technical Speech Protection • Interactive PWA v8.0",
            hero_progress: "Manual completion progress:",
            hero_start_btn: "Start Working with Device ↓",
            tile_1_h: "Chassis & PCB Board",
            tile_1_p: "3 views (front, rear, internal), 16 interactive nodes, power & IR remote.",
            tile_2_h: "60° Beam & Spectrum",
            tile_2_p: "Drag & drop recorder, US shadow, angle input & live PC microphone.",
            tile_3_h: "Physics, Calc & Repair",
            tile_3_p: "Diaphragm animation, zone calculator & fault diagnostics trainer.",
            tile_4_h: "Protocol, Advisor & GOST",
            tile_4_p: "Export lab report, security advisor, glossary, maintenance & quiz.",
            sec1_idx: "Section 01 • Hardware Architecture, PCB & Startup",
            sec1_h2: "Interactive Model of Buben-Ultra (Model BU-24/8M)",
            sec1_sub: "Switch chassis views (Front Panel / Rear Panel / Internal PCB), click nodes to inspect, and adjust output power via slider or exact number.",
            sec2_idx: "Section 02 • Placement Methodology & Spectral Control",
            sec2_h2: "60° Directivity Pattern, Ultrasonic Shadow & Live Spectrum",
            sec2_sub: "Drag the recorder across the table, set the exact chassis rotation (-90°…+90°), place a folder obstacle, or enable your PC microphone.",
            sec3_idx: "Section 03 • Physical Principle of Operation",
            sec3_h2: "How 24 kHz Ultrasound Suppresses a Voice Recorder Microphone",
            sec3_sub: "Human ears cannot hear frequencies above 20 kHz, yet intense ultrasonic pressure overloads the microphone diaphragm and nonlinear preamp, turning speech into intermodulation noise.",
            sec4_idx: "Section 04 • Engineering Calculation",
            sec4_h2: "Room Suppression Efficiency Calculator",
            sec4_sub: "Calculate expected Signal-to-Noise Ratio (SNR) and speech intelligibility W (%) for a given distance and room acoustics.",
            sec5_idx: "Section 05 • Interactive Diagnostics",
            sec5_h2: "Fault Finding & Troubleshooting Trainer",
            sec5_sub: "Select a fault symptom on the left to get a step-by-step verification and repair procedure.",
            sec6_idx: "Section 06 • Lab Practice & Reporting",
            sec6_h2: "Laboratory Verification Protocol",
            sec6_sub: "Fill in your lab notes — the app automatically inserts live device telemetry and exports a ready-to-submit .txt report.",
            sec7_idx: "Section 07 • Engineering Configuration",
            sec7_h2: "Interactive Mode & Security Suite Advisor",
            sec7_sub: "Select meeting conditions to get the recommended Buben-Ultra (BU-24/8M) operating mode and additional countermeasures.",
            sec8_idx: "Section 08 • Real Device Benchmarks",
            sec8_h2: "Voice Recorder Resistance Comparison Bench",
            sec8_sub: "Select a covert recorder type to compare residual speech intelligibility W (%) under ultrasonic, acoustic babble noise, and combined modes.",
            sec9_idx: "Section 09 • Datasheet, Glossary, Maintenance & Standards",
            sec9_h2: "Device Operational Documentation",
            pager_prev: "Prev",
            pager_next: "Next",
            set_kicker: "Interface Control Center",
            set_title: "⚙️ Application Settings",
            set_sub: "All changes are applied instantly and saved locally.",
            set_lang: "Interface Language / Язык",
            set_lang_sub: "Instant app translation",
            set_sec1: "1. Theme & Color Accent",
            set_sec2: "2. Navigation & Paging Mode",
            set_sec3: "3. Glass, Graphics & Accessibility",
            set_sec4: "4. Performance, Sound & Data",
            set_nav_scroll_h: "Standard Scroll",
            set_nav_scroll_s: "Automatic webpage mode",
            set_nav_paged_h: "Side Paging",
            set_nav_paged_s: "Slide-by-slide with arrows",
            adm_title: "🔐 Admin Login (Beta)",
            adm_sub: "Enter credentials to activate role privileges, device management, and security audit log.",
            adm_login_btn: "Sign In →",
            adm_err: "Invalid username or password. Access denied.",
            cookie_title: "🍪 Local Storage & Cookies",
            cookie_ess: "Essential Only",
            cookie_all: "Accept All"
        }
    };

    const pageTitles = {
        ru: [
            "00 • Главная", "01 • Корпус и PCB", "02 • Диаграмма 60° и спектр",
            "03 • Физика УЗ", "04 • Калькулятор зоны", "05 • Диагностика",
            "06 • Протокол", "07 • Подборщик СЗИ", "08 • Тест диктофонов", "09 • ТТХ и ГОСТ"
        ],
        en: [
            "00 • Home", "01 • Chassis & PCB", "02 • 60° Beam & Spectrum",
            "03 • US Physics", "04 • Zone Calc", "05 • Diagnostics",
            "06 • Lab Protocol", "07 • Security Advisor", "08 • Recorder Bench", "09 • Specs & GOST"
        ]
    };

    let lang = localStorage.getItem("buben_lang") || "ru";

    function t(key) {
        return (dict[lang] && dict[lang][key]) || (dict.ru && dict.ru[key]) || key;
    }

    function getPageTitle(idx) {
        const arr = pageTitles[lang] || pageTitles.ru;
        return arr[idx] || "";
    }

    function apply(newLang) {
        if (newLang && dict[newLang]) lang = newLang;
        localStorage.setItem("buben_lang", lang);
        document.documentElement.lang = lang;

        document.querySelectorAll("[data-i18n]").forEach(el => {
            const k = el.dataset.i18n;
            if (dict[lang][k]) el.innerText = dict[lang][k];
        });
        document.querySelectorAll("[data-i18n-ph]").forEach(el => {
            const k = el.dataset.i18nPh;
            if (dict[lang][k]) el.placeholder = dict[lang][k];
        });
        document.querySelectorAll("[data-set-lang]").forEach(b => {
            b.classList.toggle("active", b.dataset.setLang === lang);
        });
        window.dispatchEvent(new Event("buben:lang-changed"));
    }

    return { apply, t, getPageTitle, getLang: () => lang };
})();
