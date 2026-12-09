const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menu-btn");
const newChatBtn = document.getElementById("new-chat-btn");
const historyList = document.getElementById("history-list");
const chatBox = document.getElementById("chat");
const form = document.getElementById("form");
const input = document.getElementById("input");
const plusBtn = document.getElementById("plus-btn");
const plusMenu = document.getElementById("plus-menu");
const uploadTxtBtn = document.getElementById("upload-txt-btn");
const clearChatBtn = document.getElementById("clear-chat-btn");
const fileInput = document.getElementById("file-input");

let chats = JSON.parse(localStorage.getItem("ghideon_chats")) || [];
let currentChatId = null;

function saveChats() {
  localStorage.setItem("ghideon_chats", JSON.stringify(chats));
}

function createNewChat() {
  const newChat = {
    id: Date.now(),
    title: "Nuova chat",
    messages: [
      {
        sender: "bot",
        text: "Ciao! Sono Ghideon. Scrivi qui sotto oppure usa il tasto + a destra per caricare un file di testo."
      }
    ]
  };
  chats.unshift(newChat);
  currentChatId = newChat.id;
  saveChats();
  renderHistory();
  renderMessages();
}

function renderHistory() {
  historyList.innerHTML = "";
  chats.forEach((chat) => {
    const li = document.createElement("li");
    li.className = `history-item ${chat.id === currentChatId ? "active" : ""}`;
    li.textContent = chat.title;
    li.addEventListener("click", () => {
      currentChatId = chat.id;
      renderHistory();
      renderMessages();
    });
    historyList.appendChild(li);
  });
}

function renderMessages() {
  chatBox.innerHTML = "";
  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;

  activeChat.messages.forEach((m) => {
    const div = document.createElement("div");
    div.className = `msg ${m.sender}`;
    div.textContent = m.text;
    chatBox.appendChild(div);
  });
  chatBox.scrollTop = chatBox.scrollHeight;
}

function generateReply(text) {
  const clean = text.toLowerCase().trim();

  if (clean.includes("ciao") || clean.includes("salve") || clean.includes("buongiorno")) {
    return "Ciao! Dimmi pure come posso aiutarti.";
  }
  if (clean.includes("chi sei") || clean.includes("come ti chiami")) {
    return "Sono Ghideon, il tuo assistente personale su sfondo nero.";
  }
  if (clean.includes("ora") || clean.includes("che ore sono")) {
    const now = new Date();
    return `Sono le ${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}.`;
  }
  if (clean.includes("data") || clean.includes("che giorno è")) {
    return `Oggi è ${new Date().toLocaleDateString("it-IT", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    })}.`;
  }
  if (clean.startsWith("cerca su youtube ")) {
    const query = text.slice("cerca su youtube ".length).trim();
    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, "_blank");
    return `Ho aperto la ricerca "${query}" su YouTube.`;
  }
  if (clean.startsWith("cerca ") || clean.startsWith("google ")) {
    const query = text.replace(/^(cerca|google)\s+/i, "").trim();
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank");
    return `Ho aperto la ricerca "${query}" su Google.`;
  }
  if (clean.startsWith("calcola ")) {
    const expr = clean.replace("calcola ", "").replace(/[^0-9+\-*/().\s]/g, "");
    try {
      const result = Function(`"use strict"; return (${expr})`)();
      if (result !== undefined && !Number.isNaN(result)) {
        return `Il risultato è: ${result}`;
      }
    } catch {
      return "Non sono riuscito a calcolare questa espressione.";
    }
  }

  return `Messaggio ricevuto: "${text}".\nPuoi chiedermi l'ora, la data, di calcolare un'operazione (es. "calcola 25 * 4") oppure "cerca ..." o "cerca su youtube ...".`;
}

// Invio messaggio
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;

  if (activeChat.title === "Nuova chat") {
    activeChat.title = text.slice(0, 28) + (text.length > 28 ? "..." : "");
  }

  activeChat.messages.push({ sender: "user", text });
  input.value = "";
  renderHistory();
  renderMessages();

  setTimeout(() => {
    const reply = generateReply(text);
    activeChat.messages.push({ sender: "bot", text: reply });
    saveChats();
    renderMessages();
  }, 200);
});

// Apri/Chiudi menu cronologia in alto a sinistra
menuBtn.addEventListener("click", () => {
  sidebar.classList.toggle("closed");
});

// Nuova chat
newChatBtn.addEventListener("click", createNewChat);

// Menu tasto + a destra
plusBtn.addEventListener("click", () => {
  plusMenu.classList.toggle("hidden");
});

document.addEventListener("click", (e) => {
  if (!plusBtn.contains(e.target) && !plusMenu.contains(e.target)) {
    plusMenu.classList.add("hidden");
  }
});

// Carica file di testo dal tasto +
uploadTxtBtn.addEventListener("click", () => {
  plusMenu.classList.add("hidden");
  fileInput.click();
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const activeChat = chats.find((c) => c.id === currentChatId);
    if (!activeChat) return;
    const content = event.target.result.slice(0, 1500);
    activeChat.messages.push({
      sender: "user",
      text: `📄 File allegato: ${file.name}`
    });
    activeChat.messages.push({
      sender: "bot",
      text: `Ho letto il contenuto di "${file.name}":\n\n${content}`
    });
    saveChats();
    renderMessages();
  };
  reader.readAsText(file);
  fileInput.value = "";
});

// Pulisci chat attuale
clearChatBtn.addEventListener("click", () => {
  plusMenu.classList.add("hidden");
  const activeChat = chats.find((c) => c.id === currentChatId);
  if (!activeChat) return;
  activeChat.messages = [{ sender: "bot", text: "Chat pulita. Scrivimi pure!" }];
  saveChats();
  renderMessages();
});

// Avvio iniziale
if (chats.length === 0) {
  createNewChat();
} else {
  currentChatId = chats[0].id;
  renderHistory();
  renderMessages();
}