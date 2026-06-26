const API_BASE_URL = "http://127.0.0.1:8000";

const pdfInput = document.getElementById("pdfInput");
const dropzone = document.getElementById("dropzone");
const fileList = document.getElementById("fileList");

const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const topbarSub = document.getElementById("topbarSub");

const resetBtn = document.getElementById("resetBtn");

const chatScroll = document.getElementById("chatScroll");
const chatInner = document.getElementById("chatInner");

const chatForm = document.getElementById("chatForm");
const questionInput = document.getElementById("questionInput");
const sendBtn = document.getElementById("sendBtn");

let uploadedCount = 0;
let failedCount = 0;
let controller = null;

/* -----------------------------
   STATUS
------------------------------*/
function setStatus(state, label) {
  statusDot.className = "status-dot";

  if (state === "busy") statusDot.classList.add("is-busy");
  if (state === "ready") statusDot.classList.add("is-ready");
  if (state === "error") statusDot.classList.add("is-error");

  statusText.textContent = label;
}

function refreshStatus() {
  if (uploadedCount === 0) {
    setStatus("idle", "No documents loaded");
    topbarSub.textContent = "Upload PDFs to begin chatting";
  } else {
    setStatus("ready", `${uploadedCount} document(s) ready`);
    topbarSub.textContent = "Chat is ready";
  }
}

/* -----------------------------
   CREATE PILL (100% STABLE)
------------------------------*/
function createFilePill(file) {
  const pill = document.createElement("div");
  pill.className = "file-pill";

  pill.innerHTML = `
    <svg class="file-pill-icon" viewBox="0 0 24 24" fill="none">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
        stroke="currentColor" stroke-width="1.5"/>
      <path d="M14 2v6h6" stroke="currentColor" stroke-width="1.5"/>
    </svg>

    <span class="file-pill-name">${file.name}</span>
    <span class="file-pill-state">Uploading...</span>
    <div class="file-pill-progress"></div>
  `;

  fileList.appendChild(pill);
  return pill;
}

/* -----------------------------
   UPLOAD (FIXED FLOW)
------------------------------*/
async function uploadFiles(files) {
  const arr = Array.from(files);
  if (!arr.length) return;

  setStatus("busy", "Uploading...");

  for (const file of arr) {
    const pill = createFilePill(file);

    const progress = pill.querySelector(".file-pill-progress");
    progress.style.width = "25%";

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE_URL}/upload-pdf`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error(await res.text());

      await res.json();

      progress.style.width = "100%";
      pill.querySelector(".file-pill-state").textContent = "Ready";
      pill.classList.add("is-success");

      uploadedCount++;

    } catch (e) {
      pill.querySelector(".file-pill-state").textContent = "Failed";
      pill.classList.add("is-error");

      failedCount++;
    }
  }

  refreshStatus();
}

/* -----------------------------
   INPUT
------------------------------*/
pdfInput.addEventListener("change", () => {
  uploadFiles(pdfInput.files);
  pdfInput.value = ""; // allow re-upload same file
});

/* -----------------------------
   DROPZONE
------------------------------*/
["dragover", "dragenter"].forEach(evt =>
  dropzone.addEventListener(evt, e => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  })
);

["dragleave", "drop"].forEach(evt =>
  dropzone.addEventListener(evt, e => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
  })
);

dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadFiles(e.dataTransfer.files);
});

/* -----------------------------
   CHAT
------------------------------*/
let typingEl = null;
let currentBotBubble = null;

function showTyping() {
  const row = document.createElement("div");
  row.className = "typing-row";

  row.innerHTML = `
    <div class="typing-bubble">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;

  chatInner.appendChild(row);
  chatScroll.scrollTop = chatScroll.scrollHeight;
  typingEl = row;
}

function hideTyping() {
  if (typingEl) {
    typingEl.remove();
    typingEl = null;
  }
}

function createBotBubble() {
  const row = document.createElement("div");
  row.className = "msg-row bot";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  row.appendChild(bubble);
  chatInner.appendChild(row);

  currentBotBubble = bubble;
  return bubble;
}

async function typeText(element, text) {
  element.textContent = "";
  for (let i = 0; i < text.length; i++) {
    element.textContent += text[i];
    await new Promise(r => setTimeout(r, 10)); // typing speed
  }
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const q = questionInput.value.trim();
  if (!q) return;

  // user message
  chatInner.innerHTML += `
    <div class="msg-row user">
      <div class="bubble">${q}</div>
    </div>
  `;

  questionInput.value = "";

  // UI state
  sendBtn.textContent = "Stop";
  sendBtn.disabled = false;

  showTyping();

  // abort controller for cancel
  controller = new AbortController();

  try {
    const res = await fetch(
      `${API_BASE_URL}/chat?question=${encodeURIComponent(q)}`,
      {
        method: "POST",
        signal: controller.signal
      }
    );

    const data = await res.json();

    hideTyping();

    const bubble = document.createElement("div");
    bubble.className = "msg-row bot";

    bubble.innerHTML = `
      <div class="bubble">${data.answer || data.error}</div>
    `;

    chatInner.appendChild(bubble);

  } catch (err) {
    hideTyping();

    if (err.name === "AbortError") {
      chatInner.innerHTML += `
        <div class="msg-row bot">
          <div class="bubble">⛔ Stopped by user</div>
        </div>
      `;
    } else {
      chatInner.innerHTML += `
        <div class="msg-row bot">
          <div class="bubble">Server error</div>
        </div>
      `;
    }
  }

  sendBtn.textContent = "Send";
  controller = null;
  chatScroll.scrollTop = chatScroll.scrollHeight;
});



/* -----------------------------
   RESET
------------------------------*/
resetBtn.addEventListener("click", () => {
  fileList.innerHTML = "";
  uploadedCount = 0;
  failedCount = 0;

  chatInner.innerHTML = "";
  refreshStatus();
});

refreshStatus();