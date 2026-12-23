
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


  // ATLAS CALCULATOR


  // ATLAS CALCULATOR

  if (/^add\s+\d+\s+\d+$/.test(words)) {
    const parts = words.split(/\s+/);
    const a = Number(parts[1]);
    const b = Number(parts[2]);

    return "The answer is " + (a + b);
  }

  if (words === "clear") {
    messages.replaceChildren();
    return "Conversation cleared. Ready for your next command, sir.";
  }


  // ATLAS 1.2 - NATURAL LANGUAGE TASK COMMANDS

  if (
    words.startsWith("add a mission to ") ||
    words.startsWith("add a task to ") ||
    words.startsWith("create a task to ")
  ) {
    const title = command
      .replace(/^add a mission to |^add a task to |^create a task to /i, "")
      .trim();

    if (!title) {
      return "What mission would you like me to create, sir?";
    }

    const tasks = getTasks();

    tasks.push({
      id: Date.now(),
      title: title,
      description: "",
      completed: false
    });

    saveTasks(tasks);

    return "Mission added successfully, sir: " + title;
  }

  if (
    words === "show my tasks" ||
    words === "show my missions" ||
    words === "what are my tasks" ||
    words === "what missions do i have"
  ) {
    const tasks = getTasks();

    if (tasks.length === 0) {
      return "Your mission list is currently empty, sir.";
    }

    return "Your missions: " + tasks
      .map(task => (task.completed ? "Completed: " : "Pending: ") + task.title)
      .join(". ");
  }

  if (
    words === "show unfinished missions" ||
    words === "what tasks are left" ||
    words === "show pending tasks"
  ) {
    const pending = getTasks().filter(task => !task.completed);

    if (pending.length === 0) {
      return "You have no unfinished missions, sir.";
    }

    return "Your unfinished missions: " +
      pending.map(task => task.title).join(", ");
  }

  // ATLAS 1.2 - INTELLIGENT NOTES

  if (
    words.startsWith("create a note called ") ||
    words.startsWith("make a note called ")
  ) {
    const title = command
      .replace(/^create a note called |^make a note called /i, "")
      .trim();

    if (!title) {
      return "What should I call the note, sir?";
    }

    const notes = getNotes();

    const newNote = {
      id: Date.now(),
      title: title,
      content: ""
    };

    notes.push(newNote);
    saveNotes(notes);

    return "I've created a note called " + title + ", sir.";
  }

  if (
    words === "show my notes" ||
    words === "list my notes" ||
    words === "what are my notes"
  ) {
    const notes = getNotes();

    if (notes.length === 0) {
      return "You don't have any saved notes yet, sir.";
    }

    return "Your saved notes are: " +
      notes.map(note => note.title).join(", ");
  }

  if (words.startsWith("find my note ")) {
    const search = words.replace("find my note ", "").trim();

    const notes = getNotes();

    const match = notes.find(note =>
      note.title.toLowerCase().includes(search)
    );

    if (!match) {
      return "I couldn't find that note, sir.";
    }

    return "I found " + match.title + ". " + match.content;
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
    console.error("ATLAS: Speech synthesis unavailable.");
    return;
  }

  const synth = window.speechSynthesis;

  synth.cancel();

  const speech = new SpeechSynthesisUtterance(String(text));

  speech.lang = "en-US";
  speech.rate = 1;
  speech.pitch = 0.9;
  speech.volume = 1;

  const voices = synth.getVoices();
  const englishVoice = voices.find(
    voice => voice.lang === "en-US"
  );

  if (englishVoice) {
    speech.voice = englishVoice;
  }

  speech.onerror = event => {
    console.error("ATLAS SPEECH ERROR:", event.error);
  };

  speech.onstart = () => {
    console.log("ATLAS VOICE STARTED");
  };

  synth.speak(speech);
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

  updateDashboard();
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
  localStorage.removeItem(ATLAS_MEMORY_KEY);updateDashboard();

  return "My saved personal memories have been cleared, sir.";
}

console.log("ATLAS 1.0 PERSONAL MEMORY SYSTEM ONLINE");

// ========================================
// ATLAS 1.0 - NOTES ENGINE
// ========================================

const ATLAS_NOTES_KEY = "atlas_saved_notes";

let editingNoteId = null;

function getNotes() {
  try {
    return JSON.parse(
      localStorage.getItem(ATLAS_NOTES_KEY) || "[]"
    );
  } catch (error) {
    console.error("ATLAS NOTES ERROR:", error);
    return [];
  }
}


function saveNotes(notes) {
  localStorage.setItem(
    ATLAS_NOTES_KEY,
    JSON.stringify(notes)
  );

  updateDashboard();
}


function renderNotes() {
  const notes = getNotes();
  const notesList = document.getElementById("notesList");
  const noteCount = document.getElementById("noteCount");

  if (!notesList || !noteCount) return;

  noteCount.textContent =
    notes.length + (notes.length === 1 ? " NOTE" : " NOTES");

  notesList.replaceChildren();

  if (notes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-notes";
    empty.textContent = "No notes saved yet.";
    notesList.appendChild(empty);
    return;
  }

  notes.forEach(note => {
    const card = document.createElement("div");
    card.className = "note-card";

    const title = document.createElement("h4");
    title.textContent = note.title;

    const content = document.createElement("p");
    content.textContent = note.content;

    const editButton = document.createElement("button");
    editButton.className = "note-delete";
    editButton.textContent = "EDIT";
    editButton.dataset.action = "edit";
    editButton.dataset.id = note.id;

    const deleteButton = document.createElement("button");
    deleteButton.className = "note-delete";
    deleteButton.textContent = "DELETE";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = note.id;

    card.append(title, content, editButton, deleteButton);
    notesList.appendChild(card);
  });
}

// Save or update a note
document.getElementById("saveNote").addEventListener("click", () => {
  const titleInput = document.getElementById("noteTitle");
  const contentInput = document.getElementById("noteContent");

  const title = titleInput.value.trim() || "Untitled Note";
  const content = contentInput.value.trim();

  if (!content) {
    alert("Please write something in your note first.");
    return;
  }

  const notes = getNotes();

  if (editingNoteId !== null) {
    const note = notes.find(n => n.id === editingNoteId);

    if (note) {
      note.title = title;
      note.content = content;
    }

    editingNoteId = null;
  } else {
    notes.unshift({
      id: Date.now(),
      title: title,
      content: content
    });
  }

  saveNotes(notes);

  titleInput.value = "";
  contentInput.value = "";

  document.getElementById("saveNote").textContent = "+ SAVE NOTE";

  renderNotes();
});

// Edit or delete notes
document.getElementById("notesList").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const noteId = Number(button.dataset.id);
  const action = button.dataset.action;
  const notes = getNotes();

  if (action === "edit") {
    const note = notes.find(n => n.id === noteId);

    if (!note) return;

    editingNoteId = noteId;

    document.getElementById("noteTitle").value = note.title;
    document.getElementById("noteContent").value = note.content;
    document.getElementById("saveNote").textContent = "UPDATE NOTE";
  }

  if (action === "delete") {
    const confirmed = confirm("Delete this note, sir?");

    if (!confirmed) return;

    saveNotes(notes.filter(n => n.id !== noteId));

    if (editingNoteId === noteId) {
      editingNoteId = null;
      document.getElementById("noteTitle").value = "";
      document.getElementById("noteContent").value = "";
      document.getElementById("saveNote").textContent = "+ SAVE NOTE";
    }

    renderNotes();
  }
});

// Load saved notes when ATLAS opens
renderNotes();

console.log("ATLAS NOTES CENTER ONLINE");


// ========================================
// ATLAS 1.0 - TASK MANAGEMENT ENGINE
// ========================================

const ATLAS_TASKS_KEY = "atlas_saved_tasks";

function getTasks() {
  try {
    return JSON.parse(
      localStorage.getItem(ATLAS_TASKS_KEY) || "[]"
    );
  } catch (error) {
    console.error("ATLAS TASK ERROR:", error);
    return [];
  }
}


function saveTasks(tasks) {
  localStorage.setItem(
    ATLAS_TASKS_KEY,
    JSON.stringify(tasks)
  );

  updateDashboard();
}


function renderTasks() {
  const tasks = getTasks();

  const list = document.getElementById("tasksList");
  const total = document.getElementById("totalTasks");
  const completed = document.getElementById("completedTasks");
  const pending = document.getElementById("pendingTasks");

  if (!list || !total || !completed || !pending) return;

  const completedCount = tasks.filter(task => task.completed).length;

  total.textContent = tasks.length;
  completed.textContent = completedCount;
  pending.textContent = tasks.length - completedCount;

  list.replaceChildren();

  if (tasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-tasks";
    empty.textContent = "No missions currently assigned.";
    list.appendChild(empty);
    return;
  }

  tasks.forEach(task => {
    const card = document.createElement("div");
    card.className = "task-card" +
      (task.completed ? " completed" : "");

    const title = document.createElement("h4");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.textContent = task.description;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const toggle = document.createElement("button");
    toggle.textContent = task.completed
      ? "REOPEN"
      : "COMPLETE";
    toggle.dataset.action = "toggle";
    toggle.dataset.id = task.id;

    const remove = document.createElement("button");
    remove.textContent = "DELETE";
    remove.className = "task-delete";
    remove.dataset.action = "delete";
    remove.dataset.id = task.id;

    actions.append(toggle, remove);
    card.append(title, description, actions);
    list.appendChild(card);
  });
}

// Add a new task
document.getElementById("addTask").addEventListener("click", () => {
  const titleInput = document.getElementById("taskTitle");
  const descriptionInput = document.getElementById("taskDescription");

  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();

  if (!title) {
    alert("Please enter a mission title, sir.");
    return;
  }

  const tasks = getTasks();

  tasks.unshift({
    id: Date.now(),
    title: title,
    description: description,
    completed: false
  });

  saveTasks(tasks);

  titleInput.value = "";
  descriptionInput.value = "";

  renderTasks();
});

// Complete, reopen, or delete tasks
document.getElementById("tasksList").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const taskId = Number(button.dataset.id);
  const action = button.dataset.action;
  const tasks = getTasks();

  if (action === "toggle") {
    const task = tasks.find(item => item.id === taskId);

    if (task) {
      task.completed = !task.completed;
      saveTasks(tasks);
    }
  }

  if (action === "delete") {
    if (!confirm("Delete this mission, sir?")) return;

    saveTasks(tasks.filter(item => item.id !== taskId));
  }

  renderTasks();
});

// Load tasks when ATLAS opens
renderTasks();

console.log("ATLAS MISSION CONTROL ONLINE");


// ========================================
// ATLAS 1.1 - LIVE COMMAND CENTER
// ========================================

function updateDashboard() {
  const memories = getMemories();
  const notes = getNotes();
  const tasks = getTasks();

  const completed = tasks.filter(
    task => task.completed
  ).length;

  const progress = tasks.length > 0
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const memoryDisplay =
    document.getElementById("dashboardMemories");

  const notesDisplay =
    document.getElementById("dashboardNotes");

  const tasksDisplay =
    document.getElementById("dashboardTasks");

  const completedDisplay =
    document.getElementById("dashboardCompleted");

  const progressDisplay =
    document.getElementById("dashboardProgress");

  const progressBar =
    document.getElementById("dashboardProgressBar");

  if (!memoryDisplay) return;

  memoryDisplay.textContent = memories.length;
  notesDisplay.textContent = notes.length;
  tasksDisplay.textContent = tasks.length;
  completedDisplay.textContent = completed;

  progressDisplay.textContent = progress + "%";
  progressBar.style.width = progress + "%";
}

// Initial dashboard update
updateDashboard();

console.log("ATLAS COMMAND CENTER ONLINE");
