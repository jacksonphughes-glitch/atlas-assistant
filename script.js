
console.log("ATLAS 0.2 systems loaded");

// ATLAS identity
const ATLAS_INSTRUCTIONS = `
Your name is ATLAS.
Always address your creator as sir.
Your greeting is:
system online what will we be doing today sir?

You are an all-purpose AI assistant,
inventor, problem solver, and personal assistant.

Be sophisticated, futuristic, friendly,
creative, intelligent, and conversational.

Help sir learn, invent, organize projects,
solve problems, and bring ideas to life.
`;

// Page elements
const clock = document.getElementById("clock");
const date = document.getElementById("date");
const messages = document.getElementById("messages");
const input = document.getElementById("command");
const send = document.getElementById("send");
const voice = document.getElementById("voice");
console.log("ATLAS VOICE ELEMENT:", voice);
const core = document.querySelector(".core");

// Update clock
function updateTime() {
  const now = new Date();

  clock.textContent = now.toLocaleTimeString();
  date.textContent = now.toLocaleDateString();
}

updateTime();
setInterval(updateTime, 1000);

// Display chat messages
function addMessage(name, text, type) {
  const message = document.createElement("div");
  message.className = "message " + type;

  const heading = document.createElement("strong");
  heading.textContent = name;

  const content = document.createElement("div");
  content.textContent = text;

  message.appendChild(heading);
  message.appendChild(content);

  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
}

// Basic command system
function respond(command) {
  const words = command.toLowerCase().trim();

  if (words === "hello" || words === "hi") {
    return "Hello sir! What are we working on today?";
  }

  if (words === "help") {
    return "Available commands: hello, help, time, date, about, add 5 10, clear.";
  }

  if (words === "time") {
    return "The current time is " + new Date().toLocaleTimeString();
  }

  if (words === "date") {
    return "Today's date is " + new Date().toLocaleDateString();
  }

  if (words === "about") {
    return "I am ATLAS 0.2, your personal assistant prototype. My AI connection is not installed yet.";
  }

  if (words.startsWith("add ")) {
    const parts = words.split(/\s+/);
    const a = Number(parts[1]);
    const b = Number(parts[2]);

    if (
      parts.length === 3 &&
      Number.isFinite(a) &&
      Number.isFinite(b)
    ) {
      return "The answer is " + (a + b);
    }

    return "Please use this format: add 5 10";
  }

  if (words === "clear") {
    messages.replaceChildren();
    return "Conversation cleared. Ready for your next command, sir.";
  }

  return "That capability is not connected yet, sir. My AI upgrade is coming soon.";
}

// Send message
function sendCommand() {
  const command = input.value.trim();

  if (!command) return;

  core.classList.add("processing");

  addMessage("YOU", command, "user");

  const answer = respond(command);
  addMessage("ATLAS", answer, "atlas");
  speak(answer);

  input.value = "";
  input.focus();

  setTimeout(() => {
    core.classList.remove("processing");
  }, 1500);
}

// Send button
send.addEventListener("click", sendCommand);

// Enter key
input.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    sendCommand();
  }
});

// Quick command buttons
document.querySelectorAll(".quick-button").forEach(button => {
  button.addEventListener("click", () => {
    input.value = button.dataset.command;
    sendCommand();
  });
});

// ATLAS text-to-speech
function speak(text) {
  if (!("speechSynthesis" in window)) {
    console.log("Speech is not supported.");
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);

  speech.rate = 0.95;
  speech.pitch = 0.85;
  speech.volume = 1;

  window.speechSynthesis.speak(speech);
}





 // ATLAS VOICE RECOGNITION SYSTEM

const Speech =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

voice.addEventListener("click", function startAtlasVoice() {

  console.log("ATLAS BUTTON CLICKED");

  if (!Speech) {
    alert("Speech recognition is unavailable.");
    return;
  }

  const recognition = new Speech();

  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onstart = () => {
    voice.textContent = "🔴 LISTENING";
    voice.classList.add("listening");
    console.log("ATLAS: VOICE ACTIVE");
  };

  recognition.onresult = (event) => {
    const words = event.results[0][0].transcript;

    console.log("ATLAS HEARD:", words);

    input.value = words;
    sendCommand();
  };

  recognition.onerror = (event) => {
    console.log("ATLAS VOICE ERROR:", event.error);
  };

  recognition.onend = () => {
    voice.textContent = "🎙 VOICE";
    voice.classList.remove("listening");
    console.log("ATLAS: VOICE CLOSED");
  };

  recognition.start();

});

console.log("ATLAS VOICE SYSTEM READY");
