/* ==========================================================================
   ИТОГОВОЕ ТЕСТИРОВАНИЕ ОПЕРАТОРА «БУБЕН-УЛЬТРА» v5.9
   (30+ вопросов: Один и Несколько вариантов + Генератор расчётных задач + SVG-хронометр)
   ========================================================================== */
window.BubenApp = window.BubenApp || {};

window.BubenApp.Quiz = (function () {
    const staticBank = [
        // --- ОДИН ВАРИАНТ ОТВЕТА (SINGLE) ---
        {
            type: "single",
            q: "Для чего предназначен прибор «Бубен-Ультра» (модель БУ-24/8М)?",
            opts: [
                { t: "Для защиты от негласной записи речи на цифровые и аналоговые диктофоны", c: true },
                { t: "Для защиты проводных телефонных линий АТС от ВЧ-навязывания", c: false },
                { t: "Для поиска скрытых радиопередающих закладок в стенах", c: false },
                { t: "Для шифрования интернет-трафика по протоколу TLS", c: false }
            ],
            info: "«Бубен-Ультра» (БУ-24/8М) — комбинированный ультразвуковой и акустический подавитель диктофонов."
        },
        {
            type: "single",
            q: "В каком частотном диапазоне работает ультразвуковой канал модели БУ-24/8М?",
            opts: [
                { t: "24 – 26 кГц (выше порога слышимости человека)", c: true },
                { t: "300 – 3400 Гц (речевой диапазон)", c: false },
                { t: "100 – 500 кГц (высокочастотное навязывание)", c: false },
                { t: "5 – 12 кГц (слышимый верхний спектр)", c: false }
            ],
            info: "УЗ-излучатели работают в полосе 24–26 кГц, не мешая участникам переговоров."
        },
        {
            type: "single",
            q: "Почему ультразвук 24 кГц подавляет запись диктофона, хотя человек его не слышит?",
            opts: [
                { t: "Мощный УЗ-сигнал перегружает и детектируется в нелинейном тракте микрофона диктофона", c: true },
                { t: "Ультразвук форматирует карту памяти диктофона", c: false },
                { t: "Ультразвук разряжает аккумулятор диктофона", c: false },
                { t: "Ультразвук экранирует голос говорящего в воздухе", c: false }
            ],
            info: "На мембране и в нелинейном предусилителе микрофона возникают интермодуляционные искажения, попадающие в речевой диапазон."
        },
        {
            type: "single",
            q: "Какова эффективная ширина диаграммы направленности УЗ-матрицы прибора?",
            opts: [
                { t: "Около 60° (требуется направлять переднюю панель на зону диктофона)", c: true },
                { t: "Ровно 360° равномерно во все стороны", c: false },
                { t: "Не более 5° как лазерный луч", c: false },
                { t: "Ровно 180° во всю полусферу", c: false }
            ],
            info: "Матрица из 8 пьезоизлучателей формирует направленный конус раскрытием около 60°."
        },
        {
            type: "single",
            q: "Сколько ультразвуковых пьезоизлучателей установлено на передней панели модели БУ-24/8М?",
            opts: [
                { t: "8 шт. (матрица 2×4)", c: true },
                { t: "2 шт. (стереопара)", c: false },
                { t: "16 шт. (матрица 4×4)", c: false },
                { t: "1 широкополосный излучатель", c: false }
            ],
            info: "Индекс «8» в модели БУ-24/8М означает матрицу из 8 пьезокерамических излучателей."
        },
        {
            type: "single",
            q: "Зачем в «Бубен-Ультра» предусмотрен второй канал — акустическая речеподобная помеха?",
            opts: [
                { t: "Для подавления диктофонов с УЗ-фильтром и преодоления преград («УЗ-тени»)", c: true },
                { t: "Для проверки напряжения в сети 220 В", c: false },
                { t: "Для записи протокола совещания", c: false },
                { t: "Для охлаждения усилителя мощности", c: false }
            ],
            info: "Речеподобный «баббл-шум» (0.3–4.5 кГц) огибает преграды и подавляет диктофоны с входным ФНЧ."
        },
        {
            type: "single",
            q: "Что произойдёт, если отключить сетевой адаптер DC 12 В во время работы прибора?",
            opts: [
                { t: "Прибор автоматически перейдёт на питание от встроенного Li-Ion АКБ (до 2 часов работы)", c: true },
                { t: "Прибор мгновенно выйдет из строя", c: false },
                { t: "Перегорит плавкий предохранитель 2 А", c: false },
                { t: "Отключится только УЗ-канал, а шум усилится", c: false }
            ],
            info: "Контроллер питания обеспечивает бесперебойный переход Сеть DC 12 В ↔ Li-Ion АКБ (2600 мА·ч)."
        },
        {
            type: "single",
            q: "Что происходит, если перед УЗ-матрицей поставить плотную папку или ноутбук?",
            opts: [
                { t: "Возникает зона «УЗ-тени» — ультразвук отражается, и диктофон за преградой может писать чисто", c: true },
                { t: "Ультразвук усиливается за счёт резонанса", c: false },
                { t: "Преграда никак не влияет на распространение ультразвука", c: false },
                { t: "Прибор автоматически повышает частоту до 50 кГц", c: false }
            ],
            info: "Ультразвуковые волны с длиной ~1.4 см распространяются прямолинейно и не огибают плотные препятствия."
        },
        {
            type: "single",
            q: "Что нужно проверить в первую очередь, если при нажатии «ПИТАНИЕ» прибор не включается и горит «АВАР»?",
            opts: [
                { t: "Целостность плавкого предохранителя 2 А на задней панели", c: true },
                { t: "Угол поворота корпуса на столе", c: false },
                { t: "Наличие Wi-Fi в переговорной комнате", c: false },
                { t: "Уровень освещённости помещения", c: false }
            ],
            info: "Перегоревший плавкий предохранитель 2 А разрывает входную цепь питания для защиты электроники."
        },
        {
            type: "single",
            q: "Какой критерий словесной разборчивости W (%) подтверждает надёжную защиту речи по ГОСТ Р 50840-95?",
            opts: [
                { t: "W < 10–15% (смысл речи невозможно восстановить)", c: true },
                { t: "W > 75%", c: false },
                { t: "W = 50%", c: false },
                { t: "W от 35% до 45%", c: false }
            ],
            info: "При остаточной словесной разборчивости W < 15% перехваченная запись считается надёжно защищённой."
        },
        {
            type: "single",
            q: "Для чего на задней панели расположен порт выносного ИК-приёмника («IR»)?",
            opts: [
                { t: "Для скрытного управления прибором с пульта ДУ при замаскированной установке", c: true },
                { t: "Для подключения телефонной линии АТС", c: false },
                { t: "Для зарядки смартфонов участников совещания", c: false },
                { t: "Для подключения внешнего монитора", c: false }
            ],
            info: "Выносной ИК-датчик позволяет незаметно включать и выключать подавление с пульта ДУ."
        },
        {
            type: "single",
            q: "Какой внутренний узел на плате PCB формирует многоголосый «баббл-шум»?",
            opts: [
                { t: "DSP-генератор речеподобной помехи", c: true },
                { t: "Плавкий предохранитель 2 А", c: false },
                { t: "Клемма защитного заземления GND", c: false },
                { t: "Выносной ИК-фотоприёмник", c: false }
            ],
            info: "Цифровой сигнальный процессор (DSP) синтезирует речеподобную помеху в полосе 0.3–4.5 кГц."
        },
        {
            type: "single",
            q: "Какое устройство из номенклатуры ТЗИ дополняет «Бубен-Ультра» для защиты проводных телефонных линий?",
            opts: [
                { t: "УЗТЛ (например, «Гранит-8», «Протей-Т»)", c: true },
                { t: "Конденсаторный микрофон", c: false },
                { t: "Бытовой сетевой фильтр", c: false },
                { t: "Обычный диктофон", c: false }
            ],
            info: "Подавитель диктофонов защищает акустический канал, а УЗТЛ блокирует ВЧ-навязывание в линии АТС."
        },
        {
            type: "single",
            q: "Какой класс усилителя применяется в выходном каскаде модели БУ-24/8М для высокого КПД (>88%)?",
            opts: [
                { t: "Импульсный двухканальный усилитель класса D", c: true },
                { t: "Ламповый усилитель класса A", c: false },
                { t: "Механический трансформаторный усилитель", c: false },
                { t: "Усилитель промежуточной частоты (УПЧ)", c: false }
            ],
            info: "Усилитель класса D обеспечивает высокий КПД и минимальный нагрев при раскачке УЗ-матрицы до 120 дБ."
        },
        {
            type: "single",
            q: "Какова минимально допустимая безопасная дистанция от работающей УЗ-матрицы до органов слуха человека?",
            opts: [
                { t: "Не ближе 0,5 метра", c: true },
                { t: "Не ближе 10 метров", c: false },
                { t: "Безопасна даже вплотную (0 см)", c: false },
                { t: "Не ближе 5 сантиметров", c: false }
            ],
            info: "По требованиям безопасности РЭ запрещается направлять УЗ-матрицу в лицо и уши ближе 0,5 м."
        },
        {
            type: "single",
            q: "Какой вид технического обслуживания (ТО) выполняется 1 раз в месяц (очистка сеток, цикл АКБ, тестовая запись)?",
            opts: [
                { t: "ТО-1 (ежемесячное техническое обслуживание)", c: true },
                { t: "ЕТО (ежедневное обслуживание)", c: false },
                { t: "ТО-2 (ежегодная инструментальная поверка)", c: false },
                { t: "Капитальный ремонт в заводских условиях", c: false }
            ],
            info: "Регламент РЭ: ЕТО — перед каждым применением, ТО-1 — 1 раз в месяц, ТО-2 — 1 раз в 12 месяцев."
        },
        {
            type: "single",
            q: "Какой уровень звукового давления (УЗ) развивает прибор на расстоянии 1 метр?",
            opts: [
                { t: "До 118–120 дБ", c: true },
                { t: "Около 35–40 дБ", c: false },
                { t: "Ровно 60 дБ", c: false },
                { t: "Более 200 дБ", c: false }
            ],
            info: "Паспортное значение уровня УЗ-давления на оси излучения на 1 м — до 120 дБ."
        },
        {
            type: "single",
            q: "Какой тип микрофонов в современных смартфонах наиболее уязвим для ультразвукового подавления 24 кГц?",
            opts: [
                { t: "Миниатюрные MEMS-микрофоны", c: true },
                { t: "Угольные микрофоны старого образца", c: false },
                { t: "Оптические лазерные датчики", c: false },
                { t: "Пьезоэлектрические гидрофоны", c: false }
            ],
            info: "MEMS-микрофоны смартфонов подвержены нелинейному детектированию мощного УЗ-сигнала 24–26 кГц."
        },
        {
            type: "single",
            q: "Какой диапазон рабочих температур установлен для эксплуатации «Бубен-Ультра» (УХЛ 4.2)?",
            opts: [
                { t: "От +5 °C до +40 °C", c: true },
                { t: "От −40 °C до +80 °C", c: false },
                { t: "Строго от +18 °C до +22 °C", c: false },
                { t: "От −15 °C до +15 °C", c: false }
            ],
            info: "Условия эксплуатации по паспорту: +5 °C … +40 °C при относительной влажности до 80%."
        },
        {
            type: "single",
            q: "Какой децимальный номер присвоен основному блоку «Бубен-Ультра» (БУ-24/8М) в Руководстве по эксплуатации?",
            opts: [
                { t: "АБВГ.468214.001", c: true },
                { t: "ГОСТ.123456.999", c: false },
                { t: "УЗП.2026.000", c: false },
                { t: "ТЗИ.000001.01", c: false }
            ],
            info: "Децимальный номер изделия — АБВГ.468214.001 (Руководство по эксплуатации — АБВГ.468214.001 РЭ)."
        },
        {
            type: "single",
            q: "Сколько времени следует выдержать прибор при комнатной температуре после внесения с мороза перед включением?",
            opts: [
                { t: "Не менее 2 часов без включения питания", c: true },
                { t: "5 минут", c: false },
                { t: "Можно включать немедленно на 100% мощности", c: false },
                { t: "Ровно 48 часов", c: false }
            ],
            info: "Выдержка не менее 2 часов предотвращает выпадение конденсата на плате PCB и короткое замыкание."
        },
        {
            type: "single",
            q: "Что следует сделать оператору, если участники совещания слышат слабый высокочастотный писк на мощности 100%?",
            opts: [
                { t: "Снизить мощность регулятором до 75–85% и отодвинуть прибор дальше 0,8 м от ушей", c: true },
                { t: "Заклеить УЗ-излучатели скотчем", c: false },
                { t: "Отключить предохранитель 2 А", c: false },
                { t: "Развернуть прибор к стене вплотную", c: false }
            ],
            info: "Снижение мощности до 75–85% устраняет слышимые субгармоники при сохранении нормы W < 15%."
        },

        // --- НЕСКОЛЬКО ВАРИАНТОВ ОТВЕТА (MULTI) ---
        {
            type: "multi",
            q: "Какие каналы подавления предусмотрены в конструкции «Бубен-Ультра» (БУ-24/8М)?",
            opts: [
                { t: "Направленный ультразвуковой канал (24–26 кГц)", c: true },
                { t: "Всенаправленный акустический канал («баббл-шум» 0.3–4.5 кГц)", c: true },
                { t: "Канал подавления спутниковой навигации GPS/ГЛОНАСС", c: false },
                { t: "Канал электромагнитного стирания жёстких дисков", c: false }
            ],
            info: "Прибор комбинированный: сочетает направленный УЗ-канал (60°) и круговой речеподобный шум (360°)."
        },
        {
            type: "multi",
            q: "Какие элементы расположены на ЗАДНЕЙ панели корпуса модели БУ-24/8М?",
            opts: [
                { t: "Разъём питания DC 12 В / 2 А", c: true },
                { t: "Держатель плавкого предохранителя 2 А", c: true },
                { t: "Порт выносного ИК-приёмника (ПДУ) и клемма GND", c: true },
                { t: "Матрица из 8 ультразвуковых излучателей", c: false }
            ],
            info: "На задней панели размещены DC 12 В, IR (ПДУ), предохранитель 2 А и клемма заземления GND."
        },
        {
            type: "multi",
            q: "В каких ситуациях оператору ОБЯЗАТЕЛЬНО нужно включать акустический канал («АКУСТ. ШУМ») совместно с УЗ?",
            opts: [
                { t: "Если у злоумышленника возможен диктофон с аппаратным УЗ-фильтром", c: true },
                { t: "Если диктофон спрятан в кармане, сумке или за плотной папкой («УЗ-тень»)", c: true },
                { t: "Только когда на улице идёт дождь", c: false },
                { t: "Если нужно зарядить встроенную АКБ", c: false }
            ],
            info: "Акустический баббл-шум огибает физические преграды и эффективен против диктофонов с УЗ-фильтром."
        },
        {
            type: "multi",
            q: "Какие светодиодные индикаторы выведены на переднюю панель прибора?",
            opts: [
                { t: "«СЕТЬ» (зелёный) и «УЗ» (голубой)", c: true },
                { t: "«ШУМ» (жёлтый/янтарный) и «АВАР» (красный)", c: true },
                { t: "«BLUETOOTH» и «5G»", c: false },
                { t: "«ПРИНТЕР»", c: false }
            ],
            info: "На передней панели 4 LED-индикатора: СЕТЬ, УЗ, ШУМ и АВАР."
        },
        {
            type: "multi",
            q: "Какие узлы входят в состав внутренней печатной платы (PCB) прибора БУ-24/8М?",
            opts: [
                { t: "Цифровой синтезатор УЗ (24–26 кГц) и DSP-генератор баббл-шума", c: true },
                { t: "Двухканальный усилитель класса D и контроллер питания/защиты", c: true },
                { t: "Встроенный Li-Ion аккумулятор 12 В (2600 мА·ч)", c: true },
                { t: "Оптический привод DVD-RW", c: false }
            ],
            info: "Внутри корпуса размещены контроллер, УЗ-синтезатор, DSP, усилитель класса D и Li-Ion АКБ."
        },
        {
            type: "multi",
            q: "Какие действия ЗАПРЕЩЕНЫ требованиями безопасности при эксплуатации прибора?",
            opts: [
                { t: "Направлять работающую УЗ-матрицу ближе 0,5 м в лицо и уши людей", c: true },
                { t: "Устанавливать самодельные «жучки» вместо штатного предохранителя 2 А", c: true },
                { t: "Протирать защитные сетки влажной ветошью и растворителями", c: true },
                { t: "Проводить тестовую запись на контрольный диктофон перед совещанием", c: false }
            ],
            info: "Тестовая запись — обязательная часть проверки, а остальные три пункта строго запрещены РЭ."
        },
        {
            type: "multi",
            q: "Какие работы разрешено выполнять персоналу самостоятельно БЕЗ вскрытия корпуса и нарушения пломбы?",
            opts: [
                { t: "Замена плавкого предохранителя 2 А на запасной", c: true },
                { t: "Замена сетевого адаптера DC 12 В и батарейки в ИК-пульте ДУ", c: true },
                { t: "Перепайка микросхемы DSP на внутренней плате PCB", c: false },
                { t: "Замена пьезоизлучателей внутри корпуса", c: false }
            ],
            info: "Без нарушения пломбы допускаются только внешние операции: предохранитель 2 А, БП 12 В и батарейка ПДУ."
        },
        {
            type: "multi",
            q: "Какие нормативные документы и стандарты используются при оценке защиты речи и оформлении РЭ?",
            opts: [
                { t: "ГОСТ Р 50840-95 (методы оценки разборчивости речи)", c: true },
                { t: "ГОСТ 2.601-2019 и ГОСТ 2.610-2019 (эксплуатационные документы ЕСКД)", c: true },
                { t: "Федеральный закон № 149-ФЗ «Об информации...»", c: true },
                { t: "Правила дорожного движения (ПДД)", c: false }
            ],
            info: "Правовую и техническую основу составляют ФЗ-149, ГОСТ Р 50840-95 и стандарты ЕСКД (ГОСТ 2.601/2.610)."
        }
    ];

    // Динамический генератор уникальных расчётных и ситуационных вопросов (каждый запуск новые числа!)
    function generateDynamicQuestions() {
        const dyn = [];

        // 1. Динамическая задача на затухание звука 20*lg(r)
        const distChoices = [
            { r: 2, loss: "6,0 дБ", wrong: ["3,0 дБ", "12,0 дБ", "20,0 дБ"] },
            { r: 4, loss: "12,0 дБ", wrong: ["6,0 дБ", "18,0 дБ", "4,0 дБ"] },
            { r: 10, loss: "20,0 дБ", wrong: ["10,0 дБ", "6,0 дБ", "30,0 дБ"] }
        ];
        const dPick = distChoices[Math.floor(Math.random() * distChoices.length)];
        dyn.push({
            type: "single",
            q: `[Расчётная задача] На сколько ослабнет уровень речевого сигнала на дистанции r = ${dPick.r} м по закону свободного поля 20·lg(r)?`,
            opts: [
                { t: `На ${dPick.loss}`, c: true },
                { t: `На ${dPick.wrong[0]}`, c: false },
                { t: `На ${dPick.wrong[1]}`, c: false },
                { t: `На ${dPick.wrong[2]}`, c: false }
            ],
            info: `По формуле 20·lg(${dPick.r}) затухание звуковой волны составляет ≈ ${dPick.loss}.`
        });

        // 2. Динамическая задача на оценку защищённости по С/Ш и W
        const wSample = [7, 9, 11, 13][Math.floor(Math.random() * 4)];
        const speechL = [66, 68, 70, 72][Math.floor(Math.random() * 4)];
        const jamL = speechL + [10, 12, 14][Math.floor(Math.random() * 3)];
        const snr = speechL - jamL;
        dyn.push({
            type: "single",
            q: `[Лабораторный замер] У диктофона уровень речи ${speechL} дБ, уровень помехи «Бубен-Ультра» ${jamL} дБ (С/Ш = ${snr} дБ, W = ${wSample}%). Каков статус защиты?`,
            opts: [
                { t: "Речь надёжно защищена (выполнена норма W < 15%)", c: true },
                { t: "Критическая утечка, нужно выключить прибор", c: false },
                { t: "Неисправен предохранитель 2 А", c: false },
                { t: "Прибор работает вхолостую", c: false }
            ],
            info: `Отношение С/Ш = ${snr} дБ (< −8 дБ) и разборчивость W = ${wSample}% (< 15%) подтверждают надёжное подавление.`
        });

        // 3. Динамическая задача на проверку угла сектора 60°
        const angleTest = [42, 48, 55, 65][Math.floor(Math.random() * 4)];
        dyn.push({
            type: "single",
            q: `[Стенд расстановки] Диктофон обнаружен под углом ${angleTest}° от оси передней панели «Бубен-Ультра» (конус УЗ = ±30°). Что нужно сделать оператору?`,
            opts: [
                { t: `Развернуть корпус прибора на ~${angleTest}° в сторону диктофона и/или включить «АКУСТ. ШУМ»`, c: true },
                { t: "Ничего не менять — УЗ-конус 60° полностью перекрывает этот угол", c: false },
                { t: "Снизить мощность до 10%", c: false },
                { t: "Отключить сетевой адаптер DC 12 В", c: false }
            ],
            info: `Ширина конуса 60° означает ±30° от оси. Угол ${angleTest}° выходит за пределы основного лепестка УЗ.`
        });

        return dyn;
    }

    let activeQ = [], idx = 0, navDir = 1, answers = {}, timer = null, timeLeft = 180, totalTime = 180;

    function playSfx(fn, ...args) {
        if (window.BubenApp.Audio && window.BubenApp.Audio[fn]) {
            window.BubenApp.Audio[fn](...args);
        }
    }

    function open() {
        document.getElementById("quiz-modal").classList.add("open");
        const rc = document.querySelector("#quiz-modal .quiz-modal-card");
        if (rc) rc.classList.remove("q-res-fail", "q-res-mid", "q-res-good", "q-res-perfect");
        playSfx("playModal", true);
        document.getElementById("q-start-screen").style.display = "block";
        document.getElementById("q-body-screen").style.display = "none";
        document.getElementById("q-result-screen").style.display = "none";
        const best = localStorage.getItem("buben_best_score_v535");
        const bankSize = staticBank.length + 3;
        document.getElementById("q-best-badge").innerText = best
            ? `🏆 Ваш рекорд: ${best}% • В банке ${bankSize}+ вопросов (генерация задач)`
            : `📚 В банке ${bankSize}+ вопросов (один и несколько вариантов + задачи)`;
        clearInterval(timer);
    }

    function close() {
        document.getElementById("quiz-modal").classList.remove("open");
        playSfx("playModal", false);
        clearInterval(timer);
    }

    function start(count, seconds) {
        playSfx("playChime");
        const fullPool = [...staticBank, ...generateDynamicQuestions()];
        activeQ = fullPool
            .sort(() => Math.random() - 0.5)
            .slice(0, Math.min(count, fullPool.length))
            .map(item => ({
                ...item,
                opts: [...item.opts].sort(() => Math.random() - 0.5)
            }));

        idx = 0;
        answers = {};
        timeLeft = seconds;
        totalTime = seconds;
        clearInterval(timer);

        document.getElementById("q-start-screen").style.display = "none";
        document.getElementById("q-result-screen").style.display = "none";
        document.getElementById("q-body-screen").style.display = "block";
        render();

        const syncChrono = () => {
            const m = Math.floor(timeLeft / 60);
            const s = timeLeft % 60;
            const txt = document.getElementById("q-timer-txt");
            const ring = document.getElementById("q-chrono-fg");
            const box = document.getElementById("q-chrono-box");
            if (txt) txt.innerText = `${m}:${s < 10 ? "0" : ""}${s}`;
            if (ring) {
                const ratio = Math.max(0, timeLeft / totalTime);
                const circ = 100.5;
                ring.style.strokeDashoffset = String(circ * (1 - ratio));
                ring.style.stroke = timeLeft <= 25 ? "var(--danger)" : (timeLeft <= 60 ? "var(--warning)" : "var(--accent)");
            }
            if (box) {
                box.classList.toggle("warn", timeLeft <= 60 && timeLeft > 25);
                box.classList.toggle("crit", timeLeft <= 25);
            }
        };
        syncChrono();
        timer = setInterval(() => {
            timeLeft--;
            syncChrono();
            if (timeLeft <= 0) {
                clearInterval(timer);
                finish();
            }
        }, 1000);
    }

    function isAnswered(qIdx) {
        const a = answers[qIdx];
        if (Array.isArray(a)) return a.length > 0;
        return a !== undefined;
    }

    function renderDots() {
        const dotsBox = document.getElementById("q-step-dots");
        if (!dotsBox) return;
        dotsBox.innerHTML = "";
        activeQ.forEach((_, i) => {
            const d = document.createElement("button");
            d.type = "button";
            d.className = "q-dot" + (i === idx ? " current" : "") + (isAnswered(i) ? " answered" : "");
            d.title = `Вопрос ${i + 1}`;
            d.onclick = () => {
                navDir = i >= idx ? 1 : -1;
                idx = i;
                playSfx("playClick", 620, 0.035);
                render();
            };
            dotsBox.appendChild(d);
        });
    }

    function render() {
        renderDots();
        const q = activeQ[idx];
        const isMulti = q.type === "multi";
        const box = document.getElementById("q-content");

        const badgeClass = isMulti ? "q-type-multi" : "q-type-single";
        const badgeText = isMulti ? "☑ Несколько вариантов ответа" : "◉ Один вариант ответа";

        box.innerHTML = `
            <div class="q-stage-anim ${navDir >= 0 ? 'q-stage-next' : 'q-stage-prev'}">
                <div class="q-meta-row">
                    <span class="mono" style="color:var(--accent); font-size:12px; font-weight:800;">ВОПРОС ${idx + 1} ИЗ ${activeQ.length}</span>
                    <span class="q-type-badge ${badgeClass}">${badgeText}</span>
                </div>
                <h3 style="font-size:17px; line-height:1.4; margin-bottom:16px;">${q.q}</h3>
                <div id="q-opts-wrap"></div>
            </div>
        `;

        const optsWrap = document.getElementById("q-opts-wrap");
        q.opts.forEach((o, i) => {
            const sel = isMulti
                ? (Array.isArray(answers[idx]) && answers[idx].includes(i))
                : (answers[idx] === i);

            const el = document.createElement("div");
            el.className = "q-opt v59 q-opt-enter" + (sel ? " selected" : "");
            el.style.animationDelay = `${i * 45}ms`;
            const markerCls = isMulti ? "check" : "radio";
            const markerGlyph = isMulti ? "✓" : "●";
            el.innerHTML = `<span class="q-opt-marker ${markerCls}">${markerGlyph}</span><span>${o.t}</span>`;

            el.onclick = () => {
                if (isMulti) {
                    const cur = Array.isArray(answers[idx]) ? [...answers[idx]] : [];
                    const pos = cur.indexOf(i);
                    if (pos === -1) cur.push(i); else cur.splice(pos, 1);
                    answers[idx] = cur;
                    playSfx("playClick", pos === -1 ? 740 : 480, 0.04);
                } else {
                    answers[idx] = i;
                    playSfx("playClick", 700, 0.04);
                }
                render();
            };
            optsWrap.appendChild(el);
        });

        document.getElementById("q-prev").disabled = idx === 0;
        document.getElementById("q-next").innerText = idx === activeQ.length - 1 ? "Завершить и проверить ✓" : "Далее →";
    }

    function prev() {
        if (idx > 0) {
            navDir = -1;
            idx--;
            playSfx("playClick", 540, 0.035);
            render();
        }
    }

    function next() {
        if (idx < activeQ.length - 1) {
            navDir = 1;
            idx++;
            playSfx("playClick", 640, 0.035);
            render();
        } else {
            finish();
        }
    }

    function checkCorrect(q, userAns) {
        const rightIndices = q.opts.map((o, i) => (o.c ? i : -1)).filter(i => i !== -1);
        if (q.type === "multi") {
            if (!Array.isArray(userAns) || userAns.length !== rightIndices.length) return false;
            return rightIndices.every(ri => userAns.includes(ri));
        }
        return userAns !== undefined && q.opts[userAns] && q.opts[userAns].c;
    }

    function finish() {
        clearInterval(timer);
        let score = 0, html = "";
        activeQ.forEach((q, i) => {
            const ok = checkCorrect(q, answers[i]);
            if (ok) score++;
            const rights = q.opts.filter(o => o.c).map(o => o.t).join("; ");
            const typeTag = q.type === "multi" ? " [несколько]" : "";
            html += `<div class="review-item">
                <b>${i + 1}. ${q.q}</b><span style="font-size:11px; color:var(--text-muted);">${typeTag}</span><br>
                <span style="color:${ok ? "var(--success)" : "var(--danger)"}; font-weight:800;">${ok ? "✓ Верно" : "✕ Ошибка"}</span> — ${rights}<br>
                <span style="color:var(--text-muted); font-size:12px;">${q.info}</span>
            </div>`;
        });

        const pct = Math.round((score / activeQ.length) * 100);
        if (pct > Number(localStorage.getItem("buben_best_score_v535") || 0)) {
            localStorage.setItem("buben_best_score_v535", String(pct));
        }

        document.getElementById("q-body-screen").style.display = "none";
        document.getElementById("q-result-screen").style.display = "block";

        // 4-уровневая система результатов (v6.5): цвет, звук, кубок, конфетти и комментарий
        const resCard = document.querySelector("#quiz-modal .quiz-modal-card");
        const gradeEl = document.getElementById("q-grade-pill");
        const trophyEl = document.getElementById("q-trophy-hero");
        const commentEl = document.getElementById("q-comment-box");
        const confettiEl = document.getElementById("q-confetti-layer");

        let tier = "fail";
        let gradeTxt = "❌ Допуск не получен • Требуется пересдача";
        let commentTxt = "Результат ниже проходного порога (50%). Изучите разбор ошибок ниже, повторите устройство БУ-24/8М, конус 60° и «УЗ-тень» в Разделах 01–03, затем попробуйте снова.";
        let trophyHtml = `<span class="q-trophy-ic fail">🚫</span>`;
        let g1 = "#e11d48", g2 = "#fb7185", valCol = "#f43f5e";

        if (pct >= 90) {
            tier = "perfect";
            gradeTxt = "🏆 Отлично! Эксперт «Бубен-Ультра» (БУ-24/8М)";
            commentTxt = "Безупречное владение теорией, физикой УЗ-подавления и нормативами ГОСТ Р 50840-95! Вы готовы к самостоятельной работе со стендом.";
            trophyHtml = `<span class="q-trophy-ic perfect">🏆</span><span class="q-trophy-glow"></span>`;
            g1 = "#d97706"; g2 = "#fbbf24"; valCol = "#f59e0b";
        } else if (pct >= 70) {
            tier = "good";
            gradeTxt = "✅ Хорошо • Допуск оператора подтверждён";
            commentTxt = "Уверенный уровень подготовки! Ключевые принципы защиты речевой информации усвоены. Просмотрите разбор ниже, чтобы довести результат до 100%.";
            trophyHtml = `<span class="q-trophy-ic good">🎖️</span>`;
            g1 = "#059669"; g2 = "#10b981"; valCol = "#10b981";
        } else if (pct >= 50) {
            tier = "mid";
            gradeTxt = "⚖️ Удовлетворительно • Базовый зачёт";
            commentTxt = "Базовый порог пройден, но есть пробелы. Обратите внимание на вопросы с несколькими вариантами ответа и формулы в Справочнике.";
            trophyHtml = `<span class="q-trophy-ic mid">📘</span>`;
            g1 = "#d97706"; g2 = "#f59e0b"; valCol = "#f59e0b";
        }

        if (resCard) {
            resCard.classList.remove("q-res-fail", "q-res-mid", "q-res-good", "q-res-perfect");
            resCard.classList.add(`q-res-${tier}`);
        }
        if (gradeEl) {
            gradeEl.innerText = gradeTxt;
            gradeEl.className = `q-grade-pill q-tier-${tier}`;
        }
        if (trophyEl) trophyEl.innerHTML = trophyHtml;
        if (commentEl) commentEl.innerText = commentTxt;

        const ringWrap = document.querySelector("#q-result-screen .ring-wrap");
        if (ringWrap) {
            ringWrap.classList.remove("r-fail", "r-mid", "r-good", "r-perfect");
            ringWrap.classList.add(`r-${tier}`);
        }
        const elapsed = Math.max(1, totalTime - timeLeft);
        const em = Math.floor(elapsed / 60), es = elapsed % 60;
        const statsEl = document.getElementById("q-res-stats");
        if (statsEl) {
            statsEl.innerHTML = `
                <div class="q-stat-chip ok"><small>Верно</small><strong class="mono">${score}</strong></div>
                <div class="q-stat-chip err"><small>Ошибок</small><strong class="mono">${activeQ.length - score}</strong></div>
                <div class="q-stat-chip"><small>Время</small><strong class="mono">${em}:${es < 10 ? "0" : ""}${es}</strong></div>
            `;
        }

        // Конфетти для идеального результата (>=90%)
        if (confettiEl) {
            confettiEl.innerHTML = "";
            if (tier === "perfect") {
                const colors = ["#fbbf24", "#10b981", "#38bdf8", "#f43f5e", "#a855f7"];
                for (let k = 0; k < 28; k++) {
                    const p = document.createElement("span");
                    p.className = "q-confetti-piece";
                    p.style.left = `${Math.random() * 100}%`;
                    p.style.background = colors[k % colors.length];
                    p.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
                    p.style.animationDuration = `${(1.6 + Math.random() * 1.1).toFixed(2)}s`;
                    confettiEl.appendChild(p);
                }
            }
        }

        playSfx("playQuizResult", tier);

        // Градиентное SVG-кольцо + плавный счётчик процентов 0% -> pct%
        const stop1 = document.getElementById("q-grad-1");
        const stop2 = document.getElementById("q-grad-2");
        if (stop1) stop1.setAttribute("stop-color", g1);
        if (stop2) stop2.setAttribute("stop-color", g2);

        const fg = document.getElementById("q-ring-fg");
        const valEl = document.getElementById("q-ring-val");
        if (valEl) {
            valEl.style.color = valCol;
            valEl.style.textShadow = `0 0 18px ${valCol}55`;
        }
        if (fg) {
            fg.style.stroke = `url(#q-res-grad)`;
            fg.style.transition = "none";
            fg.style.strokeDashoffset = "440";
            void fg.getBoundingClientRect();
            fg.style.transition = "stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)";
            const visualPct = pct === 0 ? 6 : pct;
            setTimeout(() => { fg.style.strokeDashoffset = String(440 - (440 * visualPct) / 100); }, 45);
        }

        // Анимация счётчика цифр
        const t0 = performance.now();
        const animNum = (now) => {
            const p = Math.min(1, (now - t0) / 950);
            const eased = 1 - Math.pow(1 - p, 3);
            if (valEl) valEl.innerText = `${Math.round(pct * eased)}%`;
            if (p < 1) requestAnimationFrame(animNum);
        };
        requestAnimationFrame(animNum);

        document.getElementById("q-summary").innerText = `Верных ответов: ${score} из ${activeQ.length}`;
        document.getElementById("q-review").innerHTML = html;

        if (window.BubenApp.Admin) {
            window.BubenApp.Admin.logEvent(`Пройдено тестирование: ${pct}% (${score}/${activeQ.length})`);
        }
        window.dispatchEvent(new Event("buben:quiz-finished"));
    }

    return { open, close, start, prev, next };
})();
