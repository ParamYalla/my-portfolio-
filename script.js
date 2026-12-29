const text = [
  "Tech Support",
  "App Support",
  "IT Monitoring",
  "Desktop Support",
  "Web Designer & Developer",
  "Cloud & Networking Enthusiast",
];

let index = 0;
let charIndex = 0;
const typingElement = document.getElementById("typing");

function typeEffect() {
  if (!typingElement) return;
  if (charIndex < text[index].length) {
    typingElement.textContent += text[index].charAt(charIndex);
    charIndex++;
    setTimeout(typeEffect, 80);
  } else {
    setTimeout(eraseEffect, 1500);
  }
}

function eraseEffect() {
  if (!typingElement) return;
  if (charIndex > 0) {
    typingElement.textContent = text[index].substring(0, charIndex - 1);
    charIndex--;
    setTimeout(eraseEffect, 50);
  } else {
    index = (index + 1) % text.length;
    setTimeout(typeEffect, 500);
  }
}

typeEffect();

// ===== 5-MINUTE RATE LIMIT FOR COMMENT / CONTACT FORM =====
const COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
const STORAGE_KEY = "param_portfolio_last_msg_ts";

function getRemainingCooldownMs() {
  try {
    const lastSent = Number(localStorage.getItem(STORAGE_KEY) || "0");
    if (!lastSent) return 0;
    return Math.max(0, COOLDOWN_MS - (Date.now() - lastSent));
  } catch {
    return 0;
  }
}

function formatRemaining(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".comment-form");
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const statusEl = document.createElement("p");
  statusEl.className = "comment-status";
  statusEl.style.marginTop = "10px";
  statusEl.style.fontSize = "0.95rem";
  form.appendChild(statusEl);

  function syncCooldownUI() {
    const remaining = getRemainingCooldownMs();
    if (remaining > 0) {
      if (submitBtn) submitBtn.disabled = true;
      statusEl.textContent = `Rate limit active: you can send 1 message every 5 minutes. Try again in ${formatRemaining(remaining)}.`;
    } else {
      if (submitBtn) submitBtn.disabled = false;
      statusEl.textContent = "";
    }
  }

  syncCooldownUI();
  setInterval(syncCooldownUI, 1000);

  form.addEventListener("submit", async (e) => {
    const remaining = getRemainingCooldownMs();
    if (remaining > 0) {
      e.preventDefault();
      syncCooldownUI();
      return;
    }

    const action = form.getAttribute("action") || "";
    const isPlaceholder = !action || action.includes("YOUR_FORM_ID");

    // Record timestamp on attempt so spam/retries still respect the 5-min window
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors in restricted modes
    }

    if (isPlaceholder) {
      e.preventDefault();
      statusEl.textContent =
        "Cooldown started (5 min). Connect a real form/API endpoint in action to deliver messages.";
      syncCooldownUI();
      return;
    }

    e.preventDefault();
    const formData = new FormData(form);
    try {
      const res = await fetch(action, {
        method: form.method || "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        statusEl.textContent = "Sent privately. Next message allowed in 5 minutes.";
      } else {
        statusEl.textContent = "Could not send right now. Please try again later.";
      }
    } catch {
      statusEl.textContent = "Network error while sending.";
    }
    syncCooldownUI();
  });
});

// ===== CLIENT-SIDE DETERRENTS (NOT TRUE SECURITY) =====
document.addEventListener(
  "contextmenu",
  function (e) {
    e.preventDefault();
    return false;
  },
  false
);

document.addEventListener(
  "keydown",
  function (e) {
    const key = (e.key || "").toLowerCase();
    if (
      e.key === "F12" ||
      (e.ctrlKey && e.shiftKey && ["i", "c", "j", "k"].includes(key)) ||
      (e.ctrlKey && ["u", "s"].includes(key)) ||
      (e.metaKey && e.altKey && ["i", "c", "j"].includes(key))
    ) {
      e.preventDefault();
      return false;
    }
  },
  false
);

document.addEventListener(
  "mousedown",
  function (e) {
    if (e.button === 2 || e.button === 3) {
      e.preventDefault();
      return false;
    }
  },
  false
);

["selectstart", "copy", "cut"].forEach((evt) => {
  document.addEventListener(
    evt,
    function (e) {
      e.preventDefault();
      return false;
    },
    false
  );
});
