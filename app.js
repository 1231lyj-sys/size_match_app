// ---- 체형(가슴/허리) 추정 ----
// Size Korea류 평균 체형 데이터를 참고한 근사 회귀(참고용)이며, 정밀 측정을 대체하지 않습니다.
const HEIGHT_TABLE = [
  [160, 88, 72], [165, 90, 74], [170, 92, 76],
  [175, 95, 79], [180, 98, 82], [185, 101, 85], [190, 104, 88],
];

function lerp(a, b, t) { return a + (b - a) * t; }

function baseChestWaistFromHeight(height) {
  const t = HEIGHT_TABLE;
  if (height <= t[0][0]) return { chest: t[0][1], waist: t[0][2] };
  if (height >= t[t.length - 1][0]) return { chest: t[t.length - 1][1], waist: t[t.length - 1][2] };
  for (let i = 0; i < t.length - 1; i++) {
    const [h1, c1, w1] = t[i];
    const [h2, c2, w2] = t[i + 1];
    if (height >= h1 && height <= h2) {
      const f = (height - h1) / (h2 - h1);
      return { chest: lerp(c1, c2, f), waist: lerp(w1, w2, f) };
    }
  }
}

function estimateBodyMeasurements({ height, weight, flags }) {
  const bmi = weight / Math.pow(height / 100, 2);
  const base = baseChestWaistFromHeight(height);
  const bmiDelta = bmi - 21;
  let chest = base.chest + bmiDelta * 1.0;
  let waist = base.waist + bmiDelta * 1.5;

  for (const key of flags) {
    const f = BODY_SHAPE_FLAGS[key];
    if (!f) continue;
    chest += f.chest;
    waist += f.waist;
  }
  return { chest, waist, bmi };
}

// ---- 사이즈 범위에서 값 찾기 ----
function pickSizeFromRanges(value, ranges, fitPref) {
  const order = SIZE_ORDER.filter((s) => ranges[s]);
  for (const s of order) {
    const [min, max] = ranges[s];
    if (value >= min && value <= max) {
      // 핏 선호에 따라 경계 근처에서 위/아래 사이즈 보정
      const span = max - min;
      const posRatio = (value - min) / span; // 0 = 하한, 1 = 상한
      if (fitPref === "loose" && posRatio > 0.7) {
        const idx = order.indexOf(s);
        if (idx < order.length - 1) return order[idx + 1];
      }
      if (fitPref === "slim" && posRatio < 0.3) {
        const idx = order.indexOf(s);
        if (idx > 0) return order[idx - 1];
      }
      return s;
    }
  }
  // 범위를 벗어나면 가장 가까운 사이즈로
  const first = ranges[order[0]];
  const last = ranges[order[order.length - 1]];
  if (value < first[0]) return order[0];
  if (value > last[1]) return order[order.length - 1];
  return order[0];
}

function midpoint(range) { return (range[0] + range[1]) / 2; }

// ---- 메인 추천 로직 ----
function recommendClothingSize({ height, weight, flags, fitPref, anchor, targetBrandKey }) {
  const est = estimateBodyMeasurements({ height, weight, flags });
  let chest = est.chest;
  let waist = est.waist;
  let calibrationNote = null;

  if (anchor && anchor.brandKey && anchor.size) {
    const anchorBrand = CLOTHING_BRANDS[anchor.brandKey];
    const anchorSize = anchor.size;
    if (anchor.category === "top" || anchor.category === "both") {
      const range = anchorBrand.top[anchorSize];
      if (range) {
        const offset = midpoint(range) - chest;
        chest += offset;
        calibrationNote = calibrationNote || {};
        calibrationNote.chestOffset = offset;
      }
    }
    if (anchor.category === "bottom" || anchor.category === "both") {
      const range = anchorBrand.bottom[anchorSize];
      if (range) {
        const offset = midpoint(range) - waist;
        waist += offset;
        calibrationNote = calibrationNote || {};
        calibrationNote.waistOffset = offset;
      }
    }
  }

  const targetBrand = CLOTHING_BRANDS[targetBrandKey];
  const topSize = pickSizeFromRanges(chest, targetBrand.top, fitPref);
  const bottomSize = pickSizeFromRanges(waist, targetBrand.bottom, fitPref);

  return {
    estimated: est,
    adjusted: { chest, waist },
    calibrationNote,
    targetBrand,
    topSize,
    bottomSize,
  };
}

function mmToUs(mm) {
  const t = MM_TO_US;
  if (mm <= t[0][0]) return t[0][1];
  if (mm >= t[t.length - 1][0]) return t[t.length - 1][1];
  for (let i = 0; i < t.length - 1; i++) {
    const [m1, u1] = t[i];
    const [m2, u2] = t[i + 1];
    if (mm >= m1 && mm <= m2) {
      const f = (mm - m1) / (m2 - m1);
      return Math.round(lerp(u1, u2, f) * 2) / 2;
    }
  }
}

function recommendShoeSize({ anchorBrandKey, anchorMm, targetBrandKey, widthPref }) {
  const anchorBrand = SHOE_BRANDS[anchorBrandKey];
  const targetBrand = SHOE_BRANDS[targetBrandKey];
  const footLength = anchorMm - anchorBrand.offsetMm;
  let recommendedMm = footLength + targetBrand.offsetMm;
  if (widthPref === "wide") recommendedMm += 3;
  if (widthPref === "narrow") recommendedMm -= 2;
  recommendedMm = Math.round(recommendedMm / 5) * 5;
  return {
    footLength,
    recommendedMm,
    recommendedUs: mmToUs(recommendedMm),
    targetBrand,
  };
}

// ---- UI 바인딩 ----
document.addEventListener("DOMContentLoaded", () => {
  const brandKeys = Object.keys(CLOTHING_BRANDS);
  const shoeBrandKeys = Object.keys(SHOE_BRANDS);

  function fillSelect(sel, keys, map) {
    sel.innerHTML = keys.map((k) => `<option value="${k}">${map[k].label}</option>`).join("");
  }

  fillSelect(document.getElementById("anchorBrand"), brandKeys, CLOTHING_BRANDS);
  fillSelect(document.getElementById("targetBrand"), brandKeys, CLOTHING_BRANDS);
  fillSelect(document.getElementById("shoeAnchorBrand"), shoeBrandKeys, SHOE_BRANDS);
  fillSelect(document.getElementById("shoeTargetBrand"), shoeBrandKeys, SHOE_BRANDS);

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.target).classList.add("active");
    });
  });

  document.getElementById("clothingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const height = Number(document.getElementById("height").value);
    const weight = Number(document.getElementById("weight").value);
    const fitPref = document.getElementById("fitPref").value;
    const flags = Array.from(document.querySelectorAll(".bodyFlag:checked")).map((el) => el.value);
    const useAnchor = document.getElementById("useAnchor").checked;
    const targetBrandKey = document.getElementById("targetBrand").value;

    let anchor = null;
    if (useAnchor) {
      anchor = {
        brandKey: document.getElementById("anchorBrand").value,
        category: document.getElementById("anchorCategory").value,
        size: document.getElementById("anchorSize").value,
      };
    }

    const result = recommendClothingSize({ height, weight, flags, fitPref, anchor, targetBrandKey });
    renderClothingResult(result, targetBrandKey);
  });

  document.getElementById("shoeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const anchorBrandKey = document.getElementById("shoeAnchorBrand").value;
    const anchorMm = Number(document.getElementById("shoeAnchorMm").value);
    const targetBrandKey = document.getElementById("shoeTargetBrand").value;
    const widthPref = document.getElementById("widthPref").value;

    const result = recommendShoeSize({ anchorBrandKey, anchorMm, targetBrandKey, widthPref });
    renderShoeResult(result);
  });

  document.getElementById("useAnchor").addEventListener("change", (e) => {
    document.getElementById("anchorFields").style.display = e.target.checked ? "grid" : "none";
  });
});

function renderClothingResult(result, targetBrandKey) {
  const box = document.getElementById("clothingResult");
  const brand = CLOTHING_BRANDS[targetBrandKey];
  const { adjusted, calibrationNote, topSize, bottomSize } = result;

  let calibHtml = "";
  if (calibrationNote) {
    calibHtml = `<p class="note">입력하신 기준 브랜드/사이즈로 보정했습니다 (가슴 보정 ${calibrationNote.chestOffset ? calibrationNote.chestOffset.toFixed(1) : "0.0"}cm, 허리 보정 ${calibrationNote.waistOffset ? calibrationNote.waistOffset.toFixed(1) : "0.0"}cm).</p>`;
  }

  const confidenceBadge = brand.verified
    ? `<span class="badge badge-verified">일부 확인된 경향 반영</span>`
    : `<span class="badge badge-estimated">브랜드군 특성 기반 추정</span>`;

  box.innerHTML = `
    <h3>${brand.label} 추천 사이즈 ${confidenceBadge}</h3>
    <div class="size-cards">
      <div class="size-card"><span class="label">상의</span><span class="value">${topSize}</span></div>
      <div class="size-card"><span class="label">하의</span><span class="value">${bottomSize}</span></div>
    </div>
    <p>추정 가슴둘레 약 ${adjusted.chest.toFixed(1)}cm / 허리둘레 약 ${adjusted.waist.toFixed(1)}cm 기준입니다.</p>
    ${calibHtml}
    <p class="note">${brand.label} 핏 특징: ${brand.fitNote}</p>
    <p class="disclaimer">※ 공개된 일반 사이즈 가이드를 기반으로 한 참고값이며, 라인(플리스/우븐 등)에 따라 실제 사이즈표는 다를 수 있으니 구매 전 상품 상세페이지의 실측 사이즈표를 확인하세요.</p>
  `;
}

function renderShoeResult(result) {
  const box = document.getElementById("shoeResult");
  const { footLength, recommendedMm, recommendedUs, targetBrand } = result;
  box.innerHTML = `
    <h3>${targetBrand.label} 추천 사이즈</h3>
    <div class="size-cards">
      <div class="size-card"><span class="label">mm</span><span class="value">${recommendedMm}</span></div>
      <div class="size-card"><span class="label">US</span><span class="value">${recommendedUs}</span></div>
    </div>
    <p>추정 발 길이 약 ${footLength.toFixed(1)}mm 기준입니다.</p>
    <p class="note">${targetBrand.label} 핏 특징: ${targetBrand.note}</p>
    <p class="disclaimer">※ 모델(러닝화/라이프스타일화 등)에 따라 사이즈가 다를 수 있으니 구매 전 상품 상세페이지를 확인하세요.</p>
  `;
}
