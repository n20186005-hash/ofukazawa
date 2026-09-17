// Weather widget for ofukazawa.com
// Talks only to our own origin (/api/weather). If that endpoint is missing
// (e.g. a static-only deploy), it falls back to the public forecast API.
// Nothing in the rendered UI mentions the data source, keys, or licensing.
//
// The widget does not just show numbers. It turns the forecast into advice a
// visitor can act on: clothing, how to spend the day, what to bring, and a
// risk banner when conditions call for caution. Only the items that match the
// current weather are shown; nothing is forced onto the page.

const COORDS = { lat: 38.7403, lon: 140.6918 };
const FORECAST_API =
  `https://api.open-meteo.com/v1/forecast?latitude=${COORDS.lat}&longitude=${COORDS.lon}` +
  `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,uv_index` +
  `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,sunrise,sunset` +
  `&timezone=Asia%2FTokyo&forecast_days=7`;

// WMO weather interpretation codes -> [Japanese label, emoji]
const WMO = {
  0: ["晴れ", "☀️"],
  1: ["概ね晴れ", "🌤️"],
  2: ["一部曇り", "⛅"],
  3: ["曇り", "☁️"],
  45: ["霧", "🌫️"],
  48: ["霧", "🌫️"],
  51: ["霧雨", "🌦️"], 53: ["霧雨", "🌦️"], 55: ["霧雨", "🌦️"],
  56: ["氷霧雨", "🌧️"], 57: ["氷霧雨", "🌧️"],
  61: ["雨", "🌧️"], 63: ["雨", "🌧️"], 65: ["強い雨", "🌧️"],
  66: ["氷雨", "🌧️"], 67: ["氷雨", "🌧️"],
  71: ["雪", "🌨️"], 73: ["雪", "🌨️"], 75: ["雪", "🌨️"],
  77: ["雪粒", "🌨️"],
  80: ["にわか雨", "🌦️"], 81: ["にわか雨", "🌦️"], 82: ["突発的な雨", "🌦️"],
  85: ["にわか雪", "🌨️"], 86: ["にわか雪", "🌨️"],
  95: ["雷雨", "⛈️"], 96: ["雷雨と雹", "⛈️"], 99: ["雷雨と雹", "⛈️"]
};

function describe(code) {
  return WMO[code] || ["不明", "🌡️"];
}

function weekday(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return ["日", "月", "火", "水", "木", "金", "土"][d.getDay()];
}

// Beaufort scale from wind speed in km/h.
function beaufort(kmh) {
  const bounds = [0, 1, 6, 12, 20, 29, 39, 50, 62, 75, 89];
  let level = 0;
  for (const b of bounds) {
    if (kmh >= b) level++;
    else break;
  }
  return level;
}

function uvText(uv) {
  if (uv >= 8) return "非常に強い";
  if (uv >= 6) return "強い";
  if (uv >= 3) return "中程度";
  return "弱";
}

function isRainCode(code) {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
}

// 0 = none, 1 = light, 2 = moderate/heavy
function rainSeverity(code) {
  if (code >= 66 && code <= 67) return 2;
  if (code === 65 || code === 63 || code === 82 || code === 81) return 2;
  if ((code >= 51 && code <= 61) || code === 80) return 1;
  return 0;
}

// Turn today's weather numbers into executable advice.
// Returns four lists; the UI only renders the items that apply.
function buildAdvice(ctx) {
  const outfit = [];
  const activity = [];
  const items = [];
  const risk = [];

  const sev = Math.max(rainSeverity(ctx.code), rainSeverity(ctx.dailyCode));
  const thunder = (ctx.code >= 95 && ctx.code <= 99) || (ctx.dailyCode >= 95 && ctx.dailyCode <= 99);
  const snow = isSnow(ctx.code) || isSnow(ctx.dailyCode);
  const fog = ctx.code === 45 || ctx.code === 48 || ctx.dailyCode === 45 || ctx.dailyCode === 48;
  const clear = ctx.code === 0 || ctx.code === 1;
  const cloudy = ctx.code === 2 || ctx.code === 3;
  const windLvl = beaufort(ctx.wind);
  const raining = sev >= 1 || ctx.precip > 0;

  // --- Rain / thunder ---
  if (thunder) {
    risk.push("雷に注意。山や川辺、木の下での雨宿りは避け、安全な建物へ移動してください。");
    activity.push("水上や渓谷のアクティビティは中止になりやすいため、屋内で過ごすのが安心です。");
  } else if (sev === 2) {
    risk.push("雨が強いため、谷底や低い場所、増水した川辺は避けてください。");
    activity.push("屋外の散策は控えめに。レストハウスなど屋内で休憩しながら過ごしましょう。");
    items.push("レインコート（長い傘は風で壊れやすいため非推奨）。");
  } else if (sev === 1 || ctx.precip > 0) {
    outfit.push("小雨のため、足元にご注意を。遊歩道は滑りやすくなります。");
    activity.push("露天の見学は体感が悪くなります。雨の合間を見て散策してください。");
    items.push("折りたたみ傘。");
  }

  if (!thunder && sev < 2 && ctx.prob >= 60) {
    outfit.push("今日は降水の可能性が高いため、雨具を携帯すると安心です。");
    activity.push("屋内の施設を優先し、渓谷散策は雨の合間にすると快適です。");
    if (!items.includes("折りたたみ傘。")) items.push("折りたたみ傘 / レインウェア。");
  }

  // --- Heat & UV ---
  if (ctx.tmax >= 32 || ctx.feels >= 32) {
    outfit.push("気温が高いため、通気性の良い軽い服装でお出かけください。");
    activity.push("正午の外出は避け、屋外の滞在は短めにしてください。");
    items.push("日焼け止め、十分な飲み物、暑さ対策グッズ。");
  }
  if (ctx.uv >= 5) {
    items.push("紫外線が強いため、日焼け止め・サングラス・帽子を。");
    activity.push("日陰を活用し、こまめに休憩を。");
  } else if (clear) {
    items.push("日焼け止めをお忘れなく。");
  }

  // --- Cold ---
  if (ctx.tmax - ctx.tmin > 8) {
    outfit.push("昼夜の寒暖差が大きいため、羽織るものがあると便利です。");
  }
  if (ctx.tmax <= 10) {
    outfit.push("気温が低いため、防寒対策をしてください。");
    items.push("厚手の上着、マフラー。");
  }

  // --- Wind ---
  if (windLvl >= 7) {
    risk.push("強風のため、遊歩道の高い場所や岩場、看板から離れてください。遊覧等は運休になりやすいです。");
    activity.push("屋外の渓谷アクティビティは中止になりやすいので、屋内で過ごすのが安心です。");
    outfit.push("風が強いため、帽子は飛びやすく、ゆったりした服は避けてください。");
  } else if (windLvl >= 5) {
    outfit.push("風がやや強いため、帽子は飛びやすく、ゆったりした服は避けてください。");
    activity.push("遊覧船等の運航が止まる場合があります。");
  }

  // --- Fog ---
  if (fog) {
    risk.push("視界が悪いため、渓谷の見通しが効きません。無理な散策は避けてください。");
  }

  // --- Snow / ice ---
  if (snow) {
    items.push("滑り止めがあると安心です。");
    activity.push("路面の凍結に注意。遊歩道は特に滑りやすいです。");
    outfit.push("雪や冷え込みに対応できる服装で。");
  }

  // --- Calm baseline (only when nothing hazardous) ---
  if (!raining && !thunder && !snow && !fog && windLvl < 5 && ctx.tmax < 32) {
    if (clear) {
      activity.push("晴れの日は屋外の散策に適しています。朝焼け・夕焼けもおすすめです。");
    } else if (cloudy) {
      activity.push("光が柔らかく、写真撮影に適しています。長時間の屋外も快適です。");
    } else {
      activity.push("穏やかな天気です。渓谷の散策をゆっくりお楽しみください。");
    }
  }

  return { outfit, activity, items, risk };
}

function isSnow(code) {
  return (code >= 71 && code <= 77) || (code >= 85 && code <= 86);
}

function listHtml(arr, fallback) {
  if (!arr.length) return `<p class="weather-empty">${fallback}</p>`;
  return `<ul>${arr.map((x) => `<li>${x}</li>`).join("")}</ul>`;
}

function bindTabs(mount) {
  const tabs = mount.querySelectorAll(".weather-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const name = tab.dataset.tab;
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      mount.querySelectorAll(".weather-panel").forEach((p) => {
        p.hidden = p.dataset.panel !== name;
      });
    });
  });
}

const CACHE_KEY = "ofukazawa-weather-v1";

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj || !obj.data) return null;
    return obj;
  } catch {
    return null;
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* storage may be unavailable; ignore */
  }
}

async function fetchJSON(url) {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("bad status " + res.status);
  return res.json();
}

function render(data) {
  const mount = document.querySelector("[data-weather]");
  if (!mount || !data || !data.current || !data.daily) return;

  const c = data.current;
  const [cLabel, cIcon] = describe(c.weather_code);
  const d = data.daily;
  const uvNow = c.uv_index ?? d.uv_index_max?.[0] ?? 0;
  const prob = d.precipitation_probability_max?.[0] ?? 0;
  const windLvl = beaufort(c.wind_speed_10m);

  const ctx = {
    temp: c.temperature_2m,
    tmax: d.temperature_2m_max[0],
    tmin: d.temperature_2m_min[0],
    feels: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    wind: c.wind_speed_10m,
    gust: c.wind_gusts_10m,
    code: c.weather_code,
    dailyCode: d.weather_code[0],
    uv: uvNow,
    prob,
    precip: c.precipitation
  };

  const advice = buildAdvice(ctx);

  const riskHtml = advice.risk.length
    ? `<div class="weather-risk" role="alert"><span class="weather-risk-badge">注意</span><ul>${advice.risk
        .map((r) => `<li>${r}</li>`)
        .join("")}</ul></div>`
    : "";

  const days = d.time
    .map((t, i) => {
      const [, icon] = describe(d.weather_code[i]);
      const p = d.precipitation_probability_max?.[i];
      const rainText = p == null ? "" : `雨 ${p}%`;
      return `
        <div class="weather-day">
          <span class="weather-day-name">${i === 0 ? "今日" : weekday(t)}</span>
          <span class="weather-day-icon" aria-hidden="true">${icon}</span>
          <span class="weather-day-temp"><b>${Math.round(d.temperature_2m_max[i])}°</b> / ${Math.round(d.temperature_2m_min[i])}°</span>
          <span class="weather-day-rain">${rainText}</span>
        </div>`;
    })
    .join("");

  mount.innerHTML = `
    <div class="weather-now">
      <div class="weather-now-main">
        <span class="weather-now-icon" aria-hidden="true">${cIcon}</span>
        <div class="weather-now-read">
          <span class="weather-now-temp">${Math.round(c.temperature_2m)}°</span>
          <span class="weather-now-desc">${cLabel}・${Math.round(d.temperature_2m_min[0])}° / ${Math.round(d.temperature_2m_max[0])}°</span>
        </div>
      </div>
      <dl class="weather-now-meta">
        <div><dt>体感</dt><dd>${Math.round(c.apparent_temperature)}°</dd></div>
        <div><dt>湿度</dt><dd>${c.relative_humidity_2m}%</dd></div>
        <div><dt>風</dt><dd>${windLvl}（${Math.round(c.wind_speed_10m / 3.6)}m/s）</dd></div>
        <div><dt>紫外線</dt><dd>${uvText(uvNow)}</dd></div>
        <div><dt>降水確率</dt><dd>${prob}%</dd></div>
      </dl>
    </div>
    ${riskHtml}
    <div class="weather-advice">
      <div class="weather-tabs" role="tablist" aria-label="天気に合わせたアドバイス">
        <button type="button" class="weather-tab is-active" data-tab="outfit" role="tab" aria-selected="true">服装</button>
        <button type="button" class="weather-tab" data-tab="activity" role="tab" aria-selected="false">過ごし方</button>
        <button type="button" class="weather-tab" data-tab="items" role="tab" aria-selected="false">持ち物</button>
      </div>
      <div class="weather-panel" data-panel="outfit" role="tabpanel">${listHtml(
        advice.outfit,
        "特別な服装の工夫は不要です。動きやすい格好でお出かけください。"
      )}</div>
      <div class="weather-panel" data-panel="activity" role="tabpanel" hidden>${listHtml(
        advice.activity,
        "穏やかな天気です。渓谷の散策をゆっくりお楽しみください。"
      )}</div>
      <div class="weather-panel" data-panel="items" role="tabpanel" hidden>${listHtml(
        advice.items,
        "特別な持ち物は不要です。"
      )}</div>
    </div>
    <div class="weather-forecast">
      <p class="weather-forecast-title">あすからの予報</p>
      <div class="weather-days">${days}</div>
    </div>`;

  bindTabs(mount);
}

function setUpdated(at) {
  const el = document.querySelector("[data-weather-updated]");
  if (!el || !at) return;
  const t = new Date(at);
  const hh = String(t.getHours()).padStart(2, "0");
  const mm = String(t.getMinutes()).padStart(2, "0");
  el.textContent = `更新：${t.getFullYear()}年${t.getMonth() + 1}月${t.getDate()}日 ${hh}:${mm}（東北地方の天気）`;
}

export function initWeather() {
  const mount = document.querySelector("[data-weather]");
  if (!mount) return;

  const cached = readCache();
  if (cached) {
    render(cached.data);
    setUpdated(cached.at);
  }

  (async () => {
    try {
      let data = null;
      try {
        data = await fetchJSON("/api/weather");
      } catch {
        data = await fetchJSON(FORECAST_API);
      }
      writeCache(data);
      render(data);
      setUpdated(Date.now());
    } catch {
      if (!cached) {
        mount.innerHTML =
          '<p class="weather-error">天気情報を取得できませんでした。しばらくしてから再度ご確認ください。</p>';
      }
    }
  })();
}
