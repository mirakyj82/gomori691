"use strict";

const openApp = document.getElementById("open-app");
const installButton = document.getElementById("install");
const status = document.getElementById("status");
const instructions = document.getElementById("instructions");
const mode = window.matchMedia("(display-mode: standalone)");
const isInstalled = mode.matches || navigator.standalone === true;
const startRequested = new URL(location.href).searchParams.get("open") === "1";

if (isInstalled || startRequested) {
  document.body.classList.add("launch");
  instructions.hidden = true;
  document.getElementById("subtitle").textContent = "고모리691 앱을 여는 중입니다.";
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      document.getElementById("subtitle").textContent = "버튼을 눌러 고모리691 앱을 다시 열 수 있습니다.";
    }
  });
  window.setTimeout(() => {
    const target = new URL(openApp.href);
    window.location.replace(target.toString());
  }, 180);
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
