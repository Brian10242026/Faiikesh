const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");
const statusText = document.getElementById("systemStatus");
const caption = document.getElementById("coreCaption");
const micButton = document.getElementById("micButton");
const history = [];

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

async function sendMessage(text) {
  const message = text.trim();
  if (!message) return;
  addMessage("user", message);
  history.push({ role: "user", content: message });
  input.value = "";
  input.disabled = true;
  caption.textContent = "WASHINGTON IS THINKING...";
  document.getElementById("core").style.filter = "brightness(1.5)";
  const pending = addMessage("assistant", "One moment. I'm processing that.");
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: history.slice(0, -1) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");
    pending.textContent = data.reply;
    history.push({ role: "assistant", content: data.reply });
    if (history.length > 20) history.splice(0, 2);
    caption.textContent = "AWAITING YOUR COMMAND";
    if (window.speechSynthesis && document.body.dataset.speak === "true") {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(data.reply));
    }
  } catch (error) {
    pending.textContent = error.message;
    caption.textContent = "CHECK SYSTEM CONFIGURATION";
  } finally {
    input.disabled = false;
    input.focus();
    document.getElementById("core").style.filter = "";
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});
document.querySelectorAll(".quick-card").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});

async function checkSystem() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    statusText.textContent = data.aiConfigured ? "ALL SYSTEMS ONLINE" : "API KEY REQUIRED";
    if (!data.aiConfigured) caption.textContent = "ADD YOUR API KEY TO ACTIVATE AI";
  } catch {
    statusText.textContent = "SERVER OFFLINE";
  }
}
checkSystem();

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.onstart = () => { micButton.classList.add("listening"); caption.textContent = "LISTENING..."; };
  recognition.onend = () => { micButton.classList.remove("listening"); if (caption.textContent === "LISTENING...") caption.textContent = "AWAITING YOUR COMMAND"; };
  recognition.onresult = event => sendMessage(event.results[0][0].transcript);
  recognition.onerror = () => { caption.textContent = "VOICE INPUT UNAVAILABLE"; };
  micButton.addEventListener("click", () => recognition.start());
} else {
  micButton.addEventListener("click", () => {
    addMessage("assistant", "Voice input is not supported in this browser. Try Chrome and allow microphone access.");
  });
  micButton.title = "Voice input not supported";
}
