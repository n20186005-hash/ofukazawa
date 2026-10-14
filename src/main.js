import "./style.css";
import { status } from "./data/status.js";
import { initWeather } from "./weather.js";

const statusGrid = document.querySelector("[data-status-grid]");
const statusUpdated = document.querySelector("[data-status-updated]");
const statusTitle = document.querySelector("[data-status-title]");
const statusIntro = document.querySelector("[data-status-intro]");

if (statusGrid) {
  statusGrid.innerHTML = status.items
    .map(
      (item) => `
        <article class="status-item status-${item.state}">
          <p>${item.label}</p>
          <div><span aria-hidden="true"></span><strong>${item.value}</strong></div>
          <small>${item.note}</small>
        </article>`
    )
    .join("");
}

if (statusTitle && status.heading) statusTitle.textContent = status.heading;
if (statusIntro && status.intro) statusIntro.textContent = status.intro;
if (statusUpdated) statusUpdated.textContent = `最終確認：${status.lastUpdated}`;

const routes = {
  short: {
    number: "01",
    label: "QUICK VIEW",
    title: "30分で、橋の全景を。",
    description: "長い階段を避けて、代表的な景色を楽しむ最短プラン。ドライブ途中や、小さなお子さま連れにも向いています。",
    steps: ["中山平側駐車場", "鳴子峡レストハウス", "見晴台", "駐車場へ戻る"],
    facts: [
      ["歩行距離", "約600m"],
      ["階段", "少なめ"],
      ["折り返し", "あり"],
      ["最寄りトイレ", "レストハウス前"]
    ],
    advice: "雨天でも比較的歩きやすいルートです。見晴台周辺では足元にご注意ください。"
  },
  classic: {
    number: "02",
    label: "CLASSIC",
    title: "90分で、谷の近くへ。",
    description: "見晴台から中山平側遊歩道へ。回顧橋（かいこばし）まで往復し、最後に大深沢橋を歩く、初めての方におすすめの順路です。",
    steps: ["見晴台", "中山平側入口", "回顧橋（かいこばし）", "大深沢橋"],
    facts: [
      ["歩行距離", "約1.7km"],
      ["階段", "やや多い"],
      ["折り返し", "あり"],
      ["最寄りトイレ", "レストハウス前"]
    ],
    advice: "遊歩道は9:00〜16:00。濡れた階段は滑りやすいため、歩きやすい靴がおすすめです。"
  },
  nature: {
    number: "03",
    label: "NATURE WALK",
    title: "2.5時間、森の奥行きへ。",
    description: "見晴台と短い区間の遊歩道、大深沢橋をつなぎ、約2.2kmの大深沢遊歩道を巡る自然派プラン。撮影にも十分な時間を取れます。",
    steps: ["見晴台", "鳴子峡遊歩道", "大深沢橋", "大深沢遊歩道"],
    facts: [
      ["歩行距離", "約4.2km"],
      ["階段", "多い"],
      ["折り返し", "一部あり"],
      ["最寄りトイレ", "レストハウス前"]
    ],
    advice: "雨天・強風時には短いルートへ変更を。飲み物と薄手の上着を用意してください。"
  }
};

const routeResult = document.querySelector("[data-route-result]");
const routeTabs = [...document.querySelectorAll("[data-route]")];

function renderRoute(key) {
  const route = routes[key];
  if (!routeResult || !route) return;
  routeResult.innerHTML = `
    <div class="route-overview">
      <div class="route-title-line"><span>${route.number}</span><p>${route.label}</p></div>
      <h3>${route.title}</h3>
      <p>${route.description}</p>
      <div class="route-advice"><span>!</span><p>${route.advice}</p></div>
    </div>
    <div class="route-path" aria-label="順路">
      ${route.steps
        .map(
          (step, index) => `
            <div class="route-step">
              <span>${String(index + 1).padStart(2, "0")}</span>
              <strong>${step}</strong>
            </div>`
        )
        .join("")}
    </div>
    <dl class="route-facts">
      ${route.facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}
    </dl>`;
}

routeTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    routeTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    renderRoute(tab.dataset.route);
  });
});

renderRoute("short");

const transports = {
  car: {
    eyebrow: "BY CAR",
    title: "鳴子峡中山平側駐車場へ",
    description: "東北自動車道 古川ICから国道47号を経由して約1時間。鳴子温泉街からは約10分です。",
    points: [
      ["普通車", "約253台"],
      ["大型バス", "約12台"],
      ["見晴台まで", "徒歩約3分"]
    ],
    note: "紅葉期の国道47号は混雑します。旅行の目安として、平日の午前9時前の到着がおすすめです。",
    mapLabel: "Google マップで駐車場を見る",
    mapUrl: "https://maps.google.com/?q=%E9%B3%B4%E5%AD%90%E5%B3%A1%E4%B8%AD%E5%B1%B1%E5%B9%B3%E5%81%B4%E9%A7%90%E8%BB%8A%E5%A0%B4"
  },
  train: {
    eyebrow: "BY TRAIN & BUS",
    title: "仙台 → 古川 → 鳴子温泉",
    description: "東北新幹線で古川駅へ、陸羽東線で鳴子温泉駅へ。鳴子温泉駅から鳴子峡まではタクシーで約10分です。",
    points: [
      ["鳴子温泉駅から", "タクシー約10分"],
      ["徒歩の場合", "約60分"],
      ["代行バス", "ICカード不可"]
    ],
    note: "鳴子温泉駅〜新庄駅間は列車運休中です。中山平温泉方面は代行バスをご利用ください。",
    mapLabel: "鳴子温泉駅の位置を見る",
    mapUrl: "https://maps.google.com/?q=%E9%B3%B4%E5%AD%90%E6%B8%A9%E6%B3%89%E9%A7%85"
  },
  walk: {
    eyebrow: "ON FOOT",
    title: "鳴子温泉駅から約60分",
    description: "国道沿いを歩く長めのアプローチです。歩道が狭い区間と車の往来があるため、明るい時間帯に余裕を持って移動してください。",
    points: [
      ["所要時間", "約60分"],
      ["距離の目安", "約4km"],
      ["おすすめ", "歩き慣れた方向け"]
    ],
    note: "紅葉期や悪天候時は、駅からタクシーまたは代行バスの利用をご検討ください。",
    mapLabel: "徒歩ルートを確認",
    mapUrl: "https://maps.google.com/?q=%E5%A4%A7%E6%B7%B1%E6%B2%A2%E6%A9%8B"
  }
};

const transportPanel = document.querySelector("[data-transport-panel]");
const transportTabs = [...document.querySelectorAll("[data-transport]")];

function renderTransport(key) {
  const item = transports[key];
  if (!transportPanel || !item) return;
  transportPanel.innerHTML = `
    <div class="transport-copy">
      <p>${item.eyebrow}</p>
      <h3>${item.title}</h3>
      <span>${item.description}</span>
      <a href="${item.mapUrl}" target="_blank" rel="noreferrer">${item.mapLabel} ↗</a>
    </div>
    <dl class="transport-points">
      ${item.points.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}
    </dl>
    <div class="transport-note"><span>旅のヒント</span><p>${item.note}</p></div>`;
}

transportTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    transportTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    renderTransport(tab.dataset.transport);
  });
});

renderTransport("car");

const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const mobileMenu = document.querySelector("[data-mobile-menu]");

window.addEventListener("scroll", () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 40);
});

menuButton?.addEventListener("click", () => {
  const open = !menuButton.classList.contains("is-open");
  menuButton.classList.toggle("is-open", open);
  mobileMenu?.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton?.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

initWeather();

document.querySelectorAll("details").forEach((detail) => {
  detail.addEventListener("toggle", () => {
    if (!detail.open) return;
    document.querySelectorAll("details").forEach((other) => {
      if (other !== detail) other.removeAttribute("open");
    });
  });
});

// Keep section deep-links stable after fonts and responsive images finish loading.
window.addEventListener("load", () => {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  window.setTimeout(() => target?.scrollIntoView({ block: "start" }), 120);
});

// Register the service worker for PWA / offline support (production only).
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
