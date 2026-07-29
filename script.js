"use strict";

// ------------------------------------------------------------------
// STORAGE (localStorage — persists chat history across page refresh)
// ------------------------------------------------------------------
const STORAGE_KEY = "ch7_messages";

function loadMessages() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveMessages(messages) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

// ------------------------------------------------------------------
// PREDEFINED "BOT" RESPONSES
// ------------------------------------------------------------------
const BOT_RESPONSES = [
  "Copy that. Message received loud and clear.",
  "Standing by. Go ahead with your traffic.",
  "Roger. Logging that transmission now.",
  "Signal's a little weak but I copy the message.",
  "Acknowledged. Anything else to report?",
  "10-4. That's noted on the log.",
  "Copy. Switching to receive.",
  "Understood. Over to you."
];

function getBotReply() {
  return BOT_RESPONSES[Math.floor(Math.random() * BOT_RESPONSES.length)];
}

// ------------------------------------------------------------------
// DOM REFS
// ------------------------------------------------------------------
const logEl = document.getElementById("log");
const logEmptyEl = document.getElementById("logEmpty");
const inputEl = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const onAirEl = document.getElementById("onAir");
const onAirLabel = document.getElementById("onAirLabel");

// ------------------------------------------------------------------
// RENDERING
// ------------------------------------------------------------------
function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function createMessageNode(msg) {
  const wrap = document.createElement("div");
  wrap.className = "transmission " + (msg.sender === "user" ? "tx" : "rx");

  const tagRow = document.createElement("div");
  tagRow.className = "tag-row";

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = msg.sender === "user" ? "TX" : "RX";

  const time = document.createElement("span");
  time.className = "timestamp";
  time.textContent = formatTime(msg.time);

  tagRow.appendChild(tag);
  tagRow.appendChild(time);

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = msg.text;

  wrap.appendChild(tagRow);
  wrap.appendChild(bubble);
  return wrap;
}

function renderAll() {
  logEl.innerHTML = "";
  const all = loadMessages();

  if (all.length === 0) {
    logEl.appendChild(logEmptyEl);
    return;
  }

  all.forEach(function (msg) {
    logEl.appendChild(createMessageNode(msg));
  });

  scrollToBottom();
}

function scrollToBottom() {
  requestAnimationFrame(function () {
    logEl.scrollTop = logEl.scrollHeight;
  });
}

function showReceivingIndicator() {
  const el = document.createElement("div");
  el.className = "receiving";
  el.id = "receivingIndicator";
  el.innerHTML =
    '<div class="bars"><span></span><span></span><span></span><span></span></div>' +
    "<span>receiving transmission…</span>";
  logEl.appendChild(el);
  scrollToBottom();

  onAirEl.classList.add("active");
  onAirLabel.textContent = "RECEIVING";
}

function removeReceivingIndicator() {
  const el = document.getElementById("receivingIndicator");
  if (el) el.remove();
  onAirEl.classList.remove("active");
  onAirLabel.textContent = "STANDBY";
}

// ------------------------------------------------------------------
// MESSAGE FLOW
// ------------------------------------------------------------------
function addMessage(sender, text) {
  const all = loadMessages();
  const msg = {
    sender: sender,
    text: text,
    time: new Date().toISOString()
  };
  all.push(msg);
  saveMessages(all);

  if (logEmptyEl && logEmptyEl.parentNode === logEl) {
    logEl.innerHTML = "";
  }

  logEl.appendChild(createMessageNode(msg));
  scrollToBottom();
}

function handleSend() {
  const text = inputEl.value.trim();
  if (!text) return;

  addMessage("user", text);
  inputEl.value = "";
  inputEl.focus();

  const delay = 700 + Math.random() * 700;
  showReceivingIndicator();

  setTimeout(function () {
    removeReceivingIndicator();
    addMessage("bot", getBotReply());
  }, delay);
}

sendBtn.addEventListener("click", handleSend);
inputEl.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    handleSend();
  }
});

// ------------------------------------------------------------------
// INIT
// ------------------------------------------------------------------
renderAll();
inputEl.focus();
