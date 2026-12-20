import './vendor/stardew-ui/src/styles/tokens.css';
import './vendor/stardew-ui/src/styles/nine-slice.css';
import './vendor/stardew-ui/src/styles/components.css';
import './styles/theme-numerology.css';
import './styles/app.css';
import './styles/animations.css';
import './styles/print.css';

import {
  initSdvButtons,
  initSdvModals,
  initSdvTabs,
  setSdvSoundHandler,
} from './vendor/stardew-ui/src/components/stardew-ui.js';

import {
  renderArtifactSvg,
  renderGrid3x3Svg,
  renderLoShuSvg,
  renderPyramidSvg,
  renderWave9Svg,
} from './charts/pixel-charts';
import { SITE_CONFIG } from './config/site-config';
import { getChaldeanCompound } from './content/chaldean-compounds';
import { LOVE_SCIENCE_TIPS } from './content/love-content';
import { buildAiPrompts } from './content/prompts';
import { SCIENCE_SOURCES, TIPI_ITEMS } from './content/science-sources';
import {
  CHALLENGE_CONTENT,
  getArchetype,
  ISOLATED_CONTENT,
  KARMIC_DEBT_CONTENT,
  PERSONAL_YEAR_CONTENT,
} from './content/shared-numbers';
import {
  buildSoloLoveProfile,
  computeCoupleCompatibility,
  computeFullReading,
  scoreTipiBigFive,
  todayIsoDate,
  type CompatibilityDynamics,
  type FullReading,
  type NumberMetric,
  type NumerologySystem,
  type StepTrace,
  type ThemeMode,
  type TipiBigFiveResult,
  type YRuleMode,
} from './engines';
import { initAmbientCanvas, type AmbientCanvasController } from './ui/ambient-canvas';
import { createCozyAudioEngine, type CozyAudioController } from './ui/audio-engine';
import { initPixelDatePicker, type PixelDatePickerHandle } from './ui/pixel-datepicker';
import { renderPngStatCard } from './ui/png-card';
import { initPointerParticles, type PointerParticlesController } from './ui/pointer-particles';
import { deleteSaveSlot, loadSaveSlots, upsertSaveSlot } from './ui/save-slots';
import { runTypewriter } from './ui/typewriter';
import { buildShareUrl, parseShareUrl } from './ui/url-share';

const SYSTEM_DEFAULT_THEME: Record<NumerologySystem, ThemeMode> = {
  phillips: 'day',
  modern: 'dusk',
  chaldean: 'night',
};

const SYSTEM_LABELS: Record<NumerologySystem, string> = {
  phillips: 'Hệ 1: Nhân Số Học David A. Phillips',
  modern: 'Hệ 2: Pythagoras Hiện Đại (Decoz / Goodwin)',
  chaldean: 'Hệ 3: Chaldean (Cheiro) & Lưới Lạc Thư',
};

let activeSystem: NumerologySystem = 'phillips';
let currentReading: FullReading | null = null;
let traceRegistry = new Map<string, StepTrace>();
let userQuestionDraft = '';
let pngRatio: '9:16' | '1:1' = '9:16';
let pngHideRealName = true;
let datePicker: PixelDatePickerHandle | null = null;
let ambientCanvas: AmbientCanvasController | null = null;
let pointerParticles: PointerParticlesController | null = null;
let audioEngine: CozyAudioController | null = null;
let tipiAnswers: number[] = Array(10).fill(4);
let tipiResult: TipiBigFiveResult | null = null;
let tipiExpanded = false;
let partnerDatePicker: PixelDatePickerHandle | null = null;
let partnerDraft = {
  familyMiddleName: '',
  givenName: '',
  nickname: '',
  birthDate: '1996-05-20',
};
let partnerReading: FullReading | null = null;
let coupleExpanded = false;

function esc(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer: number | undefined;
function showToast(msg: string) {
  const el = document.getElementById('bn-toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

async function copyText(text: string, successMsg: string) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg);
  }
}

function setTheme(theme: ThemeMode) {
  document.documentElement.setAttribute('data-theme', theme);
  ambientCanvas?.setTheme(theme);
  pointerParticles?.setTheme(theme);
  audioEngine?.setTheme(theme);
  document.querySelectorAll<HTMLButtonElement>('[data-set-theme]').forEach((btn) => {
    const active = btn.dataset.setTheme === theme;
    btn.classList.toggle('sdv-frame-btn-amber', active);
    btn.classList.toggle('sdv-frame-btn', !active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function setActiveSystem(sys: NumerologySystem, autoTheme = true) {
  activeSystem = sys;
  if (autoTheme) setTheme(SYSTEM_DEFAULT_THEME[sys]);

  document.querySelectorAll<HTMLButtonElement>('[data-pick-system]').forEach((card) => {
    const sel = card.dataset.pickSystem === sys;
    card.classList.toggle('is-selected', sel);
    card.setAttribute('aria-checked', String(sel));
  });

  document.querySelectorAll<HTMLButtonElement>('[data-switch-system]').forEach((btn) => {
    const sel = btn.dataset.switchSystem === sys;
    btn.classList.toggle('sdv-frame-btn-amber', sel);
    btn.classList.toggle('sdv-frame-btn', !sel);
  });

  if (currentReading) renderAllTabs(currentReading);
}

function registerTrace(id: string, trace: StepTrace): string {
  traceRegistry.set(id, trace);
  return `<button type="button" class="bn-trace-btn" data-open-trace="${esc(id)}">Soi phép tính</button>`;
}

function openTraceModal(id: string) {
  const trace = traceRegistry.get(id);
  const modal = document.getElementById('trace-modal');
  const titleEl = document.getElementById('trace-modal-title');
  const formulaEl = document.getElementById('trace-modal-formula');
  const bodyEl = document.getElementById('trace-modal-body');
  if (!trace || !modal || !titleEl || !formulaEl || !bodyEl) return;

  titleEl.textContent = trace.title;
  formulaEl.textContent = `Công thức: ${trace.formula}`;

  const wordsHtml = trace.words?.length
    ? `
      <div>
        <div class="sdv-label">Phân rã từng chữ cái (Xanh lá = Nguyên âm • Viền đỏ = Chữ Y):</div>
        ${trace.words
          .map(
            (w) => `
          <div class="bn-letter-row">
            ${w.letters
              .map(
                (l) => `
              <span class="bn-letter-chip ${l.isVowel ? 'is-vowel' : ''} ${l.isY ? 'is-y' : ''}" title="${esc(l.yReason || (l.isVowel ? 'Nguyên âm' : 'Phụ âm'))}">
                <strong>${esc(l.char)}</strong>
                <span>${l.value}</span>
              </span>`
              )
              .join('')}
          </div>
          ${w.letters
            .filter((l) => l.isY && l.yReason)
            .map((l) => `<p class="sdv-body-text sdv-muted" style="font-size:18px;">• Chữ Y trong "${esc(w.word)}": ${esc(l.yReason!)}</p>`)
            .join('')}
        `
          )
          .join('')}
      </div>
    `
    : '';

  const stepsHtml =
    trace.steps.length <= 1
      ? `<p class="sdv-body-text" style="margin:0;">${esc(trace.steps[0] ?? '')}</p>`
      : `<div class="bn-stack" style="gap: 6px;">${trace.steps
          .map((s, i) => `<p class="sdv-body-text" style="margin:0;"><strong>Bước ${i + 1}:</strong> ${esc(s)}</p>`)
          .join('')}</div>`;

  const noteHtml = trace.note
    ? `<p class="sdv-body-text" style="padding: 6px 10px; background: rgba(250,147,5,0.2); border-left: 4px solid var(--sdv-wood-mid);">${esc(trace.note)}</p>`
    : '';

  bodyEl.innerHTML = `${wordsHtml}${stepsHtml}${noteHtml}`;
  modal.hidden = false;
  audioEngine?.playSfx('open');
}

function metricCard(id: string, label: string, metric: NumberMetric, desc: string): string {
  return `
    <div class="sdv-9slice sdv-frame-parchment bn-metric-card">
      <div>
        <div class="bn-metric-card__top">
          <span class="bn-metric-card__label">${esc(label)}</span>
          <span class="bn-metric-card__val">${esc(metric.display)}</span>
        </div>
        <p class="bn-metric-card__desc">${esc(desc)}</p>
      </div>
      ${registerTrace(id, metric.trace)}
    </div>
  `;
}

function renderOverviewTab(r: FullReading) {
  const el = document.getElementById('tab-panel-overview');
  if (!el) return;

  const { phillips, modern, chaldean } = r;

  if (activeSystem === 'phillips') {
    const rn = phillips.rulingNumber;
    const arch = getArchetype(rn.value);
    const py = phillips.cycles.personalYear;
    const pyInfo = PERSONAL_YEAR_CONTENT[py.value];

    el.innerHTML = `
      <div class="sdv-9slice sdv-frame-parchment sdv-card bn-hero">
        <div class="sdv-9slice sdv-frame-slot bn-hero__crest">
          ${renderArtifactSvg(rn.value, 60)}
          <div class="bn-hero__number">${esc(rn.display)}</div>
          <span class="sdv-label">${esc(arch.artifactName)}</span>
        </div>
        <div class="bn-stack">
          <div>
            <span class="sdv-subtitle">CON SỐ CHỦ ĐẠO (DAVID A. PHILLIPS)</span>
            <h2 class="sdv-title">${esc(arch.title)}</h2>
            <div class="bn-keywords">${arch.keywords.map((k) => `<span class="bn-tag">${esc(k)}</span>`).join('')}</div>
          </div>
          <p class="sdv-body-text bn-typewriter" data-tw-summary>${esc(arch.summary)}</p>
          <p class="sdv-body-text"><strong>Điểm mạnh:</strong> ${esc(arch.strengths)}</p>
          <p class="sdv-body-text"><strong>Bài học trưởng thành:</strong> ${esc(arch.growth)}</p>
          <p class="sdv-body-text sdv-muted"><strong>Gợi ý nghề nghiệp:</strong> ${esc(arch.careerHint)}</p>
          <div>${registerTrace('ph-rn', rn.trace)}</div>
        </div>
      </div>

      <div class="bn-metrics-grid">
        ${metricCard('ph-py', `Năm Cá Nhân (${r.input.referenceDate.slice(0, 4)})`, py, `${pyInfo.theme}: ${pyInfo.advice}`)}
        ${metricCard('ph-pm', 'Tháng Cá Nhân', phillips.cycles.personalMonth, 'Nhịp năng lượng chủ đạo trong tháng dương lịch hiện tại.')}
        ${metricCard('ph-pd', 'Ngày Cá Nhân Hôm Nay', phillips.cycles.personalDay, 'Gợi ý trọng tâm hành động cho ngày hôm nay.')}
        <div class="sdv-9slice sdv-frame-parchment bn-metric-card">
          <div class="bn-metric-card__top">
            <span class="bn-metric-card__label">Mũi Tên Sức Mạnh / Trống</span>
            <span class="bn-metric-card__val">${phillips.birthChart.strengthArrows.length} / ${phillips.birthChart.weaknessArrows.length}</span>
          </div>
          <p class="bn-metric-card__desc">
            Mạnh: ${esc(phillips.birthChart.strengthArrows.map((a) => a.id).join(', ') || 'Chưa có')} •
            Trống: ${esc(phillips.birthChart.weaknessArrows.map((a) => a.id).join(', ') || 'Không có')}
          </p>
        </div>
      </div>
    `;
    runTypewriter(el.querySelector<HTMLElement>('[data-tw-summary]'), arch.summary, 22, () => {
      audioEngine?.playSfx('type');
    });
    return;
  }

  if (activeSystem === 'modern') {
    const lp = modern.lifePath;
    const arch = getArchetype(lp.value);

    el.innerHTML = `
      <div class="sdv-9slice sdv-frame-parchment sdv-card bn-hero">
        <div class="sdv-9slice sdv-frame-slot bn-hero__crest">
          ${renderArtifactSvg(lp.value, 60)}
          <div class="bn-hero__number">${esc(lp.display)}</div>
          <span class="sdv-label">${esc(arch.artifactName)}</span>
        </div>
        <div class="bn-stack">
          <div>
            <span class="sdv-subtitle">CHỈ SỐ ĐƯỜNG ĐỜI (PYTHAGORAS HIỆN ĐẠI — 3 BƯỚC)</span>
            <h2 class="sdv-title">${esc(arch.title)}</h2>
            <div class="bn-keywords">${arch.keywords.map((k) => `<span class="bn-tag">${esc(k)}</span>`).join('')}</div>
          </div>
          <p class="sdv-body-text bn-typewriter" data-tw-summary>${esc(arch.summary)}</p>
          <p class="sdv-body-text"><strong>Điểm mạnh:</strong> ${esc(arch.strengths)}</p>
          <p class="sdv-body-text"><strong>Định hướng phát triển:</strong> ${esc(arch.growth)}</p>
          <div>${registerTrace('mod-lp', lp.trace)}</div>
        </div>
      </div>

      <h3 class="sdv-subtitle">Bộ 5 Chỉ Số Cốt Lõi &amp; Các Chỉ Số Phụ Chuyên Sâu</h3>
      <div class="bn-metrics-grid">
        ${metricCard('mod-exp', 'Sứ Mệnh (Expression)', modern.expression, getArchetype(modern.expression.value).title)}
        ${metricCard(
          'mod-soul',
          'Linh Hồn (Soul Urge)',
          modern.soulUrge,
          modern.soulUrge.value === 0
            ? 'Họ tên hiện tại chưa có nguyên âm để rút gọn.'
            : `Khát khao sâu thẳm: ${getArchetype(modern.soulUrge.value).keywords.join(', ')}.`
        )}
        ${metricCard(
          'mod-pers',
          'Nhân Cách (Personality)',
          modern.personality,
          modern.personality.value === 0
            ? 'Họ tên hiện tại chưa có phụ âm để rút gọn.'
            : `Ấn tượng bên ngoài: ${getArchetype(modern.personality.value).keywords.join(', ')}.`
        )}
        ${metricCard('mod-bd', 'Ngày Sinh (Birthday)', modern.birthday, `Năng khiếu bẩm sinh ngày ${r.input.birthDate.slice(8, 10)}.`)}
        ${metricCard('mod-mat', 'Trưởng Thành (Maturity)', modern.maturity, 'Mục tiêu chín muồi rõ nét dần từ tuổi 35–40+.')}
        ${metricCard('mod-bal', 'Cân Bằng (Balance)', modern.balance, 'Phản ứng bản năng giúp giữ thăng bằng khi áp lực.')}
        ${metricCard('mod-rt', 'Tư Duy Lý Trí (Tên Chính)', modern.rationalThought, `Cách phân tích & ra quyết định từ Tên chính "${r.input.givenName}".`)}
      </div>
    `;
    runTypewriter(el.querySelector<HTMLElement>('[data-tw-summary]'), arch.summary, 22, () => {
      audioEngine?.playSfx('type');
    });
    return;
  }

  // Chaldean Overview
  const destArch = getArchetype(chaldean.destinyNumber.value);
  const cheiroComp = getChaldeanCompound(chaldean.cheiroName.compound);
  const goodmanComp = getChaldeanCompound(chaldean.goodmanName.compound);

  el.innerHTML = `
    <div class="sdv-9slice sdv-frame-parchment sdv-card bn-hero">
      <div class="sdv-9slice sdv-frame-slot bn-hero__crest">
        ${renderArtifactSvg(chaldean.destinyNumber.value, 60)}
        <div class="bn-hero__number">${esc(chaldean.destinyNumber.display)}</div>
        <span class="sdv-label">${esc(chaldean.destinyPlanet.western.split('(')[0].trim())}</span>
      </div>
      <div class="bn-stack">
        <div>
          <span class="sdv-subtitle">SỐ ĐỊNH MỆNH CHALDEAN (BHAGYANK) • ${esc(chaldean.destinyPlanet.western)} / ${esc(chaldean.destinyPlanet.vedic)}</span>
          <h2 class="sdv-title">${esc(destArch.title)}</h2>
          <div class="bn-keywords">
            <span class="bn-tag">${esc(chaldean.destinyPlanet.element)}</span>
            ${destArch.keywords.map((k) => `<span class="bn-tag">${esc(k)}</span>`).join('')}
          </div>
        </div>
        <p class="sdv-body-text bn-typewriter" data-tw-summary>${esc(destArch.summary)}</p>
        <p class="sdv-body-text sdv-muted">
          <strong>Tên đang đọc theo Chaldean:</strong> "${esc(chaldean.activeNameUsed)}" (${chaldean.activeNameSource === 'nickname' ? 'từ ô Biệt danh / Tên thường gọi' : 'từ ô Tên chính vì Biệt danh trống hoặc không có chữ cái'}).
        </p>
        <div>${registerTrace('ch-dest', chaldean.destinyNumber.trace)}</div>
      </div>
    </div>

    <div class="bn-metrics-grid">
      ${metricCard(
        'ch-psychic',
        'Số Ngày Sinh (Psychic / Mulank)',
        chaldean.psychicNumber,
        `Hành tinh chủ quản: ${chaldean.psychicPlanet.western} (${chaldean.psychicPlanet.vedic}).`
      )}
      ${metricCard(
        'ch-cheiro',
        `Số Tên — Kiểu Cheiro ("${chaldean.activeNameUsed}")`,
        chaldean.cheiroName,
        cheiroComp ? `${cheiroComp.symbolName} (${cheiroComp.categoryLabelVi}): ${cheiroComp.meaning}` : 'Số đơn Chaldean thuần túy.'
      )}
      ${metricCard(
        'ch-goodman',
        `Số Tên — Kiểu Goodman ("${chaldean.activeNameUsed}")`,
        chaldean.goodmanName,
        goodmanComp ? `${goodmanComp.symbolName} (${goodmanComp.categoryLabelVi}): ${goodmanComp.meaning}` : 'Tổng chữ cái nhỏ hơn 10.'
      )}
      ${metricCard(
        'ch-full',
        'Tham chiếu Họ Tên Đầy Đủ',
        chaldean.fullBirthNameGoodman,
        'Tính bằng bảng Chaldean 1–8 trên toàn bộ Họ tên khai sinh để đối chiếu thêm.'
      )}
    </div>
  `;
  runTypewriter(el.querySelector<HTMLElement>('[data-tw-summary]'), destArch.summary, 22, () => {
    audioEngine?.playSfx('type');
  });
}

function renderChartsTab(r: FullReading) {
  const el = document.getElementById('tab-panel-charts');
  if (!el) return;

  if (activeSystem === 'phillips') {
    const { birthChart, nameChart, combinedChart } = r.phillips;
    el.innerHTML = `
      <h2 class="sdv-title">Biểu Đồ 3×3 Pitago (David A. Phillips)</h2>
      <p class="sdv-body-text sdv-muted">Đường xanh lá = Mũi tên Sức mạnh • Đường nét đứt đỏ = Mũi tên Trống • Ô viền nét đứt = Số Cô lập.</p>

      <div class="bn-charts-row">
        <div class="sdv-9slice sdv-frame-parchment bn-chart-box">
          <strong class="sdv-subtitle">1. Biểu Đồ Ngày Sinh</strong>
          ${renderGrid3x3Svg(birthChart, 'Biểu đồ Ngày sinh 3x3')}
        </div>
        <div class="sdv-9slice sdv-frame-parchment bn-chart-box">
          <strong class="sdv-subtitle">2. Biểu Đồ Tên Khai Sinh</strong>
          ${renderGrid3x3Svg(nameChart, 'Biểu đồ Tên 3x3')}
        </div>
        <div class="sdv-9slice sdv-frame-parchment bn-chart-box">
          <strong class="sdv-subtitle">3. Biểu Đồ Tổng Hợp</strong>
          ${renderGrid3x3Svg(combinedChart, 'Biểu đồ Tổng hợp 3x3')}
        </div>
      </div>

      <div class="bn-charts-row">
        <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
          <h3 class="sdv-subtitle">Mũi Tên Sức Mạnh (Biểu đồ Ngày sinh)</h3>
          ${
            birthChart.strengthArrows.length
              ? birthChart.strengthArrows
                  .map((a) => `<p class="sdv-body-text"><span class="bn-tag bn-tag--fortunate">${a.id}</span> <strong>${esc(a.nameVi)}:</strong> ${esc(a.shortDesc)}</p>`)
                  .join('')
              : '<p class="sdv-body-text sdv-muted">Chưa có trục 3 số liền mạch trên Biểu đồ Ngày sinh (hãy xem Biểu đồ Tổng hợp xem tên của bạn lấp đầy được mũi tên nào!).</p>'
          }
        </div>
        <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
          <h3 class="sdv-subtitle">Mũi Tên Trống &amp; Số Cô Lập</h3>
          ${
            birthChart.weaknessArrows.length
              ? birthChart.weaknessArrows
                  .map((a) => `<p class="sdv-body-text"><span class="bn-tag bn-tag--caution">${a.id}</span> <strong>${esc(a.nameVi)}:</strong> ${esc(a.shortDesc)}</p>`)
                  .join('')
              : '<p class="sdv-body-text">Tuyệt vời! Bạn không có Mũi tên Trống nào trên Biểu đồ Ngày sinh.</p>'
          }
          ${
            birthChart.isolatedNumbers.length
              ? `<hr class="sdv-divider"/>` +
                birthChart.isolatedNumbers
                  .map((n) => `<p class="sdv-body-text"><strong>Số ${n} cô lập:</strong> ${esc(ISOLATED_CONTENT[n])}</p>`)
                  .join('')
              : ''
          }
        </div>
      </div>
    `;
    return;
  }

  if (activeSystem === 'modern') {
    const m = r.modern;
    el.innerHTML = `
      <h2 class="sdv-title">Bản Đồ Tâm Lý Chuyên Sâu (Pythagoras Hiện Đại)</h2>

      <div class="bn-charts-row">
        <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
          <h3 class="sdv-subtitle">Nợ Nghiệp (Karmic Debt: 13/14/16/19)</h3>
          ${
            m.karmicDebts.length
              ? m.karmicDebts
                  .map(
                    (k) => `
                  <p class="sdv-body-text">
                    <span class="bn-tag bn-tag--caution">${k.code} (${esc(k.source)})</span><br/>
                    <strong>${esc(KARMIC_DEBT_CONTENT[k.code].title)}:</strong> ${esc(KARMIC_DEBT_CONTENT[k.code].lesson)}
                  </p>`
                  )
                  .join('')
              : '<p class="sdv-body-text">Không ghi nhận Nợ Nghiệp (13/14/16/19) trong 5 chỉ số cốt lõi.</p>'
          }
        </div>

        <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
          <h3 class="sdv-subtitle">Đam Mê Ẩn, Bài Học Nghiệp &amp; Cầu Nối</h3>
          <p class="sdv-body-text"><strong>Đam Mê Ẩn (Hidden Passion):</strong> Số <strong>${m.hiddenPassion.digits.join(', ')}</strong> (xuất hiện ${m.hiddenPassion.maxCount} lần trong họ tên).</p>
          <p class="sdv-body-text"><strong>Bài Học Nghiệp (Số thiếu 1–9):</strong> ${m.karmicLessons.length ? m.karmicLessons.join(', ') : 'Đầy đủ cả 9 số!'}</p>
          <p class="sdv-body-text"><strong>Sức Mạnh Tiềm Thức (Subconscious Self):</strong> <strong>${m.subconsciousSelf} / 9</strong></p>
          <hr class="sdv-divider"/>
          <p class="sdv-body-text"><strong>Cầu Nối Đường Đời ↔ Sứ Mệnh:</strong> ${m.bridges.lifePathExpression}</p>
          <p class="sdv-body-text"><strong>Cầu Nối Linh Hồn ↔ Nhân Cách:</strong> ${m.bridges.soulPersonality === null ? 'Không xác định (thiếu nguyên âm/phụ âm)' : m.bridges.soulPersonality}</p>
        </div>
      </div>

      <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <h3 class="sdv-subtitle">4 Thử Thách Cuộc Đời (Challenges — Cho phép số 0)</h3>
        <div class="bn-metrics-grid">
          ${m.challenges
            .map(
              (c) => `
            <div class="bn-subcard bn-metric-card">
              <div class="bn-metric-card__top">
                <span class="bn-metric-card__label">${esc(c.label)}</span>
                <span class="bn-metric-card__val">${c.value}</span>
              </div>
              <p class="bn-metric-card__desc">${esc(CHALLENGE_CONTENT[c.value])}</p>
              <span class="bn-metric-card__trace-line">Phép tính: ${esc(c.trace)}</span>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;
    return;
  }

  // Chaldean Charts: Lo Shu Grid + Word-by-Word Compound Analysis
  const ch = r.chaldean;
  const cheiroComp = getChaldeanCompound(ch.cheiroName.compound);
  const goodmanComp = getChaldeanCompound(ch.goodmanName.compound);

  el.innerHTML = `
    <h2 class="sdv-title">Lưới Lạc Thư (Lo Shu Grid) &amp; Số Ghép Chaldean</h2>
    <div class="bn-charts-row">
      <div class="sdv-9slice sdv-frame-parchment bn-chart-box">
        <strong class="sdv-subtitle">Lưới Lạc Thư từ Ngày Sinh</strong>
        ${renderLoShuSvg(ch.loShu)}
        <p class="sdv-body-text sdv-muted" style="font-size:18px; text-align:center;">
          Vàng = Đường chéo Quyết tâm (4-5-6) • Xanh dương = Đường chéo Tâm linh (2-5-8)
        </p>
      </div>

      <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <h3 class="sdv-subtitle">Các Trục Lưới Lạc Thư Hoàn Chỉnh</h3>
        ${
          ch.loShu.planes.filter((p) => p.complete).length
            ? ch.loShu.planes
                .filter((p) => p.complete)
                .map((p) => `<p class="sdv-body-text"><span class="bn-tag bn-tag--fortunate">${p.id}</span> ${esc(p.nameVi)}</p>`)
                .join('')
            : '<p class="sdv-body-text sdv-muted">Chưa có trục 3 số đầy đủ trên Lưới Lạc Thư ngày sinh.</p>'
        }
        <hr class="sdv-divider"/>
        <h3 class="sdv-subtitle">Giải Mã Từng Từ Trong Tên "${esc(ch.activeNameUsed)}"</h3>
        ${ch.words
          .map((w) => {
            const comp = getChaldeanCompound(w.compound);
            return `<p class="sdv-body-text">
              <strong>${esc(w.word)}</strong> = ${w.rawSum} → <strong>${w.single}</strong>
              ${comp ? `<span class="bn-tag bn-tag--${comp.category}">${comp.number}: ${esc(comp.symbolName)} (${esc(comp.categoryLabelVi)})</span>` : ''}
            </p>`;
          })
          .join('')}
      </div>
    </div>

    <div class="bn-charts-row">
      ${[
        ['Tổng Kiểu Cheiro (Từng từ)', ch.cheiroName.display, cheiroComp],
        ['Tổng Kiểu Goodman (Cả tên)', ch.goodmanName.display, goodmanComp],
      ]
        .map(
          ([title, disp, comp]) => `
        <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
          <div class="bn-metric-card__top">
            <span class="sdv-subtitle">${esc(String(title))}</span>
            <span class="bn-metric-card__val">${esc(String(disp))}</span>
          </div>
          ${
            comp && typeof comp === 'object'
              ? `<p class="sdv-body-text"><span class="bn-tag bn-tag--${comp.category}">${esc(comp.categoryLabelVi)}</span> <strong>${esc(comp.symbolName)}</strong></p>
                 <p class="sdv-body-text">${esc(comp.meaning)}</p>`
              : '<p class="sdv-body-text sdv-muted">Tổng nhỏ hơn 10 nên chỉ đọc theo số đơn &amp; hành tinh chủ quản tương ứng.</p>'
          }
        </div>`
        )
        .join('')}
    </div>
  `;
}

function renderCyclesTab(r: FullReading) {
  const el = document.getElementById('tab-panel-cycles');
  if (!el) return;

  const peaks = activeSystem === 'modern' ? r.modern.pinnacles : r.phillips.pyramids;
  const peakTitle =
    activeSystem === 'modern'
      ? '4 Đỉnh Cao (Pinnacles — Pythagoras Hiện Đại, giữ Master 11/22/33)'
      : 'Kim Tự Tháp 4 Đỉnh Cao (David A. Phillips — Đỉnh 3/4 giữ 10/11)';
  const cycles = r.phillips.cycles;
  const pyInfo = PERSONAL_YEAR_CONTENT[cycles.personalYear.value];

  el.innerHTML = `
    <h2 class="sdv-title">Chu Kỳ Cuộc Đời &amp; Sóng 9 Năm Cá Nhân</h2>

    <div class="bn-charts-row">
      <div class="sdv-9slice sdv-frame-parchment bn-chart-box">
        <strong class="sdv-subtitle">${esc(peakTitle)}</strong>
        ${renderPyramidSvg(peaks, peakTitle)}
      </div>

      <div class="sdv-9slice sdv-frame-parchment bn-chart-box">
        <strong class="sdv-subtitle">Sóng 9 Năm Cá Nhân (Đổi mốc 01/01 dương lịch)</strong>
        ${renderWave9Svg(cycles.wave9Years)}
        <p class="sdv-body-text" style="text-align:center;">
          <strong>Năm ${r.input.referenceDate.slice(0, 4)} — Năm Cá Nhân ${cycles.personalYear.display}: ${esc(pyInfo.theme)}</strong><br/>
          ${esc(pyInfo.advice)}
        </p>
      </div>
    </div>

    <div class="bn-metrics-grid">
      ${peaks
        .map(
          (p) => `
        <div class="sdv-9slice sdv-frame-parchment bn-metric-card">
          <div class="bn-metric-card__top">
            <span class="bn-metric-card__label">Đỉnh Cao ${p.index} (${p.peakAge} tuổi • ${p.peakYear})</span>
            <span class="bn-metric-card__val">${esc(p.display)}</span>
          </div>
          <p class="bn-metric-card__desc">${esc(getArchetype(p.value).title)}</p>
          <span class="bn-metric-card__trace-line">${esc(p.trace)}</span>
        </div>`
        )
        .join('')}
    </div>

    <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
      <h3 class="sdv-subtitle">3 Chu Kỳ Lớn (Period Cycles — Pythagoras Hiện Đại)</h3>
      <div class="bn-row">
        ${r.modern.periodCycles
          .map(
            (pc) => `<span class="bn-tag">Chu kỳ ${pc.index} (${esc(pc.ageRange)}): Số ${esc(pc.display)}</span>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderCompareTab(r: FullReading) {
  const el = document.getElementById('tab-panel-compare');
  if (!el) return;

  el.innerHTML = `
    <h2 class="sdv-title">Đối Chiếu Khách Quan 3 Trường Phái</h2>
    <p class="sdv-body-text">
      ${
        r.comparison.hasCoreDifference
          ? 'Hồ sơ của bạn có <strong>sự khác biệt thú vị</strong> giữa các hệ — hoàn toàn bình thường do khác phương pháp cộng và quy tắc số đặc biệt. Xem bảng giải thích bên dưới:'
          : 'Cả 3 hệ cho ra cùng con số cốt lõi ngày sinh, nhưng vẫn bổ sung những góc nhìn khác biệt ở tên gọi và biểu đồ:'
      }
    </p>

    <div class="bn-table-wrap">
      <table class="bn-table">
        <thead>
          <tr>
            <th>Hạng mục</th>
            <th>Hệ 1: David Phillips</th>
            <th>Hệ 2: Pythagoras Hiện Đại</th>
            <th>Hệ 3: Chaldean (Cheiro)</th>
            <th>Vì sao có sự khác nhau?</th>
          </tr>
        </thead>
        <tbody>
          ${r.comparison.diffs
            .map(
              (d) => `
            <tr>
              <td><strong>${esc(d.topic)}</strong></td>
              <td>${esc(d.phillips)}</td>
              <td>${esc(d.modern)}</td>
              <td>${esc(d.chaldean)}</td>
              <td>${esc(d.explanation)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

function dynamicsTagClass(d: CompatibilityDynamics): string {
  if (d === 'harmony') return 'bn-tag--fortunate';
  if (d === 'complement') return 'bn-tag--transform';
  return 'bn-tag--caution';
}

function renderLoveTab(r: FullReading) {
  const el = document.getElementById('tab-panel-love');
  if (!el) return;

  partnerDatePicker?.destroy();
  partnerDatePicker = null;

  const solo = buildSoloLoveProfile(r, activeSystem);
  const slots = loadSaveSlots();
  const couple = partnerReading ? computeCoupleCompatibility(r, partnerReading) : null;

  const quickSlotsHtml = slots.length
    ? `
      <div class="bn-stack" style="gap: 6px;">
        <span class="sdv-label">Chọn nhanh Người Ấy từ Save Slots trên máy bạn:</span>
        <div class="bn-slots-bar">
          ${slots
            .map(
              (s, i) => `
            <button type="button" class="bn-save-chip bn-save-chip--pick" data-pick-partner-slot="${esc(s.id)}">
              Slot ${i + 1}: ${esc(s.label)}
            </button>`
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const partnerFormHtml = coupleExpanded
    ? `
      <div class="bn-stack no-print">
        ${quickSlotsHtml}
        <form id="partner-form" class="bn-stack" novalidate>
          <div class="bn-form-grid">
            <div class="sdv-field">
              <label class="sdv-label" for="partner-family">Họ &amp; Tên đệm Người Ấy *</label>
              <input id="partner-family" type="text" maxlength="80" class="sdv-9slice sdv-frame-input sdv-input" placeholder="VD: Trần Minh" value="${esc(partnerDraft.familyMiddleName)}" required />
            </div>
            <div class="sdv-field">
              <label class="sdv-label" for="partner-given">Tên chính Người Ấy *</label>
              <input id="partner-given" type="text" maxlength="40" class="sdv-9slice sdv-frame-input sdv-input" placeholder="VD: Khang" value="${esc(partnerDraft.givenName)}" required />
            </div>
            <div class="sdv-field">
              <label class="sdv-label" for="partner-nick">Biệt danh Người Ấy (tùy chọn, dùng cho Chaldean)</label>
              <input id="partner-nick" type="text" maxlength="60" class="sdv-9slice sdv-frame-input sdv-input" placeholder="Có thể để trống" value="${esc(partnerDraft.nickname)}" />
            </div>
            <div class="sdv-field">
              <label class="sdv-label" for="partner-dob-display">Ngày sinh Người Ấy * (DD/MM/YYYY)</label>
              <div class="bn-dp">
                <input id="partner-dob" type="hidden" value="${esc(partnerDraft.birthDate)}" />
                <div class="bn-dp__control">
                  <input id="partner-dob-display" type="text" maxlength="10" inputmode="numeric" class="sdv-9slice sdv-frame-input sdv-input" placeholder="DD/MM/YYYY" autocomplete="off" required />
                  <button id="btn-partner-dob-picker" type="button" class="sdv-9slice sdv-frame-btn-amber sdv-btn bn-dp__toggle" aria-label="Mở lịch chọn ngày sinh Người Ấy" title="Chọn ngày sinh trên lịch pixel">
                    <svg width="20" height="20" viewBox="0 0 10 10" shape-rendering="crispEdges" class="sdv-pixelated" aria-hidden="true">
                      <rect x="2" y="0" width="1" height="2" fill="#44121C"/>
                      <rect x="7" y="0" width="1" height="2" fill="#44121C"/>
                      <rect x="0" y="1" width="10" height="9" fill="#44121C"/>
                      <rect x="1" y="2" width="8" height="2" fill="#D43200"/>
                      <rect x="1" y="4" width="8" height="5" fill="#FFF0BA"/>
                      <rect x="2" y="5" width="1" height="1" fill="#5B2B2A"/>
                      <rect x="4" y="5" width="2" height="1" fill="#5B2B2A"/>
                      <rect x="7" y="5" width="1" height="1" fill="#5B2B2A"/>
                      <rect x="2" y="7" width="1" height="1" fill="#5B2B2A"/>
                      <rect x="4" y="7" width="2" height="1" fill="#FA9305" class="bn-cal-day"/>
                    </svg>
                  </button>
                </div>
                <div id="partner-dob-popover" class="sdv-9slice sdv-frame-parchment bn-dp__popover" hidden></div>
              </div>
            </div>
          </div>
          <div class="bn-row">
            <button type="submit" class="sdv-9slice sdv-frame-btn-amber sdv-btn" data-sdv-sound="none">
              <span class="sdv-icon sdv-icon--star" aria-hidden="true"></span>
              So Khớp 3 Hệ Ngay
            </button>
            ${
              partnerReading
                ? `<button type="button" id="btn-clear-partner" class="sdv-9slice sdv-frame-btn sdv-btn">Xóa hồ sơ Người Ấy</button>`
                : ''
            }
          </div>
          <div id="partner-form-error" class="bn-error" role="alert" hidden></div>
        </form>
      </div>
    `
    : '';

  const coupleResultHtml = couple
    ? `
      <div class="bn-stack">
        <hr class="sdv-divider" />
        <div class="bn-metric-card__top" style="flex-wrap: wrap;">
          <h3 class="sdv-subtitle">Đối Chiếu Tương Hợp: ${esc(couple.personALabel)} &amp; ${esc(couple.personBLabel)}</h3>
          <button type="button" id="btn-copy-love-prompt" class="sdv-9slice sdv-frame-btn-amber sdv-btn no-print">
            Copy AI Prompt Cặp Đôi
          </button>
        </div>
        <div class="bn-science-grid">
          <article class="bn-subcard bn-stack">
            <span class="bn-tag ${dynamicsTagClass(couple.phillips.dynamics)}">HỆ 1 PHILLIPS • ${esc(couple.phillips.dynamicsLabelVi)}</span>
            <h4 class="sdv-subtitle">Chủ Đạo ${esc(couple.phillips.rulingA)} ↔ ${esc(couple.phillips.rulingB)}</h4>
            <p class="sdv-body-text">${esc(couple.phillips.summaryVi)}</p>
            <p class="sdv-body-text bn-note-sm">
              <strong>Bổ khuyết Biểu đồ 3×3:</strong><br/>
              • Điểm chung ngày sinh: ${couple.phillips.sharedDigits.length ? couple.phillips.sharedDigits.join(', ') : 'Ít số trùng — góc nhìn đa dạng'}<br/>
              • ${esc(couple.personALabel)} bù cho ${esc(couple.personBLabel)}: <strong>${couple.phillips.aFillsForB.length ? couple.phillips.aFillsForB.join(', ') : 'Không thiếu thêm'}</strong><br/>
              • ${esc(couple.personBLabel)} bù cho ${esc(couple.personALabel)}: <strong>${couple.phillips.bFillsForA.length ? couple.phillips.bFillsForA.join(', ') : 'Không thiếu thêm'}</strong>
            </p>
            ${
              couple.phillips.arrowsAFilledByB.length || couple.phillips.arrowsBFilledByA.length
                ? `<p class="sdv-body-text sdv-muted bn-note-sm">
                    ${couple.phillips.arrowsAFilledByB.length ? `• ${esc(couple.personBLabel)} giúp phá Mũi tên Trống của ${esc(couple.personALabel)}: ${esc(couple.phillips.arrowsAFilledByB.join(', '))}.<br/>` : ''}
                    ${couple.phillips.arrowsBFilledByA.length ? `• ${esc(couple.personALabel)} giúp phá Mũi tên Trống của ${esc(couple.personBLabel)}: ${esc(couple.phillips.arrowsBFilledByA.join(', '))}.` : ''}
                  </p>`
                : ''
            }
          </article>

          <article class="bn-subcard bn-stack">
            <span class="bn-tag bn-tag--transform">HỆ 2 PYTHAGORAS HIỆN ĐẠI</span>
            <h4 class="sdv-subtitle">3 Trục Cốt Lõi &amp; Cầu Nối Cặp Đôi (${couple.modern.coupleBridge})</h4>
            ${couple.modern.axes
              .map(
                (ax) => `
              <div>
                <p class="sdv-body-text" style="margin:0;">
                  <strong>${esc(ax.axisVi)}:</strong> ${esc(ax.valueA)} ↔ ${esc(ax.valueB)}
                  <span class="bn-tag ${dynamicsTagClass(ax.dynamics)}">${esc(ax.dynamicsLabelVi)}</span>
                </p>
                <p class="sdv-body-text sdv-muted bn-note-sm" style="margin:2px 0 0;">${esc(ax.explanationVi)}</p>
              </div>`
              )
              .join('')}
            <p class="sdv-body-text bn-note-sm"><strong>${esc(couple.modern.bridgeNoteVi)}</strong></p>
          </article>

          <article class="bn-subcard bn-stack">
            <span class="bn-tag ${dynamicsTagClass(couple.chaldean.destinyEval.dynamics)}">HỆ 3 CHALDEAN (CHEIRO)</span>
            <h4 class="sdv-subtitle">Hành Tinh Chủ Quản Cặp Đôi</h4>
            <p class="sdv-body-text" style="margin:0;">
              <strong>Định Mệnh (Bhagyank):</strong> ${esc(couple.chaldean.destinyA)} ↔ ${esc(couple.chaldean.destinyB)}
              <span class="bn-tag ${dynamicsTagClass(couple.chaldean.destinyEval.dynamics)}">${esc(couple.chaldean.destinyEval.labelVi)}</span>
            </p>
            <p class="sdv-body-text sdv-muted bn-note-sm">${esc(couple.chaldean.destinyEval.detailVi)}</p>
            <p class="sdv-body-text" style="margin:0;">
              <strong>Ngày Sinh (Psychic):</strong> ${esc(couple.chaldean.psychicA)} ↔ ${esc(couple.chaldean.psychicB)}
              <span class="bn-tag ${dynamicsTagClass(couple.chaldean.psychicEval.dynamics)}">${esc(couple.chaldean.psychicEval.labelVi)}</span>
            </p>
            <p class="sdv-body-text sdv-muted bn-note-sm">${esc(couple.chaldean.psychicEval.detailVi)}</p>
          </article>

          <article class="bn-subcard bn-stack">
            <span class="bn-tag bn-tag--fortunate">GÓC NHÌN KHOA HỌC CẶP ĐÔI</span>
            <h4 class="sdv-subtitle">Độ Tuổi, Nhịp Sinh Học &amp; Giao Tiếp</h4>
            <p class="sdv-body-text bn-note-sm">${esc(couple.science.ageStageNoteVi)}</p>
            <p class="sdv-body-text bn-note-sm">${esc(couple.science.chronotypeNoteVi)}</p>
            <p class="sdv-body-text sdv-muted bn-note-sm">${esc(couple.science.groundingNoteVi)}</p>
          </article>
        </div>
      </div>
    `
    : '';

  el.innerHTML = `
    <h2 class="sdv-title">Tình Yêu &amp; Tương Hợp Cặp Đôi (3 Hệ + Tâm Lý Học)</h2>

    <div class="bn-science-grid">
      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--fortunate">1 • PHONG CÁCH YÊU (SỐ ${esc(solo.coreDisplay)})</span>
        <h3 class="sdv-subtitle">${esc(solo.coreProfile.styleTitleVi)}</h3>
        <p class="sdv-body-text"><strong>Nhu cầu cảm xúc cốt lõi:</strong> ${esc(solo.coreProfile.emotionalNeedVi)}</p>
        <p class="sdv-body-text"><strong>Điểm mạnh khi yêu:</strong> ${esc(solo.coreProfile.strengthsVi)}</p>
        <p class="sdv-body-text sdv-muted bn-note-sm"><strong>Điểm mù cần tránh:</strong> ${esc(solo.coreProfile.blindSpotVi)}</p>
      </article>

      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--transform">2 • LINH HỒN (${esc(solo.soulDisplay)}) &amp; NHÂN CÁCH (${esc(solo.personalityDisplay)})</span>
        <h3 class="sdv-subtitle">Nội Tâm Khi Yêu &amp; Sức Hút Ban Đầu</h3>
        <p class="sdv-body-text"><strong>Trái tim khao khát (Linh Hồn ${esc(solo.soulDisplay)}):</strong> ${esc(solo.soulNeedVi)}</p>
        <p class="sdv-body-text"><strong>Ấn tượng thu hút (Nhân Cách ${esc(solo.personalityDisplay)}):</strong> ${esc(solo.firstImpressionVi)}</p>
        <p class="sdv-body-text sdv-muted bn-note-sm"><strong>Hành tinh Chaldean:</strong> ${esc(solo.chaldeanPlanetVi)}</p>
      </article>

      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--neutral">3 • NHỊP TÌNH CẢM NĂM CÁ NHÂN ${solo.personalYearNum}</span>
        <h3 class="sdv-subtitle">Gợi Ý Kết Nối &amp; Mẫu Người Đồng Điệu</h3>
        <p class="sdv-body-text">${esc(solo.personalYearLoveVi)}</p>
        <p class="sdv-body-text"><strong>Gợi ý cộng hưởng:</strong> ${esc(solo.coreProfile.idealPartnerHintVi)}</p>
      </article>

      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--fortunate">4 • TÂM LÝ HỌC TÌNH YÊU THỰC CHỨNG</span>
        <h3 class="sdv-subtitle">${esc(LOVE_SCIENCE_TIPS.attachment.titleVi)}</h3>
        <p class="sdv-body-text bn-note-sm">${esc(LOVE_SCIENCE_TIPS.attachment.summaryVi)}</p>
        <p class="sdv-body-text bn-note-sm"><strong>${esc(LOVE_SCIENCE_TIPS.gottman.titleVi)}:</strong> ${esc(LOVE_SCIENCE_TIPS.gottman.summaryVi)}</p>
        <p class="bn-science-cite">Nguồn: ${esc(LOVE_SCIENCE_TIPS.attachment.citation)}; ${esc(LOVE_SCIENCE_TIPS.gottman.citation)}</p>
      </article>
    </div>

    <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack${couple ? '' : ' no-print'}">
      <div class="bn-metric-card__top" style="flex-wrap: wrap;">
        <div>
          <span class="bn-tag bn-tag--transform">SO KHỚP CẶP ĐÔI (TÙY CHỌN • 100% TẠI MÁY BẠN)</span>
          <h3 class="sdv-subtitle" style="margin-top: 6px;">Đối Chiếu 3 Hệ Với Người Ấy / Crush / Bạn Đời</h3>
        </div>
        <button type="button" id="btn-toggle-couple" class="sdv-9slice ${coupleExpanded ? 'sdv-frame-btn' : 'sdv-frame-btn-amber'} sdv-btn no-print">
          ${coupleExpanded ? 'Thu gọn khung nhập' : partnerReading ? 'Đổi hồ sơ Người Ấy' : 'Nhập hồ sơ Người Ấy để so khớp'}
        </button>
      </div>
      <p class="sdv-body-text sdv-muted no-print">
        So sánh minh bạch theo 3 trạng thái động lực (<em>Cộng hưởng · Bổ trợ · Thử thách cần đối thoại</em>) — <strong>không phán xét mê tín kiểu phần trăm chia tay</strong>. Dữ liệu Người Ấy chỉ nằm trên máy bạn.
      </p>
      ${partnerFormHtml}
      ${coupleResultHtml}
    </article>
  `;

  document.getElementById('btn-toggle-couple')?.addEventListener('click', () => {
    coupleExpanded = !coupleExpanded;
    renderLoveTab(r);
  });

  if (coupleExpanded) {
    const pHidden = document.getElementById('partner-dob') as HTMLInputElement | null;
    const pDisplay = document.getElementById('partner-dob-display') as HTMLInputElement | null;
    const pToggle = document.getElementById('btn-partner-dob-picker') as HTMLButtonElement | null;
    const pPopover = document.getElementById('partner-dob-popover');
    if (pHidden && pDisplay && pToggle && pPopover) {
      partnerDatePicker = initPixelDatePicker(pHidden, pDisplay, pToggle, pPopover, (iso) => {
        partnerDraft.birthDate = iso;
      });
    }

    document.getElementById('partner-family')?.addEventListener('input', (e) => {
      partnerDraft.familyMiddleName = (e.target as HTMLInputElement).value;
    });
    document.getElementById('partner-given')?.addEventListener('input', (e) => {
      partnerDraft.givenName = (e.target as HTMLInputElement).value;
    });
    document.getElementById('partner-nick')?.addEventListener('input', (e) => {
      partnerDraft.nickname = (e.target as HTMLInputElement).value;
    });

    el.querySelectorAll<HTMLButtonElement>('[data-pick-partner-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = loadSaveSlots().find((x) => x.id === btn.dataset.pickPartnerSlot);
        if (!slot) return;
        partnerDraft = {
          familyMiddleName: slot.input.familyMiddleName,
          givenName: slot.input.givenName,
          nickname: slot.input.nickname ?? '',
          birthDate: slot.input.birthDate,
        };
        partnerReading = computeFullReading({
          ...partnerDraft,
          yRule: r.input.yRule,
          referenceDate: r.input.referenceDate,
        });
        coupleExpanded = false;
        audioEngine?.playSfx('reveal');
        renderLoveTab(r);
        renderPromptsTab(r);
        showToast(`Đã so khớp với Save Slot "${slot.label}"!`);
      });
    });

    document.getElementById('partner-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('partner-form-error');
      try {
        const fam = (document.getElementById('partner-family') as HTMLInputElement).value.trim().slice(0, 80);
        const giv = (document.getElementById('partner-given') as HTMLInputElement).value.trim().slice(0, 40);
        const nick = (document.getElementById('partner-nick') as HTMLInputElement).value.trim().slice(0, 60);
        const dob = partnerDatePicker ? partnerDatePicker.getIsoDate() : partnerDraft.birthDate;
        partnerDraft = { familyMiddleName: fam, givenName: giv, nickname: nick, birthDate: dob };
        partnerReading = computeFullReading({
          ...partnerDraft,
          yRule: r.input.yRule,
          referenceDate: r.input.referenceDate,
        });
        coupleExpanded = false;
        audioEngine?.playSfx('reveal');
        renderLoveTab(r);
        renderPromptsTab(r);
        showToast(`Đã so khớp 3 hệ với ${partnerReading.input.givenName}!`);
      } catch (err) {
        if (errEl) {
          errEl.textContent = err instanceof Error ? err.message : 'Vui lòng nhập đầy đủ thông tin Người Ấy.';
          errEl.hidden = false;
        }
      }
    });

    document.getElementById('btn-clear-partner')?.addEventListener('click', () => {
      partnerReading = null;
      partnerDraft = { familyMiddleName: '', givenName: '', nickname: '', birthDate: '1996-05-20' };
      coupleExpanded = false;
      renderLoveTab(r);
      renderPromptsTab(r);
      showToast('Đã xóa hồ sơ Người Ấy.');
    });
  }

  document.getElementById('btn-copy-love-prompt')?.addEventListener('click', () => {
    const prompts = buildAiPrompts(r, userQuestionDraft, tipiResult, partnerReading);
    const loveP = prompts.find((p) => p.id === 'love-relationship');
    if (loveP) copyText(loveP.content, 'Đã copy AI Prompt Tình Yêu Cặp Đôi!');
  });
}

function renderScienceTab(r: FullReading) {
  const el = document.getElementById('tab-panel-science');
  if (!el) return;

  const { science } = r;
  const coreNum =
    activeSystem === 'phillips'
      ? r.phillips.rulingNumber
      : activeSystem === 'modern'
        ? r.modern.lifePath
        : r.chaldean.destinyNumber;
  const coreArch = getArchetype(coreNum.value);

  const tipiBarsHtml = tipiResult
    ? `
      <div class="bn-stack bn-tipi-results">
        <div class="bn-subcard bn-stack">
          <h4 class="sdv-subtitle">Kết Quả Big Five (OCEAN) Thực Chứng vs. Con Số Cốt Lõi (${esc(coreNum.display)} — ${esc(coreArch.title)})</h4>
          <p class="sdv-body-text sdv-muted bn-note-sm">
            Hãy tự đối chiếu 5 thanh tâm lý bạn vừa tự đánh giá với 3 từ khóa của số ${esc(coreNum.display)} (<strong>${esc(coreArch.keywords.join(', '))}</strong>) — điểm trùng khớp là gợi ý tốt, điểm khác biệt cho thấy con người thật của bạn phong phú hơn bất kỳ con số nào!
          </p>
          ${tipiResult.traits
            .map((t) => {
              const fillCls = t.pct >= 65 ? 'sdv-bar-fill--green' : t.pct >= 35 ? 'sdv-bar-fill--gold' : 'sdv-bar-fill--red';
              return `
                <div class="sdv-progress">
                  <div class="sdv-progress__header">
                    <span><strong>${esc(t.code)}</strong> • ${esc(t.labelVi)}</span>
                    <span>${t.score.toFixed(1)} / 7 (${esc(t.levelVi)})</span>
                  </div>
                  <div class="sdv-9slice sdv-frame-bar sdv-progress__track" role="progressbar" aria-valuenow="${t.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(t.labelVi)}">
                    <div class="sdv-bar-fill ${fillCls} sdv-progress__fill" data-empty="${t.pct === 0}" style="width: ${t.pct}%;"></div>
                  </div>
                  <p class="sdv-body-text sdv-muted bn-note-sm">${esc(t.summaryVi)}</p>
                </div>
              `;
            })
            .join('')}
          <p class="bn-science-cite">Nguồn thang đo: ${esc(tipiResult.citation)} • Đã tự động đồng bộ vào Tab Xưởng AI Prompt.</p>
        </div>
      </div>
    `
    : '';

  const tipiFormHtml = tipiExpanded
    ? `
      <div class="bn-stack bn-tipi-form no-print">
        <p class="sdv-body-text sdv-muted bn-note-sm">
          Đánh giá mức độ đúng với bản thân bạn hiện tại: <strong>1</strong> = Hoàn toàn không đúng · <strong>4</strong> = Trung lập · <strong>7</strong> = Hoàn toàn đúng. (100% chạy trên máy bạn, không gửi dữ liệu đi đâu.)
        </p>
        <div class="bn-tipi-grid">
          ${TIPI_ITEMS.map(
            (item, idx) => `
            <div class="bn-tipi-item">
              <div class="bn-tipi-item__label">
                <strong>${item.index}.</strong> Tôi tự thấy mình là người: <strong>${esc(item.labelVi)}</strong>
              </div>
              <div class="bn-tipi-scale" role="group" aria-label="Câu ${item.index}">
                ${[1, 2, 3, 4, 5, 6, 7]
                  .map(
                    (score) => `
                  <button
                    type="button"
                    class="bn-tipi-btn ${tipiAnswers[idx] === score ? 'is-selected' : ''}"
                    data-tipi-idx="${idx}"
                    data-tipi-val="${score}"
                    aria-pressed="${tipiAnswers[idx] === score}"
                  >${score}</button>`
                  )
                  .join('')}
              </div>
            </div>`
          ).join('')}
        </div>
        <div class="bn-row">
          <button type="button" id="btn-score-tipi" class="sdv-9slice sdv-frame-btn-amber sdv-btn" data-sdv-sound="select">
            Chấm Điểm Big Five (OCEAN)
          </button>
          <button type="button" id="btn-reset-tipi" class="sdv-9slice sdv-frame-btn sdv-btn">
            Đặt lại
          </button>
        </div>
      </div>
    `
    : '';

  el.innerHTML = `
    <h2 class="sdv-title">Góc Nhìn Khoa Học Thực Chứng (Tách Biệt Với Thần Số Học)</h2>

    <div class="sdv-9slice sdv-frame-parchment sdv-card bn-science-banner bn-stack">
      <h3 class="sdv-subtitle">Vì Sao Cần Đọc Thần Số Học Với Tư Duy Tỉnh Táo?</h3>
      <p class="sdv-body-text">
        Các kiểm định thống kê quy mô lớn (<strong>Hartmann, Reuter &amp; Nyborg, 2006</strong> trên <code>N &gt; 15.000</code>; <strong>Genovese, 2017</strong>) cho thấy <strong>phép cộng ngày sinh không dự đoán được tính cách hay IQ</strong>. Cảm giác "đọc thấy trúng phóc" thường bắt nguồn từ <strong>Hiệu ứng Forer / Barnum (1949)</strong> — nơi các mô tả tích cực mang tính phổ quát được người đọc chấm đúng trung bình <strong>4,26/5</strong>.
      </p>
      <p class="sdv-body-text sdv-muted">
        Dưới đây là <strong>4 phân tích thực chứng có thật</strong> từ chính Ngày sinh, Độ tuổi và Âm vị Tên của bạn — mỗi thẻ đều ghi rõ <em>nguồn nghiên cứu có phản biện</em> và <em>giới hạn tác động</em> (xu hướng thống kê nhẹ ở mức quần thể, không phải định mệnh).
      </p>
    </div>

    <div class="bn-science-grid">
      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--fortunate">1 • GIÁO DỤC &amp; PHÁT TRIỂN</span>
        <h3 class="sdv-subtitle">${esc(science.relativeAge.quarterLabelVi)}</h3>
        <p class="sdv-body-text">${esc(science.relativeAge.summaryVi)}</p>
        <p class="sdv-body-text"><strong>Gợi ý thực tế:</strong> ${esc(science.relativeAge.adviceVi)}</p>
        <p class="bn-science-cite">Độ lớn tác động: ${esc(science.relativeAge.effectStrength)} • Nguồn: ${esc(science.relativeAge.citation)}</p>
      </article>

      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--transform">2 • ĐỒNG HỒ SINH HỌC</span>
        <h3 class="sdv-subtitle">${esc(science.chronotype.seasonVi)}</h3>
        <p class="sdv-body-text"><strong>Xu hướng thống kê nhẹ:</strong> ${esc(science.chronotype.chronotypeLeanVi)}</p>
        <p class="sdv-body-text">${esc(science.chronotype.summaryVi)}</p>
        <p class="sdv-body-text sdv-muted bn-note-sm">${esc(science.chronotype.caveatVi)}</p>
        <p class="bn-science-cite">Nguồn: ${esc(science.chronotype.citation)}</p>
      </article>

      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--neutral">3 • NGỮ ÂM TÊN GỌI (BOUBA–KIKI)</span>
        <h3 class="sdv-subtitle">${esc(science.phonetics.profileLabelVi)}</h3>
        <div class="sdv-progress">
          <div class="sdv-progress__header">
            <span>Âm vang mềm (${science.phonetics.softPct}%)</span>
            <span>Âm tắc sắc (${100 - science.phonetics.softPct}%)</span>
          </div>
          <div class="sdv-9slice sdv-frame-bar sdv-progress__track" aria-hidden="true">
            <div class="sdv-bar-fill sdv-bar-fill--gold sdv-progress__fill" data-empty="${science.phonetics.softPct === 0}" style="width: ${science.phonetics.softPct}%;"></div>
          </div>
        </div>
        <p class="sdv-body-text">${esc(science.phonetics.impressionVi)}</p>
        <p class="sdv-body-text sdv-muted bn-note-sm">${esc(science.phonetics.caveatVi)}</p>
        <p class="bn-science-cite">Nguồn: ${esc(science.phonetics.citation)}</p>
      </article>

      <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <span class="bn-tag bn-tag--fortunate">4 • TÂM LÝ PHÁT TRIỂN (${science.lifeStage.age} TUỔI)</span>
        <h3 class="sdv-subtitle">${esc(science.lifeStage.stageTitleVi)}</h3>
        <p class="sdv-body-text">${esc(science.lifeStage.focusVi)}</p>
        <div class="bn-stack" style="gap: 4px;">
          <strong class="sdv-label">Câu hỏi tự sự (Narrative Identity — McAdams, 2001):</strong>
          ${science.lifeStage.narrativePromptsVi.map((q) => `<p class="sdv-body-text" style="margin:0;">• ${esc(q)}</p>`).join('')}
        </div>
        <p class="bn-science-cite">Khung lý thuyết: ${esc(science.lifeStage.frameworkVi)} • ${esc(science.lifeStage.citation)}</p>
      </article>
    </div>

    <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack${tipiResult ? '' : ' no-print'}">
      <div class="bn-metric-card__top" style="flex-wrap: wrap;">
        <div>
          <span class="bn-tag bn-tag--transform">5 • TỰ KIỂM CHỨNG THỰC NGHIỆM (TÙY CHỌN)</span>
          <h3 class="sdv-subtitle" style="margin-top: 6px;">Mini-Test Big Five 10 Câu (TIPI — Gosling et al., 2003)</h3>
        </div>
        <button type="button" id="btn-toggle-tipi" class="sdv-9slice ${tipiExpanded ? 'sdv-frame-btn' : 'sdv-frame-btn-amber'} sdv-btn no-print">
          ${tipiExpanded ? 'Thu gọn 10 câu hỏi' : tipiResult ? 'Chỉnh sửa câu trả lời' : 'Mở 10 câu tự chấm nhanh (~1 phút)'}
        </button>
      </div>
      <p class="sdv-body-text sdv-muted no-print">
        Khác với Thần số học (đọc biểu tượng từ ngày sinh), <strong>Big Five (OCEAN)</strong> là mô hình đo nhân cách được giới tâm lý học kiểm chứng mạnh nhất. Làm nhanh 10 câu để đối chiếu trực tiếp với Con Số Chủ Đạo của bạn và chèn vào Xưởng AI Prompt!
      </p>
      ${tipiFormHtml}
      ${tipiBarsHtml}
    </article>

    <details class="sdv-9slice sdv-frame-parchment sdv-card bn-science-sources">
      <summary class="sdv-subtitle" style="cursor: var(--sdv-cursor-pointer);">
        Danh Mục ${SCIENCE_SOURCES.length} Công Trình Khoa Học &amp; Phản Biện Đã Trích Dẫn (Bấm để xem chi tiết)
      </summary>
      <div class="bn-table-wrap" style="margin-top: 12px;">
        <table class="bn-table">
          <thead>
            <tr>
              <th>Nhóm</th>
              <th>Công trình &amp; Tạp chí</th>
              <th>Phát hiện chính</th>
              <th>Giới hạn / Phản biện</th>
            </tr>
          </thead>
          <tbody>
            ${SCIENCE_SOURCES.map(
              (s) => `
              <tr>
                <td><strong>${esc(s.groupLabelVi)}</strong></td>
                <td><strong>${esc(s.topicVi)}</strong><br/><span class="sdv-muted">${esc(s.citation)}</span></td>
                <td>${esc(s.findingVi)}</td>
                <td>${esc(s.limitVi)}</td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    </details>
  `;

  document.getElementById('btn-toggle-tipi')?.addEventListener('click', () => {
    tipiExpanded = !tipiExpanded;
    renderScienceTab(r);
  });

  el.querySelectorAll<HTMLButtonElement>('[data-tipi-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.tipiIdx);
      const val = Number(btn.dataset.tipiVal);
      if (Number.isInteger(idx) && idx >= 0 && idx < 10 && val >= 1 && val <= 7) {
        tipiAnswers[idx] = val;
        audioEngine?.playSfx('click');
        el.querySelectorAll<HTMLButtonElement>(`[data-tipi-idx="${idx}"]`).forEach((sib) => {
          const sel = Number(sib.dataset.tipiVal) === val;
          sib.classList.toggle('is-selected', sel);
          sib.setAttribute('aria-pressed', String(sel));
        });
      }
    });
  });

  document.getElementById('btn-score-tipi')?.addEventListener('click', () => {
    tipiResult = scoreTipiBigFive(tipiAnswers);
    tipiExpanded = false;
    renderScienceTab(r);
    renderPromptsTab(r);
    showToast('Đã chấm điểm Big Five (OCEAN) & đồng bộ vào Xưởng AI Prompt!');
  });

  document.getElementById('btn-reset-tipi')?.addEventListener('click', () => {
    tipiAnswers = Array(10).fill(4);
    tipiResult = null;
    renderScienceTab(r);
    renderPromptsTab(r);
    showToast('Đã đặt lại bài tự chấm Big Five.');
  });
}

function renderPromptsTab(r: FullReading) {
  const el = document.getElementById('tab-panel-prompts');
  if (!el) return;

  const prompts = buildAiPrompts(r, userQuestionDraft, tipiResult, partnerReading);

  el.innerHTML = `
    <h2 class="sdv-title">Xưởng 5 AI Prompts Chuyên Sâu (Đã Khóa Số Liệu Chuẩn)</h2>
    <p class="sdv-body-text sdv-muted">
      Mọi chỉ số của 3 hệ đã được điền chính xác kèm lệnh khóa <em>"KHÔNG tự tính lại con số"</em> để ChatGPT / Gemini / Claude không tính nhầm.
    </p>

    <div class="sdv-field no-print">
      <label class="sdv-label" for="ai-question-input">Bạn đang có câu hỏi / băn khoăn cụ thể nào không? (Tự động chèn vào cả 5 Prompt)</label>
      <input
        id="ai-question-input"
        type="text"
        maxlength="500"
        class="sdv-9slice sdv-frame-input sdv-input"
        placeholder="VD: Năm nay mình có nên chuyển hướng sang công việc sáng tạo độc lập không?"
        value="${esc(userQuestionDraft)}"
      />
    </div>

    <div class="bn-prompt-grid">
      ${prompts
        .map(
          (p) => `
        <article class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
          <div>
            <h3 class="sdv-subtitle">${esc(p.title)}</h3>
            <p class="sdv-body-text sdv-muted" style="font-size:18px;">${esc(p.subtitle)}</p>
          </div>
          <pre class="bn-prompt-pre" data-prompt-body="${p.id}">${esc(p.content)}</pre>
          <div class="bn-row no-print">
            <button type="button" class="sdv-9slice sdv-frame-btn-amber sdv-btn" data-copy-prompt="${p.id}">
              Copy Prompt
            </button>
            <a class="sdv-9slice sdv-frame-btn sdv-btn" style="text-decoration:none;" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT</a>
            <a class="sdv-9slice sdv-frame-btn sdv-btn" style="text-decoration:none;" href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">Gemini</a>
            <a class="sdv-9slice sdv-frame-btn sdv-btn" style="text-decoration:none;" href="https://claude.ai/" target="_blank" rel="noopener noreferrer">Claude</a>
          </div>
        </article>`
        )
        .join('')}
    </div>
  `;

  const qInput = document.getElementById('ai-question-input') as HTMLInputElement | null;
  qInput?.addEventListener('input', () => {
    userQuestionDraft = qInput.value;
    const updated = buildAiPrompts(r, userQuestionDraft, tipiResult, partnerReading);
    updated.forEach((p) => {
      const pre = el.querySelector<HTMLElement>(`[data-prompt-body="${p.id}"]`);
      if (pre) pre.textContent = p.content;
    });
  });

  el.querySelectorAll<HTMLButtonElement>('[data-copy-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.copyPrompt;
      const pre = el.querySelector<HTMLElement>(`[data-prompt-body="${id}"]`);
      if (pre?.textContent) copyText(pre.textContent, 'Đã copy AI Prompt vào bộ nhớ tạm!');
    });
  });
}

function renderExportTab(r: FullReading) {
  const el = document.getElementById('tab-panel-export');
  if (!el) return;

  el.innerHTML = `
    <h2 class="sdv-title">Xuất Thẻ Nhân Vật Pixel PNG &amp; Sổ Tay PDF A4</h2>
    <p class="sdv-body-text sdv-muted">Chạy 100% trên trình duyệt — không tải ảnh hay thông tin của bạn lên bất kỳ server nào.</p>

    <div class="bn-charts-row">
      <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <h3 class="sdv-subtitle">1. Thẻ Nhân Vật RPG Pixel (PNG 1 Chạm)</h3>
        <div class="bn-row">
          <button type="button" class="sdv-9slice ${pngRatio === '9:16' ? 'sdv-frame-btn-amber' : 'sdv-frame-btn'} sdv-btn" data-png-ratio="9:16">Story dọc (9:16)</button>
          <button type="button" class="sdv-9slice ${pngRatio === '1:1' ? 'sdv-frame-btn-amber' : 'sdv-frame-btn'} sdv-btn" data-png-ratio="1:1">Vuông Threads/FB (1:1)</button>
        </div>

        <label class="sdv-checkbox">
          <input id="chk-hide-name" type="checkbox" ${pngHideRealName ? 'checked' : ''} />
          <span class="sdv-9slice sdv-frame-slot sdv-checkbox__box" aria-hidden="true">
            <span class="sdv-icon sdv-icon--check sdv-checkbox__mark"></span>
          </span>
          <span class="sdv-body-text">Ẩn tên thật &amp; ngày sinh (chỉ hiện Biệt danh)</span>
        </label>

        <div class="bn-row">
          <button type="button" id="btn-download-png" class="sdv-9slice sdv-frame-btn-amber sdv-btn">
            Tải Thẻ Khoe PNG
          </button>
        </div>
        <canvas id="png-card-canvas" class="bn-canvas-preview"></canvas>
      </div>

      <div class="sdv-9slice sdv-frame-parchment sdv-card bn-stack">
        <h3 class="sdv-subtitle">2. Sổ Tay PDF Khổ A4 (0đ Server)</h3>
        <p class="sdv-body-text">
          Trình duyệt sẽ mở bản in giấy da sáng tiết kiệm mực, gồm trọn vẹn chỉ số, biểu đồ SVG sắc nét, bảng đối chiếu 3 hệ và 4 AI Prompts.
        </p>
        <p class="sdv-body-text sdv-muted">
          Mẹo: Trong hộp thoại in, chọn đích <strong>"Lưu dưới dạng PDF (Save as PDF)"</strong> để lưu thành tệp PDF chuẩn A4.
        </p>
        <div class="bn-row">
          <button type="button" id="btn-print-pdf" class="sdv-9slice sdv-frame-btn-amber sdv-btn">
            Xuất Sổ Tay PDF A4
          </button>
          <button type="button" id="btn-export-share" class="sdv-9slice sdv-frame-btn sdv-btn">
            Copy Link Hồ Sơ
          </button>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('png-card-canvas') as HTMLCanvasElement | null;
  const redraw = () => {
    if (!canvas) return;
    renderPngStatCard(canvas, r, {
      ratio: pngRatio,
      hideRealName: pngHideRealName,
      system: activeSystem,
    });
  };
  redraw();
  if (document.fonts?.ready) {
    document.fonts.ready.then(redraw).catch(() => {});
  }

  el.querySelectorAll<HTMLButtonElement>('[data-png-ratio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pngRatio = btn.dataset.pngRatio === '1:1' ? '1:1' : '9:16';
      renderExportTab(r);
    });
  });

  const chk = document.getElementById('chk-hide-name') as HTMLInputElement | null;
  chk?.addEventListener('change', () => {
    pngHideRealName = chk.checked;
    redraw();
  });

  document.getElementById('btn-download-png')?.addEventListener('click', () => {
    if (!canvas) return;
    const url = renderPngStatCard(canvas, r, {
      ratio: pngRatio,
      hideRealName: pngHideRealName,
      system: activeSystem,
    });
    const a = document.createElement('a');
    a.href = url;
    a.download = `bit-numerology-${activeSystem}-${pngRatio.replace(':', 'x')}.png`;
    a.click();
    showToast('Đã tải Thẻ Nhân Vật Pixel PNG về máy!');
  });

  document.getElementById('btn-print-pdf')?.addEventListener('click', () => {
    window.print();
  });

  document.getElementById('btn-export-share')?.addEventListener('click', () => {
    const link = buildShareUrl({
      system: activeSystem,
      input: {
        familyMiddleName: r.input.familyMiddleName,
        givenName: r.input.givenName,
        nickname: r.input.nickname,
        birthDate: r.input.birthDate,
        yRule: r.input.yRule,
      },
    });
    copyText(link, 'Đã copy đường dẫn chia sẻ hồ sơ!');
  });
}

function renderAllTabs(r: FullReading) {
  traceRegistry = new Map();
  const banner = document.getElementById('active-profile-banner');
  if (banner) {
    banner.textContent = `${SYSTEM_LABELS[activeSystem]} • ${r.input.fullBirthName} (${r.input.birthDate.split('-').reverse().join('/')})`;
  }
  const printTitle = document.getElementById('print-header-title');
  const printMeta = document.getElementById('print-header-meta');
  if (printTitle) printTitle.textContent = `Sổ Tay Thần Số Học — ${r.input.fullBirthName}`;
  if (printMeta) {
    printMeta.textContent = `Ngày sinh: ${r.input.birthDate.split('-').reverse().join('/')} | Hệ đang xem: ${SYSTEM_LABELS[activeSystem]} | ${SITE_CONFIG.siteUrl}`;
  }

  renderOverviewTab(r);
  renderChartsTab(r);
  renderCyclesTab(r);
  renderCompareTab(r);
  renderLoveTab(r);
  renderScienceTab(r);
  renderPromptsTab(r);
  renderExportTab(r);
}

function renderSaveSlots() {
  const bar = document.getElementById('save-slots-bar');
  if (!bar) return;
  const slots = loadSaveSlots();
  if (!slots.length) {
    bar.innerHTML = `<span class="sdv-body-text sdv-muted" style="font-size:18px;">Chưa có Save Slot nào — bấm "Lưu Save Slot" để lưu nhanh hồ sơ của bạn hoặc người thân.</span>`;
    return;
  }

  bar.innerHTML = slots
    .map(
      (s, i) => `
    <span class="bn-save-chip">
      <button type="button" class="bn-save-chip__load" data-load-slot="${esc(s.id)}">
        Slot ${i + 1}: ${esc(s.label)}
      </button>
      <button type="button" class="bn-save-chip__del" data-del-slot="${esc(s.id)}" aria-label="Xóa slot ${esc(s.label)}">×</button>
    </span>`
    )
    .join('');

  bar.querySelectorAll<HTMLButtonElement>('[data-load-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = loadSaveSlots().find((x) => x.id === btn.dataset.loadSlot);
      if (!slot) return;
      (document.getElementById('inp-family') as HTMLInputElement).value = slot.input.familyMiddleName;
      (document.getElementById('inp-given') as HTMLInputElement).value = slot.input.givenName;
      (document.getElementById('inp-nick') as HTMLInputElement).value = slot.input.nickname ?? '';
      (document.getElementById('inp-dob') as HTMLInputElement).value = slot.input.birthDate;
      datePicker?.setIsoDate(slot.input.birthDate);
      (document.getElementById('inp-yrule') as HTMLSelectElement).value = slot.input.yRule ?? 'decoz';
      setActiveSystem(slot.system, true);
      runCalculation();
      showToast(`Đã mở Save Slot "${slot.label}"!`);
    });
  });

  bar.querySelectorAll<HTMLButtonElement>('[data-del-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!btn.dataset.delSlot) return;
      deleteSaveSlot(btn.dataset.delSlot);
      renderSaveSlots();
      if (currentReading) renderLoveTab(currentReading);
      showToast('Đã xóa Save Slot.');
    });
  });
}

function readFormInput() {
  const familyMiddleName = (document.getElementById('inp-family') as HTMLInputElement).value.trim().slice(0, 80);
  const givenName = (document.getElementById('inp-given') as HTMLInputElement).value.trim().slice(0, 40);
  const nickname = (document.getElementById('inp-nick') as HTMLInputElement).value.trim().slice(0, 60);
  const birthDate = datePicker
    ? datePicker.getIsoDate()
    : (document.getElementById('inp-dob') as HTMLInputElement).value.trim();
  const yRule = ((document.getElementById('inp-yrule') as HTMLSelectElement).value as YRuleMode) || 'decoz';
  return { familyMiddleName, givenName, nickname, birthDate, yRule };
}

function runCalculation(): boolean {
  const errEl = document.getElementById('form-error');
  const resultsEl = document.getElementById('results-section');
  const prevProfileKey = currentReading
    ? `${currentReading.input.fullBirthName}|${currentReading.input.birthDate}`
    : null;
  try {
    const input = readFormInput();
    currentReading = computeFullReading(input);
    const nextProfileKey = `${currentReading.input.fullBirthName}|${currentReading.input.birthDate}`;
    if (prevProfileKey && prevProfileKey !== nextProfileKey) {
      tipiAnswers = Array(10).fill(4);
      tipiResult = null;
      tipiExpanded = false;
    }
    if (partnerReading) {
      partnerReading = computeFullReading({
        ...partnerDraft,
        yRule: currentReading.input.yRule,
        referenceDate: currentReading.input.referenceDate,
      });
    }
    if (errEl) errEl.hidden = true;
    if (resultsEl) resultsEl.hidden = false;
    setActiveSystem(activeSystem, false);
    return true;
  } catch (err) {
    if (errEl) {
      errEl.textContent = err instanceof Error ? err.message : 'Dữ liệu nhập chưa hợp lệ.';
      errEl.hidden = false;
    }
    return false;
  }
}

function initDonatePopup() {
  const cfg = SITE_CONFIG.donate;
  const labelEl = document.getElementById('donate-btn-label');
  const titleEl = document.getElementById('donate-modal-title');
  const msgEl = document.getElementById('donate-message');
  const listEl = document.getElementById('donate-commitments');
  const imgEl = document.getElementById('donate-qr-img') as HTMLImageElement | null;
  const infoEl = document.getElementById('donate-bank-info');
  const dlLink = document.getElementById('donate-download-link') as HTMLAnchorElement | null;
  const copyBtn = document.getElementById('donate-copy-stk');

  if (labelEl) labelEl.textContent = cfg.buttonLabel;
  if (titleEl) titleEl.textContent = cfg.title;
  if (msgEl) msgEl.textContent = cfg.message;
  if (listEl) listEl.innerHTML = cfg.commitments.map((c) => `<li>${esc(c)}</li>`).join('');
  if (imgEl) imgEl.src = cfg.qrImagePath;
  if (dlLink) {
    dlLink.href = cfg.qrImagePath;
    dlLink.download = cfg.qrDownloadFilename;
  }
  if (infoEl) {
    infoEl.innerHTML = `<strong>${esc(cfg.bankName)}</strong><br/>STK: <strong>${esc(cfg.accountNumber)}</strong> • Chủ TK: <strong>${esc(cfg.accountHolder)}</strong><br/><span class="sdv-muted">Nội dung: ${esc(cfg.transferNote)}</span>`;
  }
  copyBtn?.addEventListener('click', () => {
    copyText(cfg.accountNumber, `Đã copy số tài khoản ${cfg.accountNumber}!`);
  });
}

function boot() {
  initSdvTabs();
  initSdvButtons();
  initSdvModals();
  initDonatePopup();

  // Auto-center clicked or keyboard-selected WoodTab & toggle right-edge scroll cue
  const tabWrap = document.querySelector<HTMLElement>('.bn-app .sdv-tabs');
  const tabList = document.querySelector<HTMLElement>('.bn-app .sdv-tabs__list');
  if (tabList) {
    const syncScrollHint = () => {
      if (!tabWrap) return;
      const canScrollRight = tabList.scrollWidth - tabList.clientWidth - tabList.scrollLeft > 6;
      tabWrap.classList.toggle('has-scroll-right', canScrollRight);
    };
    const centerTab = (tab: HTMLElement) => {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const targetLeft = tab.offsetLeft - (tabList.clientWidth - tab.offsetWidth) / 2;
      tabList.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reduced ? 'auto' : 'smooth',
      });
      window.setTimeout(syncScrollHint, 260);
    };
    tabList.addEventListener('click', (e) => {
      const tab = (e.target as HTMLElement).closest<HTMLElement>('[role="tab"]');
      if (tab) centerTab(tab);
    });
    tabList.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        window.requestAnimationFrame(() => {
          const active = tabList.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
          if (active) centerTab(active);
        });
      }
    });
    tabList.addEventListener('scroll', syncScrollHint, { passive: true });
    window.addEventListener('resize', syncScrollHint, { passive: true });
    window.requestAnimationFrame(syncScrollHint);
  }

  const dobHidden = document.getElementById('inp-dob') as HTMLInputElement | null;
  const dobDisplay = document.getElementById('inp-dob-display') as HTMLInputElement | null;
  const dobToggle = document.getElementById('btn-dob-picker') as HTMLButtonElement | null;
  const dobPopover = document.getElementById('dob-popover');
  if (dobHidden && dobDisplay && dobToggle && dobPopover) {
    datePicker = initPixelDatePicker(dobHidden, dobDisplay, dobToggle, dobPopover);
  }

  const todayChip = document.getElementById('today-chip');
  if (todayChip) {
    const [y, m, d] = todayIsoDate().split('-');
    todayChip.textContent = `Hôm nay: ${d}/${m}/${y}`;
  }

  // Theme buttons
  document.querySelectorAll<HTMLButtonElement>('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const th = (btn.dataset.setTheme as ThemeMode) || 'day';
      setTheme(th);
    });
  });

  // System selector cards & quick switcher buttons
  document.querySelectorAll<HTMLButtonElement>('[data-pick-system], [data-switch-system]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sys = (btn.dataset.pickSystem || btn.dataset.switchSystem) as NumerologySystem;
      setActiveSystem(sys, true);
    });
  });

  // Delegated "Soi phép tính" button listener
  document.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-open-trace]');
    if (target?.dataset.openTrace) {
      openTraceModal(target.dataset.openTrace);
    }
  });

  // Form submit
  document.getElementById('reading-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!runCalculation()) return;
    audioEngine?.playSfx('reveal');
    document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Save Slot button
  document.getElementById('btn-save-slot')?.addEventListener('click', () => {
    try {
      const input = readFormInput();
      computeFullReading(input);
      const label = input.nickname ? `${input.nickname} (${input.givenName})` : `${input.familyMiddleName} ${input.givenName}`;
      const res = upsertSaveSlot(label, activeSystem, input);
      renderSaveSlots();
      if (currentReading) renderLoveTab(currentReading);
      showToast(res.error ?? `Đã lưu Save Slot "${label}"!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Vui lòng kiểm tra lại thông tin trước khi lưu.');
    }
  });

  // Share URL button
  document.getElementById('btn-copy-link')?.addEventListener('click', () => {
    try {
      const input = readFormInput();
      computeFullReading(input);
      const link = buildShareUrl({ system: activeSystem, input });
      copyText(link, 'Đã copy Link chia sẻ (không cần lưu database)!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Vui lòng nhập đầy đủ thông tin trước.');
    }
  });

  // Load shared URL state if present; migrate legacy ?query links to #hash cleanly
  const shared = parseShareUrl();
  if (shared) {
    (document.getElementById('inp-family') as HTMLInputElement).value = shared.input.familyMiddleName;
    (document.getElementById('inp-given') as HTMLInputElement).value = shared.input.givenName;
    (document.getElementById('inp-nick') as HTMLInputElement).value = shared.input.nickname ?? '';
    (document.getElementById('inp-dob') as HTMLInputElement).value = shared.input.birthDate;
    datePicker?.setIsoDate(shared.input.birthDate);
    (document.getElementById('inp-yrule') as HTMLSelectElement).value = shared.input.yRule ?? 'decoz';
    activeSystem = shared.system;
    if (window.location.search) {
      try {
        window.history.replaceState(null, '', buildShareUrl(shared));
      } catch {
        // Ignore history restrictions in sandboxed environments
      }
    }
  }

  renderSaveSlots();
  const initialTheme = SYSTEM_DEFAULT_THEME[activeSystem];
  audioEngine = createCozyAudioEngine(initialTheme);
  setSdvSoundHandler((ev: string) => audioEngine?.playSfx(ev));

  const audioToggleBtn = document.getElementById('btn-audio-toggle') as HTMLButtonElement | null;
  audioToggleBtn?.addEventListener('click', () => {
    if (!audioEngine) return;
    const on = audioEngine.toggle();
    audioToggleBtn.setAttribute('aria-pressed', String(on));
    audioToggleBtn.classList.toggle('sdv-frame-btn-amber', on);
    audioToggleBtn.classList.toggle('sdv-frame-btn', !on);
    audioToggleBtn.title = on
      ? 'Tắt nhạc nền & hiệu ứng âm thanh (SFX)'
      : 'Bật nhạc nền & hiệu ứng âm thanh (SFX)';
    showToast(on ? 'Đã bật nhạc nền & âm thanh hiệu ứng' : 'Đã tắt âm thanh');
  });

  const ambientEl = document.getElementById('bn-ambient-canvas') as HTMLCanvasElement | null;
  if (ambientEl) ambientCanvas = initAmbientCanvas(ambientEl, initialTheme);
  const pointerEl = document.getElementById('bn-pointer-canvas') as HTMLCanvasElement | null;
  if (pointerEl) pointerParticles = initPointerParticles(pointerEl, initialTheme);

  setTheme(initialTheme);
  runCalculation();
  window.dispatchEvent(new Event('resize'));
}

boot();
