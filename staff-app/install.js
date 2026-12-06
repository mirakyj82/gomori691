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
  const frame = document.createElement("iframe");
  frame.id = "app-frame";
  frame.src = openApp.href;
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
