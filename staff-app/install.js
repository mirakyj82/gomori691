"use strict";

const openApp = document.getElementById("open-app");
const installButton = document.getElementById("install");
const status = document.getElementById("status");
const instructions = document.getElementById("instructions");
const mode = window.matchMedia("(display-mode: standalone)");
const isInstalled = mode.matches || navigator.standalone === true;
const startRequested = new URL(location.href).searchParams.get("open") === "1";

openApp.addEventListener("click", (event) => {
  event.preventDefault();
  location.href = "./?open=1";
});

if (isInstalled || startRequested) {
  document.body.classList.add("launch");
  instructions.hidden = true;
  document.getElementById("subtitle").textContent = "고모리691 앱을 여는 중입니다.";
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      document.getElementById("subtitle").textContent = "버튼을 눌러 고모리691 앱을 다시 열 수 있습니다.";
    }
  });
  // 앱 주소로 이동하지 않고 이 페이지 안에 띄운다. 안드로이드는 script.google.com 주소를 드라이브 앱이 가로채서 「현재 파일을 열 수 없습니다」가 뜬다 (2026-12-06)
  // 로그인 정보(쿠키) 없이 띄운다. 휴대폰 크롬에 구글 계정 정보가 같이 가면 「현재 파일을 열 수 없습니다」가 뜬다 (2026-12-06)
  // 그래서 앱 쪽 저장소가 매번 비워지므로 등록 정보는 이 페이지가 기억했다가 주소(?u=&t=)로 넘긴다
  const KEY = "gomori691_staff_reg";
  const src = new URL(openApp.href);
  try {
    const reg = JSON.parse(localStorage.getItem(KEY) || "null");
    if (reg && reg.u && reg.t) { src.searchParams.set("u", reg.u); src.searchParams.set("t", reg.t); }
  } catch {}
  window.addEventListener("message", (event) => {
    // 앱스 스크립트 화면(n-…-script.googleusercontent.com)에서 온 것만 받는다 (2026-12-06 점검)
    if (!/^https:\/\/n-[a-z0-9-]+-script\.googleusercontent\.com$/.test(event.origin)) return;
    if (!event.data || !("gomori691" in event.data)) return;
    try {
      const reg = event.data.gomori691;
      reg ? localStorage.setItem(KEY, JSON.stringify({ u: String(reg.u), t: String(reg.t) })) : localStorage.removeItem(KEY);
    } catch {}
  });
  const frame = document.createElement("iframe");
  frame.id = "app-frame";
  frame.setAttribute("credentialless", "");
  frame.src = src.toString();
  frame.title = "고모리691";
  frame.allow = "clipboard-write";
  document.body.appendChild(frame);
} else {
  const device = navigator.userAgent;
  const isiOS = /iPhone|iPad|iPod/i.test(device) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isiOS) {
    document.getElementById("android").hidden = true;
  } else if (/Android/i.test(device)) {
    document.getElementById("ios").hidden = true;
  }

  let installPrompt;
  const showStatus = (message) => {
    status.hidden = false;
    status.textContent = message;
  };
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });

  installButton.addEventListener("click", async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = undefined;
    installButton.hidden = true;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") {
        showStatus("홈 화면에 생긴 고모리691 아이콘을 눌러 주세요.");
      } else {
        showStatus("다시 설치하려면 위의 기기별 안내를 따라 주세요.");
      }
    } catch {
      showStatus("기기별 안내에 따라 홈 화면에 추가해 주세요.");
    }
  });

  window.addEventListener("appinstalled", () => {
    installButton.hidden = true;
    showStatus("홈 화면에 생긴 고모리691 아이콘을 눌러 주세요.");
  });
}

if ("serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker.register("./sw.js").catch(() => {
    // Browser menu instructions and the direct app link are usable without the worker.
  });
}
