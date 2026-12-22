/* ==========================================================================
   ЗВУКОВОЙ ДВИЖОК «БУБЕН-УЛЬТРА» v6.3
   (Чистый тембр, реальная зависимость от дистанции, угла 60°, УЗ-тени и аварии 2 А)
   ========================================================================== */
window.BubenApp = window.BubenApp || {};

window.BubenApp.Audio = (function () {
    let ctx = null;
    let nodes = [];
    let live = null;
    let micStream = null;
    let micAnalyser = null;
    let micFreqData = null;
    let uiSoundsEnabled = localStorage.getItem("buben_uisound") !== "false";

    function ensure() {
        if (!ctx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            ctx = new Ctx();
        }
        if (ctx.state === "suspended") ctx.resume();
    }

    function setUiSounds(val) {
        uiSoundsEnabled = !!val;
        localStorage.setItem("buben_uisound", String(uiSoundsEnabled));
    }

    function playClick(freq, dur, force) {
        if (!uiSoundsEnabled && !force) return;
        try {
            ensure();
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(freq || 580, now);
            gain.gain.setValueAtTime(0.036, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (dur || 0.045));
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + (dur || 0.045));
        } catch (e) {}
    }

    function playModal(open) {
        if (!uiSoundsEnabled) return;
        try {
            ensure();
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(open ? 420 : 540, now);
            osc.frequency.exponentialRampToValueAtTime(open ? 640 : 360, now + 0.09);
            gain.gain.setValueAtTime(0.032, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + 0.11);
        } catch (e) {}
    }

    function playChime() {
        if (!uiSoundsEnabled) return;
        try {
            ensure();
            const now = ctx.currentTime;
            [523.25, 659.25, 783.99].forEach((f, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(f, now + idx * 0.055);
                gain.gain.setValueAtTime(0.03, now + idx * 0.055);
                gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.16);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(now + idx * 0.055);
                osc.stop(now + idx * 0.055 + 0.17);
            });
        } catch (e) {}
    }

    function playError() {
        if (!uiSoundsEnabled) return;
        try {
            ensure();
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.linearRampToValueAtTime(160, now + 0.12);
            gain.gain.setValueAtTime(0.03, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(now); osc.stop(now + 0.14);
        } catch (e) {}
    }

    function stop() {
        nodes.forEach(n => { try { n.stop && n.stop(); n.disconnect && n.disconnect(); } catch (e) {} });
        nodes = [];
        live = null;
    }

    async function toggleMic() {
        if (micStream) {
            micStream.getTracks().forEach(tr => tr.stop());
            micStream = null; micAnalyser = null; micFreqData = null;
            return false;
        }
        try {
            ensure();
            micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const src = ctx.createMediaStreamSource(micStream);
            micAnalyser = ctx.createAnalyser();
            micAnalyser.fftSize = 128;
            src.connect(micAnalyser);
            micFreqData = new Uint8Array(micAnalyser.frequencyBinCount);
            return true;
        } catch (e) {
            micStream = null; micAnalyser = null; micFreqData = null;
            return false;
        }
    }

    function getMicSpectrum() {
        if (!micAnalyser || !micFreqData) return null;
        micAnalyser.getByteFrequencyData(micFreqData);
        return micFreqData;
    }

    // Плавная модуляция звука по единой физической модели (state.uzEff, state.acEff, state.speechEff)
    function update(state) {
        if (!live || !ctx) return;
        const now = ctx.currentTime;
        const powered = state.isPowered();

        const speechEff = state.speechEff !== undefined ? state.speechEff : 0.7;
        const uzEff = powered ? (state.uzEff || 0) : 0;
        const acEff = powered ? (state.acEff || 0) : 0;

        // Полезный речевой сигнал (всегда слышен, если включено прослушивание, чуть тише на дистанции)
        const speechVol = 0.055 * (0.45 + 0.55 * speechEff);
        live.vGain.gain.setTargetAtTime(speechVol, now, 0.05);

        if (!powered) {
            live.uzGain.gain.setTargetAtTime(0.0001, now, 0.04);
            live.acGain.gain.setTargetAtTime(0.0001, now, 0.04);
            live.uhfGain.gain.setTargetAtTime(0.0001, now, 0.04);
            return;
        }

        // 1. УЗ-треск (чёткий, не приглушённый) — слышен в режиме «Запись диктофона»
        const uzVol = state.dictView ? Math.min(0.32, uzEff * 0.30) : 0.0001;
        live.uzGain.gain.setTargetAtTime(uzVol, now, 0.05);
        // Широкий диапазон фильтра (1400–8500 Гц): близко — звонкий жёсткий треск, далеко — мягче и тише
        live.uzFilter.frequency.setTargetAtTime(1400 + uzEff * 7100, now, 0.05);

        // 2. Акустический баббл-шум — чистый речевой диапазон (350–3800 Гц), плавно затихает с дистанцией
        const acVol = Math.min(0.24, acEff * (state.dictView ? 0.22 : 0.16));
        live.acGain.gain.setTargetAtTime(acVol, now, 0.05);

        // 3. Едва заметный ВЧ-призвук УЗ для «Уха человека» (только вблизи)
        const uhfVol = (!state.dictView && state.uzOn) ? Math.min(0.015, uzEff * 0.014) : 0.0001;
        live.uhfGain.gain.setTargetAtTime(uhfVol, now, 0.05);
    }

    function play(state) {
        ensure();
        if (live) {
            update(state);
            return;
        }

        const now = ctx.currentTime;
        const sr = ctx.sampleRate;
        const len = sr * 2;

        // Канал 0: Чёткий речеподобный тестовый сигнал (слоговая каденция, без гудения)
        const spBuf = ctx.createBuffer(1, len, sr);
        const spData = spBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            const tSec = i / sr;
            const syl = Math.max(0, Math.sin(2 * Math.PI * 3.2 * tSec)); // слоговой ритм ~3 Гц
            const f0 = 165 + 28 * Math.sin(2 * Math.PI * 1.4 * tSec);
            const tone = Math.sin(2 * Math.PI * f0 * tSec) * 0.55
                       + Math.sin(2 * Math.PI * f0 * 2.0 * tSec) * 0.30
                       + Math.sin(2 * Math.PI * f0 * 3.0 * tSec) * 0.15;
            spData[i] = tone * (0.25 + 0.75 * syl);
        }
        const vSrc = ctx.createBufferSource();
        vSrc.buffer = spBuf; vSrc.loop = true;
        const vGain = ctx.createGain();
        vGain.gain.setValueAtTime(0.001, now);
        vSrc.connect(vGain); vGain.connect(ctx.destination);
        vSrc.start(now);

        // Канал 1: Чёткий интермодуляционный УЗ-треск (высокочастотный клиппинг без бубнения)
        const uzBuf = ctx.createBuffer(1, len, sr);
        const uzData = uzBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            const spike = Math.random() > 0.94 ? (Math.random() * 2 - 1) * 1.5 : 0;
            const buzz = Math.sin(i * 0.24) * 0.30;
            uzData[i] = Math.max(-1, Math.min(1, w * 0.55 + buzz + spike));
        }
        const uzSrc = ctx.createBufferSource();
        uzSrc.buffer = uzBuf; uzSrc.loop = true;
        const uzHp = ctx.createBiquadFilter();
        uzHp.type = "highpass"; uzHp.frequency.setValueAtTime(650, now); // убираем мутный низ
        const uzFilter = ctx.createBiquadFilter();
        uzFilter.type = "lowpass"; uzFilter.frequency.setValueAtTime(5200, now);
        const uzGain = ctx.createGain();
        uzGain.gain.setValueAtTime(0.0001, now);
        uzSrc.connect(uzHp); uzHp.connect(uzFilter); uzFilter.connect(uzGain); uzGain.connect(ctx.destination);
        uzSrc.start(now);

        // Канал 2: Акустический речеподобный баббл-шум
        const acBuf = ctx.createBuffer(1, len, sr);
        const acData = acBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            const env = 0.45 + 0.55 * Math.abs(Math.sin(i * 0.0032) * Math.cos(i * 0.0019));
            acData[i] = Math.max(-1, Math.min(1, w * 0.72 * env));
        }
        const acSrc = ctx.createBufferSource();
        acSrc.buffer = acBuf; acSrc.loop = true;
        const acFilter = ctx.createBiquadFilter();
        acFilter.type = "bandpass"; acFilter.frequency.setValueAtTime(1450, now); acFilter.Q.setValueAtTime(0.7, now);
        const acGain = ctx.createGain();
        acGain.gain.setValueAtTime(0.0001, now);
        acSrc.connect(acFilter); acFilter.connect(acGain); acGain.connect(ctx.destination);
        acSrc.start(now);

        // Канал 3: Едва слышимый ВЧ-призвук для режима «Ухо человека»
        const uOsc = ctx.createOscillator();
        const uhfGain = ctx.createGain();
        uOsc.type = "sine"; uOsc.frequency.setValueAtTime(14800, now);
        uhfGain.gain.setValueAtTime(0.0001, now);
        uOsc.connect(uhfGain); uhfGain.connect(ctx.destination);
        uOsc.start(now);

        nodes = [vSrc, vGain, uzSrc, uzHp, uzFilter, uzGain, acSrc, acFilter, acGain, uOsc, uhfGain];
        live = { vGain, uzGain, uzFilter, acGain, uhfGain };
        update(state);
    }

    
    // 4 уникальных звуковых сценария для итогов тестирования (v6.5)
    function playQuizResult(tier) {
        if (!uiSoundsEnabled) return;
        try {
            ensure();
            const now = ctx.currentTime;
            const playTone = (freq, start, dur, type, vol) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = type || "sine";
                osc.frequency.setValueAtTime(freq, now + start);
                gain.gain.setValueAtTime(vol || 0.045, now + start);
                gain.gain.exponentialRampToValueAtTime(0.0008, now + start + dur);
                osc.connect(gain); gain.connect(ctx.destination);
                osc.start(now + start);
                osc.stop(now + start + dur + 0.02);
            };

            if (tier === "fail") {
                // Низкий балл (<50%): нисходящий тревожно-грустный мотив
                playTone(311.13, 0.00, 0.18, "sawtooth", 0.032);
                playTone(277.18, 0.16, 0.20, "sawtooth", 0.032);
                playTone(233.08, 0.34, 0.36, "triangle", 0.045);
            } else if (tier === "mid") {
                // Средний балл (50-69%): спокойный нейтральный двойной сигнал
                playTone(440.00, 0.00, 0.14, "sine", 0.04);
                playTone(493.88, 0.15, 0.22, "sine", 0.04);
            } else if (tier === "good") {
                // Хороший балл (70-89%): чистый мажорный аккорд
                [523.25, 659.25, 783.99].forEach((f, i) => playTone(f, i * 0.08, 0.24, "sine", 0.045));
            } else {
                // Идеальный балл (>=90%): торжественная изящная фанфара с финальным аккордом
                playTone(523.25, 0.00, 0.14, "triangle", 0.045);
                playTone(659.25, 0.10, 0.14, "triangle", 0.045);
                playTone(783.99, 0.20, 0.14, "triangle", 0.045);
                playTone(1046.50, 0.32, 0.55, "sine", 0.055);
                playTone(783.99, 0.32, 0.50, "sine", 0.032);
                playTone(659.25, 0.32, 0.50, "sine", 0.030);
            }
        } catch (e) {}
    }

    return { play, update, stop, playClick, playModal, playChime, playError, playQuizResult, setUiSounds, toggleMic, getMicSpectrum };
})();
