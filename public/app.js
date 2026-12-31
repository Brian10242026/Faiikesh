const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");
const statusText = document.getElementById("systemStatus");
const caption = document.getElementById("coreCaption");
const micButton = document.getElementById("micButton");
const voiceToggle = document.getElementById("voiceToggle");
const memoryToggle = document.getElementById("memoryToggle");
const clearMemoryButton = document.getElementById("clearMemory");
const history = [];
const MEMORY_KEY = "washington.localMemory.v1";
const TASK_KEY = "washington.missions.v1";
let localMemory = [];

function readStorage(key, fallback) {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
  catch { return fallback; }
}
function saveMemory() {
  if (memoryToggle.checked) localStorage.setItem(MEMORY_KEY, JSON.stringify(localMemory.slice(-24)));
}
function addMessage(role, text) {
  const row = document.createElement("div");
  row.className = "message " + role;
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "assistant" ? "W" : "YOU";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (role === "assistant") {
    const label = document.createElement("b");
    label.textContent = "WASHINGTON";
    bubble.appendChild(label);
  }
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  bubble.appendChild(paragraph);
  row.append(avatar, bubble);
  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
  return paragraph;
}
function chooseMaleVoice() {
  const voices = speechSynthesis.getVoices();
  const english = voices.filter(v => /^en(-|_)/i.test(v.lang));
  return english.find(v => /male|david|mark|daniel|james|guy|alex|fred/i.test(v.name))
    || english.find(v => /google us english/i.test(v.name))
    || english[0] || voices[0] || null;
}
function speak(text) {
  if (!voiceToggle.checked || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.96;
  utterance.pitch = 0.82;
  const voice = chooseMaleVoice();
  if (voice) utterance.voice = voice;
  speechSynthesis.speak(utterance);
}
async function sendMessage(text) {
  const message = text.trim();
  if (!message || input.disabled) return;
  addMessage("user", message);
  history.push({ role: "user", content: message });
  if (memoryToggle.checked) { localMemory.push({ role: "user", content: message }); saveMemory(); }
  input.value = "";
  input.disabled = true;
  caption.textContent = "WASHINGTON IS THINKING...";
  document.getElementById("core").style.filter = "brightness(1.5)";
  const pending = addMessage("assistant", "Processing your request...");
  try {
    const response = await fetch("/api/chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: history.slice(0, -1), memory: memoryToggle.checked ? localMemory.slice(-12) : [] })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");
    pending.textContent = data.reply;
    history.push({ role: "assistant", content: data.reply });
    if (memoryToggle.checked) { localMemory.push({ role: "assistant", content: data.reply }); saveMemory(); }
    if (history.length > 20) history.splice(0, 2);
    caption.textContent = "AWAITING YOUR COMMAND";
    speak(data.reply);
  } catch (error) {
    pending.textContent = error.message;
    caption.textContent = "CHECK SYSTEM CONFIGURATION";
  } finally {
    input.disabled = false;
    input.focus();
    document.getElementById("core").style.filter = "";
  }
}
form.addEventListener("submit", event => { event.preventDefault(); sendMessage(input.value); });
document.querySelectorAll(".quick-card").forEach(button => button.addEventListener("click", () => sendMessage(button.dataset.prompt)));
voiceToggle.addEventListener("change", () => {
  if (!voiceToggle.checked && "speechSynthesis" in window) speechSynthesis.cancel();
});
memoryToggle.addEventListener("change", () => {
  if (memoryToggle.checked) {
    localMemory = readStorage(MEMORY_KEY, []);
    addMessage("assistant", "Local memory enabled. Recent conversation messages may now be saved on this device. You can clear them at any time.");
  } else {
    localStorage.removeItem(MEMORY_KEY);
    localMemory = [];
    addMessage("assistant", "Local memory disabled and saved conversation memory cleared from this browser.");
  }
});
clearMemoryButton.addEventListener("click", () => {
  localStorage.removeItem(MEMORY_KEY);
  localMemory = [];
  history.length = 0;
  addMessage("assistant", "Local memory cleared on this device.");
});
async function checkSystem() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    statusText.textContent = data.aiConfigured ? "ALL SYSTEMS ONLINE" : "API KEY REQUIRED";
    if (!data.aiConfigured) caption.textContent = "ADD YOUR API KEY TO ACTIVATE AI";
  } catch { statusText.textContent = "SERVER OFFLINE"; }
}
checkSystem();

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => { micButton.classList.add("listening"); caption.textContent = "LISTENING..."; };
  recognition.onend = () => { micButton.classList.remove("listening"); if (caption.textContent === "LISTENING...") caption.textContent = "AWAITING YOUR COMMAND"; };
  recognition.onresult = event => sendMessage(event.results[0][0].transcript);
  recognition.onerror = () => { caption.textContent = "VOICE INPUT UNAVAILABLE"; };
  micButton.addEventListener("click", () => { try { recognition.start(); } catch { caption.textContent = "VOICE INPUT IS ALREADY ACTIVE"; } });
} else {
  micButton.addEventListener("click", () => addMessage("assistant", "Voice input is not supported in this browser. Try Chrome and allow microphone access."));
  micButton.title = "Voice input not supported";
}

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
let tasks = readStorage(TASK_KEY, []);
function renderTasks() {
  taskList.replaceChildren();
  if (!tasks.length) {
    const empty = document.createElement("li");
    empty.className = "empty-task";
    empty.textContent = "No missions yet. Add your first task above.";
    taskList.appendChild(empty);
    return;
  }
  tasks.forEach(task => {
    const item = document.createElement("li");
    item.className = "task-item";
    const label = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = Boolean(task.done);
    check.addEventListener("change", () => { task.done = check.checked; persistTasks(); renderTasks(); });
    const text = document.createElement("span");
    text.textContent = task.text;
    if (task.done) text.className = "task-done";
    label.append(check, text);
    const remove = document.createElement("button");
    remove.type = "button"; remove.className = "remove-task"; remove.textContent = "×"; remove.setAttribute("aria-label", "Delete task");
    remove.addEventListener("click", () => { tasks = tasks.filter(t => t.id !== task.id); persistTasks(); renderTasks(); });
    item.append(label, remove);
    taskList.appendChild(item);
  });
}
function persistTasks() { localStorage.setItem(TASK_KEY, JSON.stringify(tasks)); }
taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), text, done: false });
  persistTasks(); renderTasks(); taskInput.value = "";
});
renderTasks();
