/* ==========================================================================
   3 HiDPI 2D-ХОЛСТА v7.5 — ТОЧНАЯ ОСЦИЛЛОГРАММА, ЖИВОЙ РЕЧЕВОЙ СПЕКТР И 2D-ГРАФИКА
   ========================================================================== */
window.BubenApp = window.BubenApp || {};

window.BubenApp.Canvas = (function () {
    let t = 0;
    const peakHold = new Array(48).fill(0);
    const barSmooth = new Array(48).fill(4);

    function prepare(canvas) {
        if (!canvas || !canvas.parentElement) return null;
        const rect = canvas.parentElement.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return null;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.floor(rect.width), h = Math.floor(rect.height);
        if (w <= 0 || h <= 0) return null;

        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
        }
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, w, h };
    }

    function drawStudioGrid(ctx, w, h) {
        const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
        bg.addColorStop(0, "#121c2c");
        bg.addColorStop(1, "#080d16");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(148, 163, 184, 0.055)";
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    }

    function computeField(state) {
        const powered = state.isPowered();
        const dist = Math.max(0.42, state.dictDistM || 2.0);
        const angleDeg = ((state.dictAngleDiff || 0) * 180) / Math.PI;
        const pwrNorm = Math.min(1.3, (state.power || 80) / 100);

        // Речь заметно затухает при удалении диктофона и усиливается вблизи
        const speechEff = Math.max(0.18, Math.min(1.05, 1.25 / Math.pow(dist, 0.75)));
        let uzEff = 0;
        let acEff = 0;

        if (powered) {
            if (state.uzOn) {
                const angFactor = angleDeg <= 26
                    ? Math.cos((angleDeg / 26) * (Math.PI / 4))
                    : Math.max(0, Math.cos(((angleDeg - 26) / 24) * (Math.PI / 2)) * 0.68);
                const shadowFactor = state.shadowed ? 0.10 : 1.0;
                const distFactor = Math.max(0.04, Math.min(1.05, 1.32 / Math.pow(dist, 1.18)));
                uzEff = Math.max(0, Math.min(1.3, pwrNorm * angFactor * shadowFactor * distFactor));
            }
            if (state.acOn) {
                const distFactorAc = Math.max(0.06, Math.min(1.05, 1.34 / Math.pow(dist, 0.92)));
                acEff = Math.max(0, Math.min(1.3, pwrNorm * distFactorAc));
            }
        }

        state.speechEff = speechEff;
        state.uzEff = uzEff;
        state.acEff = acEff;
    }

    // 1. ПРЕМИАЛЬНЫЙ ПЛАН СТОЛА: КОНЦЕНТРИЧЕСКИЕ КОЛЬЦА, ЛУЧ 60°, ТЕНЬ, ДИКТОФОН
    function drawPlacement(state) {
        const res = prepare(document.getElementById("canvas-placement"));
        if (!res) { computeField(state); return; }
        const { ctx, w, h } = res;
        drawStudioGrid(ctx, w, h);

        const cx = w * 0.22, cy = h * 0.50;
        const active = state.isPowered();
        const fuseFault = !state.fuseOk;
        const pwr = state.power / 100;
        const angleRad = (state.deviceAngle * Math.PI) / 180;
        const meterPx = w * 0.22;
        const maxUzR = (w * 0.60) * (0.45 + 0.55 * pwr);
        const maxAcR = (w * 0.48) * (0.45 + 0.55 * pwr);

        const tableGrad = ctx.createLinearGradient(w * 0.05, h * 0.10, w * 0.95, h * 0.86);
        tableGrad.addColorStop(0, "rgba(30, 44, 66, 0.52)");
        tableGrad.addColorStop(1, "rgba(15, 23, 38, 0.72)");
        ctx.fillStyle = tableGrad;
        ctx.strokeStyle = fuseFault ? "rgba(244, 63, 94, 0.55)" : "rgba(186, 142, 74, 0.34)";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(w * 0.05, h * 0.10, w * 0.90, h * 0.75, 20); ctx.fill(); ctx.stroke();

        ctx.save();
        ctx.beginPath(); ctx.roundRect(w * 0.05, h * 0.10, w * 0.90, h * 0.75, 20); ctx.clip();
        [1, 2, 3].forEach(m => {
            const r = m * meterPx;
            ctx.beginPath();
            ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
            ctx.setLineDash([3, 5]);
            ctx.arc(cx, cy, r, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
            ctx.font = "700 9px monospace";
            ctx.fillText(`${m} м`, cx + r - 18, cy - 5);
        });

        if (active && state.acOn) {
            const acGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxAcR);
            acGrad.addColorStop(0, "rgba(245, 158, 11, 0.22)");
            acGrad.addColorStop(0.7, "rgba(245, 158, 11, 0.07)");
            acGrad.addColorStop(1, "rgba(245, 158, 11, 0.01)");
            ctx.beginPath();
            ctx.fillStyle = acGrad;
            ctx.strokeStyle = "rgba(245, 158, 11, 0.50)";
            ctx.lineWidth = 1.4;
            ctx.arc(cx, cy, maxAcR, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        if (active && state.uzOn) {
            const halfCone = (30 * Math.PI) / 180;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, maxUzR, angleRad - halfCone, angleRad + halfCone);
            ctx.closePath();
            const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, maxUzR);
            grad.addColorStop(0, "rgba(56, 189, 248, 0.42)");
            grad.addColorStop(0.55, "rgba(14, 165, 233, 0.16)");
            grad.addColorStop(1, "rgba(56, 189, 248, 0.02)");
            ctx.fillStyle = grad; ctx.fill();
            ctx.strokeStyle = "rgba(56, 189, 248, 0.72)"; ctx.lineWidth = 1.6; ctx.stroke();

            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(angleRad) * maxUzR, cy + Math.sin(angleRad) * maxUzR);
            ctx.stroke();
            ctx.setLineDash([]);

            for (let i = 0; i < 5; i++) {
                const r = ((t * 72 + i * (maxUzR / 5)) % maxUzR);
                const alpha = Math.max(0, 0.82 - r / maxUzR);
                ctx.beginPath();
                ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
                ctx.lineWidth = 2.0;
                ctx.arc(cx, cy, r, angleRad - halfCone, angleRad + halfCone);
                ctx.stroke();
            }
        }

        const obsX = w * 0.48, obsY = h * 0.50;
        if (state.obstacleOn) {
            if (active && state.uzOn) {
                const topA = Math.atan2(obsY - 36 - cy, obsX - cx);
                const botA = Math.atan2(obsY + 36 - cy, obsX - cx);
                ctx.fillStyle = "rgba(5, 9, 16, 0.72)";
                ctx.beginPath();
                ctx.moveTo(obsX + 6, obsY - 36);
                ctx.lineTo(cx + Math.cos(topA) * w, cy + Math.sin(topA) * w);
                ctx.lineTo(cx + Math.cos(botA) * w, cy + Math.sin(botA) * w);
                ctx.lineTo(obsX + 6, obsY + 36);
                ctx.closePath();
                ctx.fill();
            }
            const obsGrad = ctx.createLinearGradient(obsX - 7, obsY - 38, obsX + 7, obsY + 38);
            obsGrad.addColorStop(0, "#78350f");
            obsGrad.addColorStop(1, "#451a03");
            ctx.fillStyle = obsGrad;
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.roundRect(obsX - 7, obsY - 38, 14, 76, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#fde68a"; ctx.font = "700 9.5px monospace";
            ctx.fillText("ПАПКА (УЗ-ТЕНЬ)", obsX - 44, obsY - 46);
        }
        ctx.restore();

        // Корпус «Бубен-Ультра»
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(angleRad);
        ctx.shadowColor = fuseFault ? "rgba(244,63,94,0.55)" : (active ? "rgba(16,185,129,0.45)" : "rgba(0,0,0,0.4)");
        ctx.shadowBlur = 14;
        const chGrad = ctx.createLinearGradient(-20, -26, 20, 26);
        chGrad.addColorStop(0, fuseFault ? "#4c1120" : "#334155");
        chGrad.addColorStop(1, fuseFault ? "#240810" : "#0f172a");
        ctx.fillStyle = chGrad;
        ctx.strokeStyle = fuseFault ? "#f43f5e" : (active ? "#10b981" : "#64748b");
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(-20, -26, 40, 52, 8); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;

        for (let k = -15; k <= 15; k += 10) {
            ctx.fillStyle = fuseFault ? "#f43f5e" : (active && state.uzOn ? "#38bdf8" : "#475569");
            ctx.beginPath(); ctx.arc(17, k, 2.7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = fuseFault ? "#f43f5e" : (active ? "#34d399" : "#475569");
        ctx.beginPath(); ctx.arc(-6, 0, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        if (fuseFault) {
            ctx.fillStyle = "#fb7185"; ctx.font = "800 10.5px monospace";
            ctx.fillText("⚡ АВАР 2А!", cx - 32, cy - 35);
        }
        ctx.fillStyle = "#e2e8f0"; ctx.font = "700 10px monospace";
        ctx.fillText("БУБЕН-УЛЬТРА", cx - 38, cy + 44);

        const dx = state.dictPos.x * w, dy = state.dictPos.y * h;
        const distPx = Math.hypot(dx - cx, dy - cy);
        const distM = (distPx / meterPx).toFixed(2);
        let diff = Math.abs(Math.atan2(dy - cy, dx - cx) - angleRad);
        while (diff > Math.PI) diff = Math.abs(diff - 2 * Math.PI);

        const shadowed = state.obstacleOn && dx > obsX && Math.abs(dy - obsY) < 42;
        const inUzCone = active && state.uzOn && distPx <= maxUzR && diff <= (30 * Math.PI) / 180;
        const inAcZone = active && state.acOn && distPx <= maxAcR;

        state.shadowed = shadowed;
        state.inUzCone = inUzCone;
        state.inAcZone = inAcZone;
        state.dictDistM = Number(distM);
        state.dictAngleDiff = diff;
        computeField(state);

        const uzWorks = state.uzEff > 0.28;
        const acWorks = state.acEff > 0.28;
        const suppressed = active && (uzWorks || acWorks) && state.smoothW < 25;

        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = suppressed ? "rgba(16, 185, 129, 0.72)" : "rgba(244, 63, 94, 0.72)";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(dx, dy); ctx.stroke();
        ctx.setLineDash([]);

        ctx.save();
        ctx.translate(dx, dy);
        const pulseR = 23 + Math.sin(t * 5) * 2.5;
        ctx.beginPath();
        ctx.fillStyle = suppressed ? "rgba(16, 185, 129, 0.14)" : "rgba(244, 63, 94, 0.16)";
        ctx.strokeStyle = suppressed ? "rgba(16, 185, 129, 0.65)" : "rgba(244, 63, 94, 0.75)";
        ctx.lineWidth = 1.6;
        ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = suppressed ? "#34d399" : "#fb7185";
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-11, -15, 22, 30, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = suppressed ? "rgba(16,185,129,0.28)" : "rgba(244,63,94,0.28)";
        ctx.fillRect(-7, -10, 14, 9);
        ctx.fillStyle = "#64748b";
        ctx.fillRect(-6, -15, 12, 3);
        ctx.fillStyle = suppressed ? "#10b981" : (Math.sin(t * 7) > 0 ? "#f43f5e" : "#881337");
        ctx.beginPath(); ctx.arc(0, 6, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        ctx.fillStyle = "#f8fafc"; ctx.font = "700 10.5px monospace";
        ctx.fillText(`ДИКТОФОН (${distM} м)`, dx - 48, dy + 38);

        ctx.fillStyle = fuseFault ? "rgba(88, 12, 28, 0.92)" : "rgba(8, 15, 26, 0.90)";
        ctx.beginPath(); ctx.roundRect(14, h - 34, w - 28, 22, 7); ctx.fill();
        ctx.fillStyle = suppressed ? "#34d399" : "#fb7185";
        ctx.font = "700 10px monospace";
        let msg = "";
        if (fuseFault) {
            msg = "⚡ АВАРИЯ: ПЕРЕГОРЕЛ ПРЕДОХРАНИТЕЛЬ 2 А — ПИТАНИЕ ЗАБЛОКИРОВАНО (РАЗДЕЛ 01)";
        } else if (suppressed) {
            msg = `✓ ПОДАВЛЕН (${uzWorks ? "УЗ" : ""}${uzWorks && acWorks ? " + " : ""}${acWorks ? "АКУСТ. ШУМ" : ""})  •  ПЕРЕТАЩИТЕ ДИКТОФОН`;
        } else if (shadowed && active && state.uzOn) {
            msg = "⚠ УЗ ПЕРЕКРЫТ ПАПКОЙ (УЗ-ТЕНЬ)! ВКЛЮЧИТЕ АКУСТИЧЕСКИЙ ШУМ";
        } else {
            msg = "⚠ СЛАБОЕ ПОДАВЛЕНИЕ — ПОВЕРНИТЕ ПРИБОР, ПРИБЛИЗЬТЕ ИЛИ ВКЛЮЧИТЕ КАНАЛЫ";
        }
        ctx.fillText(msg, 22, h - 19);
    }

    // 2. ФИЗИЧЕСКИ ТОЧНАЯ ОСЦИЛЛОГРАММА МИКРОФОНА + ЖИВОЙ РЕЧЕВОЙ СПЕКТР (v7.5)
    function drawScope(state) {
        const res = prepare(document.getElementById("canvas-scope"));
        if (!res) return;
        const { ctx, w, h } = res;
        drawStudioGrid(ctx, w, h);

        const active = state.isPowered();
        const fuseFault = !state.fuseOk;
        const spEff = state.speechEff || 0.7;
        const uzEff = active ? (state.uzEff || 0) : 0;
        const acEff = active ? (state.acEff || 0) : 0;
        const totalJam = Math.min(1.3, uzEff + acEff * 0.85);
        const micSpec = state.micLive ? window.BubenApp.Audio.getMicSpectrum() : null;

        const topMid = h * 0.27;
        const suppressed = active && (uzEff > 0.28 || acEff > 0.28) && state.smoothW < 25;
        const clipThresh = 36;

        // Верхняя строка статуса осциллограммы
        ctx.fillStyle = fuseFault ? "#fb7185" : (suppressed ? "#34d399" : "#94a3b8");
        ctx.font = "700 10px monospace";
        const oscStatus = fuseFault
            ? "⚡ АВАРИЯ 2 А — ЧИСТАЯ РЕЧЬ НА МИКРОФОНЕ!"
            : (micSpec ? "🎙️ ЖИВОЙ МИКРОФОН ПК + ПОМЕХА"
            : (suppressed ? "✓ КЛИППИНГ / ПОДАВЛЕНИЕ МИКРОФОНА" : (totalJam > 0.12 ? "◐ ЧАСТИЧНОЕ ИСКАЖЕНИЕ РЕЧИ" : "● ЧИСТАЯ РЕЧЬ НА ВХОДЕ ДИКТОФОНА")));
        ctx.fillText(oscStatus, 14, 19);

        // Индикатор W% и дистанции справа на графике
        const wBadge = `W:${Math.round(state.smoothW || 90)}% • ${(state.dictDistM || 2).toFixed(1)}м`;
        ctx.fillStyle = suppressed ? "#34d399" : "#fb7185";
        ctx.fillText(wBadge, Math.max(14, w - 122), 19);

        // Нулевая ось и пунктирные пороги клиппинга усилителя диктофона
        ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
        ctx.beginPath(); ctx.moveTo(14, topMid); ctx.lineTo(w - 14, topMid); ctx.stroke();
        if (uzEff > 0.20) {
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
            ctx.beginPath();
            ctx.moveTo(14, topMid - clipThresh); ctx.lineTo(w - 14, topMid - clipThresh);
            ctx.moveTo(14, topMid + clipThresh); ctx.lineTo(w - 14, topMid + clipThresh);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Реалистичная осциллограмма на микрофоне диктофона (слоговая речь + нелинейный клиппинг УЗ + баббл-шум)
        const waveCol = suppressed ? "#10b981" : (totalJam > 0.15 ? "#f59e0b" : "#f43f5e");
        ctx.save();
        ctx.shadowColor = waveCol;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.strokeStyle = waveCol;
        ctx.lineWidth = 2.0;

        for (let x = 14; x < w - 14; x += 2) {
            const nx = (x - 14) / Math.max(1, w - 28);
            // Живая речевая огибающая (слоговая модуляция + 3 гармоники голоса)
            const syllEnv = 0.35 + 0.65 * Math.abs(Math.sin(nx * 7.5 - t * 2.8) * Math.cos(nx * 3.1 + t * 1.4));
            const speechSig = (
                Math.sin(x * 0.055 - t * 6.2) * 0.58 +
                Math.sin(x * 0.125 - t * 9.4) * 0.28 +
                Math.sin(x * 0.210 + t * 4.8) * 0.14
            ) * (34 * spEff) * syllEnv;

            let y = speechSig;

            // Интермодуляционная перегрузка от УЗ 24 кГц (нелинейное детектирование и клиппинг!)
            if (uzEff > 0.02) {
                const hfBuzz = Math.sin(x * 0.62 - t * 26) * 26 * uzEff;
                const imSpikes = (Math.sin(x * 0.31 + t * 19) * Math.cos(x * 0.17 - t * 13)) * 34 * uzEff;
                const jitter = (Math.random() - 0.5) * 44 * uzEff;
                y = y * (1 + uzEff * 0.65) + hfBuzz + imSpikes + jitter;
                // Жёсткое ограничение (клиппинг) мембраны и предусилителя диктофона
                if (Math.abs(y) > clipThresh) {
                    y = Math.sign(y) * (clipThresh + (Math.abs(y) - clipThresh) * 0.12);
                }
            }

            // Акустический баббл-шум (плотный широкополосный многоголосый шум)
            if (acEff > 0.02) {
                const babble = (Math.sin(x * 0.19 + t * 12) * 16 + (Math.random() - 0.5) * 46) * acEff;
                y += babble;
            }

            y = Math.max(-42, Math.min(42, y));
            if (x === 14) ctx.moveTo(x, topMid - y); else ctx.lineTo(x, topMid - y);
        }
        ctx.stroke();
        ctx.restore();

        // Разделитель между осциллограммой и спектром
        ctx.strokeStyle = "rgba(255,255,255,0.09)";
        ctx.beginPath(); ctx.moveTo(12, h * 0.50); ctx.lineTo(w - 12, h * 0.50); ctx.stroke();

        const base = h - 24;
        const uzX = w * 0.68;
        ctx.fillStyle = "rgba(56, 189, 248, 0.07)";
        ctx.beginPath(); ctx.roundRect(uzX, h * 0.54, w - uzX - 12, base - h * 0.54, 8); ctx.fill();
        ctx.fillStyle = "#38bdf8"; ctx.font = "700 10px monospace";
        ctx.fillText(`УЗ (${state.uzFreq} кГц)`, uzX + 8, h * 0.60);
        ctx.fillStyle = "#94a3b8";
        ctx.fillText("РЕЧЕВОЙ СПЕКТР (0.3–4 кГц)", 14, h * 0.60);

        const bars = 46;
        const bw = (w - 28) / bars;

        // Линия текущего уровня маскировки в речевом диапазоне
        if (active && totalJam > 0.08) {
            const maskY = base - Math.min(78, 12 + totalJam * 56);
            ctx.setLineDash([3, 4]);
            ctx.strokeStyle = uzEff >= acEff ? "rgba(52, 211, 153, 0.45)" : "rgba(251, 191, 36, 0.45)";
            ctx.beginPath(); ctx.moveTo(14, maskY); ctx.lineTo(uzX - 6, maskY); ctx.stroke();
            ctx.setLineDash([]);
        }

        for (let i = 0; i < bars; i++) {
            const x = 14 + i * bw;
            const isSpeech = i >= 1 && i <= 14;
            const isUz = x >= uzX;
            let targetH = 3 + Math.random() * 2;
            let colTop = "#475569", colBot = "#1e293b";

            if (micSpec && i < micSpec.length) {
                targetH = Math.max(4, (micSpec[i] / 255) * 82);
                colTop = "#fb7185"; colBot = "#be123c";
            } else if (isSpeech) {
                // Живые 3 форманты речи (F1, F2, F3) — явно зависят от дистанции spEff!
                const f1 = Math.exp(-Math.pow((i - 3.5) / 2.2, 2));
                const f2 = Math.exp(-Math.pow((i - 8.2) / 2.6, 2)) * 0.85;
                const f3 = Math.exp(-Math.pow((i - 12.2) / 2.0, 2)) * 0.55;
                const speechMod = 0.48 + 0.52 * Math.abs(Math.sin(t * 4.4 + i * 0.55) * Math.cos(t * 2.1 - i * 0.3));
                targetH = (12 + (f1 + f2 + f3) * 54 * speechMod) * spEff;
                colTop = "#fb7185"; colBot = "#9f1239";
            }

            // Интермодуляционный шум от УЗ в речевом диапазоне (нарастает/падает плавно с uzEff)
            if (uzEff > 0.06 && i < 26) {
                const imShape = 0.65 + 0.35 * Math.sin(i * 0.45 + t * 8);
                const imNoise = (8 + (28 + Math.random() * 34) * imShape) * uzEff;
                if (imNoise > targetH) {
                    targetH = imNoise;
                    colTop = "#34d399"; colBot = "#047857";
                }
            }

            // Акустический баббл-шум (перекрывает речь и огибает преграды)
            if (acEff > 0.05 && i < 28) {
                const acShape = Math.exp(-Math.pow((i - 10) / 11, 2));
                const acBar = (10 + (32 + Math.random() * 32) * acShape) * acEff;
                if (acBar > targetH) {
                    targetH = acBar;
                    colTop = "#fbbf24"; colBot = "#b45309";
                }
            }

            // Ультразвуковой пик 24–26 кГц (чётко реагирует на угол 60°, дистанцию и УЗ-тень)
            if (isUz && active && state.uzOn) {
                const centerIdx = Math.floor(bars * 0.84);
                const peakShape = Math.exp(-Math.pow((i - centerIdx) / 3.2, 2));
                const uzPeak = Math.max(4, (10 + (54 + Math.random() * 20) * peakShape) * uzEff);
                targetH = uzPeak;
                colTop = uzEff > 0.24 ? "#38bdf8" : "#64748b";
                colBot = uzEff > 0.24 ? "#0369a1" : "#334155";
            }

            targetH = Math.min(84, targetH);
            // Плавное сглаживание высоты столбиков (живая инерция анализатора)
            barSmooth[i] += (targetH - barSmooth[i]) * 0.35;
            const bh = barSmooth[i];
            peakHold[i] = Math.max(bh, peakHold[i] - 0.95);

            const barGrad = ctx.createLinearGradient(x, base - bh, x, base);
            barGrad.addColorStop(0, colTop);
            barGrad.addColorStop(1, colBot);
            ctx.fillStyle = barGrad;
            ctx.beginPath(); ctx.roundRect(x, base - bh, Math.max(2, bw - 3), bh, [3, 3, 0, 0]); ctx.fill();

            if (peakHold[i] > 6) {
                ctx.fillStyle = colTop;
                ctx.fillRect(x, base - peakHold[i] - 3, Math.max(2, bw - 3), 2);
            }
        }

        ctx.fillStyle = "#64748b"; ctx.font = "10px monospace";
        ["0 кГц", "4 кГц", "10 кГц", "18 кГц", "26 кГц"].forEach((lbl, idx) => {
            ctx.fillText(lbl, 14 + idx * ((w - 64) / 4), h - 8);
        });
    }

    // 3. ПРОКАЧАННЫЙ РАЗРЕЗ КАПСУЛЯ МИКРОФОНА И НЕЛИНЕЙНОГО УСИЛИТЕЛЯ (v8.0)
    function drawPhysics(state) {
        const res = prepare(document.getElementById("canvas-physics"));
        if (!res) return;
        const { ctx, w, h } = res;
        const mid = h * 0.52;
        drawStudioGrid(ctx, w, h);

        const fuseFault = !state.fuseOk;
        const uzActive = state.isPowered() && state.uzOn;
        const micMode = state.physMicMode || "mems"; // mems | filtered | high
        const modeMult = micMode === "filtered" ? 0.25 : (micMode === "high" ? 1.35 : 1.0);
        const eff = uzActive ? Math.min(1.3, (state.uzEff || 0) * modeMult) : 0;
        const spEff = state.speechEff || 0.7;
        const overloaded = eff > 0.28;
        const thd = overloaded ? Math.min(98, Math.round(eff * 86)) : Math.round(eff * 14);

        // Обновление живой телеметрии усилителя под графиком
        const elThd = document.getElementById("phys-thd-val");
        const elSt = document.getElementById("phys-stage-val");
        if (elThd) {
            elThd.innerText = `${thd}%`;
            elThd.style.color = overloaded ? "#34d399" : "#fb7185";
        }
        if (elSt) {
            elSt.innerText = fuseFault ? "АВАРИЯ 2 А" : (overloaded ? "КЛИППИНГ (ПОДАВЛЕНО)" : (micMode === "filtered" ? "ФНЧ ОТСЕКАЕТ УЗ!" : "ЛИНЕЙНЫЙ (УТЕЧКА)"));
            elSt.style.color = overloaded ? "#34d399" : "#fb7185";
        }

        ctx.fillStyle = "#cbd5e1"; ctx.font = "700 10px monospace";
        ctx.fillText(`1. ВХОД: РЕЧЬ + УЗ ${state.uzFreq} кГц`, 14, 22);

        const xMem = w * 0.30;
        ctx.save();
        ctx.shadowColor = "#f43f5e"; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 2.2;
        for (let x = 14; x < xMem - 6; x += 2) {
            const y = Math.sin(x * 0.05 - t * 4.5) * (22 * spEff);
            if (x === 14) ctx.moveTo(x, mid - y); else ctx.lineTo(x, mid - y);
        }
        ctx.stroke();

        if (uzActive && (state.uzEff || 0) > 0.04) {
            ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 8;
            ctx.beginPath(); ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.6;
            for (let x = 14; x < xMem - 6; x += 2) {
                const y = Math.sin(x * 0.42 - t * 20) * (34 * Math.min(1.1, state.uzEff || 0));
                if (x === 14) ctx.moveTo(x, mid - y); else ctx.lineTo(x, mid - y);
            }
            ctx.stroke();
        }
        ctx.restore();

        // Блок 1: Капсюль с вибрирующей мембраной
        const memVib = Math.sin(t * 4.5) * 3.5 + (eff > 0.04 ? (Math.random() - 0.5) * 16 * eff : 0);
        const capGrad = ctx.createLinearGradient(xMem, mid - 58, xMem + 112, mid + 58);
        capGrad.addColorStop(0, "#1e293b");
        capGrad.addColorStop(1, "#0b111d");
        ctx.fillStyle = capGrad;
        ctx.strokeStyle = fuseFault ? "#f43f5e" : (overloaded ? "#38bdf8" : "#64748b");
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(xMem + 6, mid - 58, 112, 116, 13); ctx.fill(); ctx.stroke();

        // Золотая мембрана
        ctx.save();
        ctx.shadowColor = overloaded ? "#38bdf8" : "#fbbf24";
        ctx.shadowBlur = overloaded ? 14 : 6;
        ctx.strokeStyle = overloaded ? "#38bdf8" : "#fbbf24";
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(xMem + memVib, mid - 44); ctx.lineTo(xMem + memVib, mid + 44); ctx.stroke();
        ctx.restore();

        // Треугольник операционного усилителя (ОУ) внутри капсюля
        const ax = xMem + 32, ay = mid;
        ctx.fillStyle = overloaded ? "rgba(56, 189, 248, 0.18)" : "rgba(148, 163, 184, 0.12)";
        ctx.strokeStyle = overloaded ? "#38bdf8" : "#94a3b8";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ax, ay - 22); ctx.lineTo(ax + 38, ay); ctx.lineTo(ax, ay + 22); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Индикатор CLIP! на усилителе
        ctx.fillStyle = overloaded ? (Math.sin(t * 14) > 0 ? "#f43f5e" : "#fbbf24") : "#10b981";
        ctx.beginPath(); ctx.arc(xMem + 96, mid - 38, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#cbd5e1"; ctx.font = "700 8.5px monospace";
        ctx.fillText(overloaded ? "CLIP!" : "OK", xMem + 82, mid - 22);

        // Мини-график ВАХ (нелинейное насыщение усилителя)
        const gx = xMem + 76, gy = mid + 18;
        ctx.strokeStyle = "rgba(148,163,184,0.35)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(gx - 12, gy); ctx.lineTo(gx + 30, gy); ctx.moveTo(gx + 9, gy - 16); ctx.lineTo(gx + 9, gy + 16); ctx.stroke();
        ctx.strokeStyle = overloaded ? "#fbbf24" : "#34d399"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let k = -12; k <= 12; k += 2) {
            const vx = gx + 9 + k;
            const vy = gy - Math.tanh(k * (overloaded ? 0.35 : 0.12)) * 13;
            if (k === -12) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.stroke();

        ctx.fillStyle = "#cbd5e1"; ctx.font = "700 9.5px monospace";
        ctx.fillText("МЕМБРАНА", xMem - 16, mid + 76);
        ctx.fillText("ПРЕДУСИЛИТЕЛЬ ОУ", xMem + 16, mid - 64);

        // Блок 2: Выходной сигнал в памяти диктофона
        const outStart = xMem + 126, outEnd = w - 16;
        ctx.fillStyle = overloaded ? "#34d399" : "#fb7185"; ctx.font = "700 10px monospace";
        ctx.fillText(
            fuseFault ? "2. ЗАПИСЬ: ЧИСТАЯ РЕЧЬ (АВАРИЯ 2 А!)" :
            (overloaded ? `2. ЗАПИСЬ: ИНТЕРМОДУЛЯЦИЯ (THD ${thd}%)` : "2. ЗАПИСЬ: ЧИСТАЯ РЕЧЬ (УТЕЧКА!)"),
            outStart, 22
        );

        ctx.strokeStyle = "rgba(148,163,184,0.18)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(outStart, mid); ctx.lineTo(outEnd, mid); ctx.stroke();

        ctx.save();
        ctx.shadowColor = overloaded ? "#10b981" : "#f43f5e";
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.strokeStyle = overloaded ? "#34d399" : "#fb7185";
        ctx.lineWidth = 2.2;
        for (let x = outStart; x < outEnd; x += 2) {
            let y = Math.sin((x - outStart) * 0.05 - t * 4.5) * (23 * spEff);
            if (eff > 0.04) {
                y = y + (Math.random() - 0.5) * 94 * eff + Math.sin(x * 0.29 - t * 16) * 28 * eff;
                if (Math.abs(y) > 34) y = Math.sign(y) * (34 + (Math.abs(y) - 34) * 0.14);
                y = Math.max(-44, Math.min(44, y));
            }
            if (x === outStart) ctx.moveTo(x, mid - y); else ctx.lineTo(x, mid - y);
        }
        ctx.stroke();
        ctx.restore();
    }

    function exportPng(canvasId, name) {
        const c = document.getElementById(canvasId);
        if (!c) return;
        const a = document.createElement("a");
        a.download = name; a.href = c.toDataURL("image/png"); a.click();
    }

    function start(getState, onTick) {
        function loop() {
            const st = getState();
            if (!st.paused) t += 0.028;
            drawPlacement(st);
            drawScope(st);
            drawPhysics(st);
            if (onTick) onTick();
            requestAnimationFrame(loop);
        }
        loop();
    }

    return { start, exportPng };
})();
