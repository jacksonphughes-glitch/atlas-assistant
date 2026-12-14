
console.log("ATLAS 0.3 systems loaded");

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

// Cloudflare backend
const ATLAS_BACKEND =
  "https://atlas-ai-backend.jacksonphughes.workers.dev";

// Page elements
const clock = document.getElementById("clock");
const date = document.getElementById("date");
const messages = document.getElementById("messages");
const input = document.getElementById("command");
const send = document.getElementById("send");
const voice = document.getElementById("voice");
const core = document.querySelector(".core");

console.log("ATLAS VOICE ELEMENT:", voice);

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

// Local command system
function respond(command) {
  const words = command.toLowerCase().trim();
  
  // ATLAS PERSONAL MEMORY COMMANDS

  if (words.startsWith("remember ")) {
    const information = command.slice(9).trim();

    if (!information) {
      return "Please tell me what to remember, sir.";
    }

    return rememberInformation(information);
  }

  if (
    words === "what do you remember" ||
    words === "show memories" ||
    words === "recall memories"
  ) {
    return recallMemories();
  }

  if (
    words === "forget everything" ||
    words === "clear memories"
  ) {
    return forgetMemories();
  }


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
    return "I am ATLAS 0.3, your personal assistant prototype. My AI connection is being developed.";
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

  // Unknown commands go to the backend
  return null;
}

// Communicate with Cloudflare
async function askBackend(message) {
  const response = await fetch(ATLAS_BACKEND, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: message
    })
  });

  if (!response.ok) {
    throw new Error("Backend returned status " + response.status);
  }

  const data = await response.json();

  if (!data.reply) {
    throw new Error("No reply received from backend.");
  }

  return data.reply;
}

// Send message
async function sendCommand() {
  const command = input.value.trim();

  if (!command || send.disabled) return;

  core.classList.add("processing");
  addMessage("YOU", command, "user");

  input.value = "";
  send.disabled = true;

  try {
    let answer = respond(command);

    if (answer === null) {
      answer = await askBackend(command);
    }

    addMessage("ATLAS", answer, "atlas");
    speak(answer);

  } catch (error) {
    console.error("ATLAS CONNECTION ERROR:", error);

    const errorMessage =
      "I'm having trouble reaching my backend, sir. Please try again.";

    addMessage("ATLAS", errorMessage, "atlas");
    speak(errorMessage);

  } finally {
    send.disabled = false;
    input.focus();
    core.classList.remove("processing");
  }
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

// ATLAS voice recognition
const Speech =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

voice.addEventListener("click", function() {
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


// ========================================
// ATLAS 1.0 - PERSONAL MEMORY SYSTEM
// ========================================

const ATLAS_MEMORY_KEY = "atlas_personal_memory";

function getMemories() {
  try {
    return JSON.parse(
      localStorage.getItem(ATLAS_MEMORY_KEY) || "[]"
    );
  } catch (error) {
    console.error("ATLAS MEMORY ERROR:", error);
    return [];
  }
}

function saveMemories(memories) {
  localStorage.setItem(
    ATLAS_MEMORY_KEY,
    JSON.stringify(memories)
  );
}

function rememberInformation(information) {
  const memories = getMemories();

  memories.push({
    id: Date.now(),
    information: information,
    savedAt: new Date().toISOString()
  });

  saveMemories(memories);

  return "I have saved that to my personal memory, sir.";
}

function recallMemories() {
  const memories = getMemories();

  if (memories.length === 0) {
    return "My personal memory is currently empty, sir.";
  }

  return "Here is what I remember, sir:\n" +
    memories.map((memory, index) =>
      (index + 1) + ". " + memory.information
    ).join("\n");
}

function forgetMemories() {
  localStorage.removeItem(ATLAS_MEMORY_KEY);

  return "My saved personal memories have been cleared, sir.";
}

console.log("ATLAS 1.0 PERSONAL MEMORY SYSTEM ONLINE");

