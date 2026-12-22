/* ==========================================================================
   ИНЖЕНЕРНЫЙ КАЛЬКУЛЯТОР ЗОНЫ ЗАЩИТЫ «БУБЕН-УЛЬТРА» v8.0 (+ HiDPI ГРАФИК)
   ========================================================================== */
window.BubenApp = window.BubenApp || {};

window.BubenApp.Calc = (function () {
    function drawGraph(speech, curDist, power, bonus) {
        const canvas = document.getElementById("canvas-calc-graph");
        if (!canvas || !canvas.parentElement) return;
        const rect = canvas.parentElement.getBoundingClientRect();
        const w = Math.floor(rect.width), h = Math.floor(rect.height);
        if (w <= 0 || h <= 0) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#101929");
        bg.addColorStop(1, "#070c14");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const padL = 42, padR = 18, padT = 24, padB = 28;
        const gw = w - padL - padR, gh = h - padT - padB;

        // Зона надёжной защиты ГОСТ (W < 15%)
        const y15 = padT + gh * (1 - 15 / 100);
        ctx.fillStyle = "rgba(16, 185, 129, 0.12)";
        ctx.fillRect(padL, y15, gw, padT + gh - y15);

        // Сетка
        ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
        ctx.lineWidth = 1;
        [0, 25, 50, 75, 100].forEach(v => {
            const y = padT + gh * (1 - v / 100);
            ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
            ctx.fillStyle = "#64748b"; ctx.font = "10px monospace";
            ctx.fillText(`${v}%`, 8, y + 3);
        });
        [0.5, 1.5, 2.5, 3.5, 4.5, 6.0].forEach(d => {
            const x = padL + ((d - 0.5) / 5.5) * gw;
            ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + gh); ctx.stroke();
            ctx.fillStyle = "#64748b"; ctx.font = "10px monospace";
            ctx.fillText(`${d}м`, x - 10, h - 9);
        });

        // Пунктирная линия нормы ГОСТ 15%
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(padL, y15); ctx.lineTo(w - padR, y15); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#34d399"; ctx.font = "700 9.5px monospace";
        ctx.fillText("НОРМА ГОСТ W < 15%", padL + 6, y15 - 5);

        // Кривая разборчивости W(r) от 0.5 до 6.0 м
        const calcW = (d) => {
            const loss = 20 * Math.log10(Math.max(0.3, d));
            const sp = Math.max(20, speech - loss + bonus);
            const jm = 48 + (power / 100) * 34 - loss * 0.85;
            const snr = sp - jm;
            return Math.max(2, Math.min(98, (snr + 16) * 2.7));
        };

        ctx.save();
        ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 8;
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
            const d = 0.5 + (i / 60) * 5.5;
            const wVal = calcW(d);
            const x = padL + ((d - 0.5) / 5.5) * gw;
            const y = padT + gh * (1 - wVal / 100);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        // Текущая рабочая точка пользователя
        const clampedD = Math.max(0.5, Math.min(6.0, curDist));
        const curW = calcW(clampedD);
        const mx = padL + ((clampedD - 0.5) / 5.5) * gw;
        const my = padT + gh * (1 - curW / 100);
        const ptCol = curW < 15 ? "#10b981" : (curW < 45 ? "#f59e0b" : "#f43f5e");

        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = ptCol;
        ctx.beginPath(); ctx.moveTo(mx, padT + gh); ctx.lineTo(mx, my); ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = ptCol;
        ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();

        ctx.fillStyle = "#f8fafc"; ctx.font = "700 10.5px monospace";
        ctx.fillText(`r=${curDist.toFixed(1)}м • W=${Math.round(curW)}%`, Math.min(w - 130, Math.max(padL + 6, mx - 44)), Math.max(15, my - 10));
    }

    function init() {
        const l0 = document.getElementById("calc-l0");
        const r = document.getElementById("calc-r");
        const pwr = document.getElementById("calc-pwr");
        const env = document.getElementById("calc-env");

        const sync = () => {
            const speech = Number(l0.value) || 70;
            const dist = Math.max(0.3, Number(r.value) || 1.5);
            const power = Number(pwr.value) || 80;
            const bonus = Number(env.value) || 0;

            const loss = 20 * Math.log10(dist);
            const speechAtDict = Math.max(20, speech - loss + bonus);
            const jammerEff = 48 + (power / 100) * 34 - loss * 0.85;
            const snr = speechAtDict - jammerEff;
            const w = Math.max(2, Math.min(98, Math.round((snr + 16) * 2.7)));

            document.getElementById("calc-out-spl").innerText = `${speechAtDict.toFixed(1)} дБ`;
            document.getElementById("calc-out-jam").innerText = `${jammerEff.toFixed(1)} дБ`;
            const snrEl = document.getElementById("calc-out-snr");
            snrEl.innerText = `${snr > 0 ? "+" : ""}${snr.toFixed(1)} дБ`;
            snrEl.className = "mono " + (snr <= -8 ? "ok" : (snr <= 4 ? "warn" : "alert"));

            const wEl = document.getElementById("calc-out-w");
            wEl.innerText = `${w}% (${w < 15 ? "ЗАЩИЩЕНО" : "РИСК"})`;
            wEl.className = "mono " + (w < 15 ? "ok" : (w < 45 ? "warn" : "alert"));

            drawGraph(speech, dist, power, bonus);
        };

        [l0, r, pwr, env].forEach(el => el && el.addEventListener("input", sync));

        // Быстрые пресеты помещений
        document.querySelectorAll("[data-calc-preset]").forEach(btn => {
            btn.onclick = () => {
                const [pl0, pr, ppwr, penv] = btn.dataset.calcPreset.split(",");
                l0.value = pl0; r.value = pr; pwr.value = ppwr; env.value = penv;
                if (window.BubenApp.Audio) window.BubenApp.Audio.playClick(680, 0.04);
                sync();
            };
        });

        window.addEventListener("resize", sync);
        sync();
    }

    return { init };
})();
