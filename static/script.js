// Creator intro: show once per browser session
document.documentElement.classList.add("loader-active");
document.addEventListener("DOMContentLoaded", () => {
  const loader = document.getElementById("creatorLoader");
  if (!loader) return;
  document.body.classList.add("loader-active");
  if (sessionStorage.getItem("brewBeyondIntroSeen")) { loader.remove(); document.body.classList.remove("loader-active"); return; }
  window.setTimeout(() => {
    loader.classList.add("hide");
    document.body.classList.remove("loader-active");
    sessionStorage.setItem("brewBeyondIntroSeen","1");
    window.setTimeout(() => loader.remove(), 850);
  }, 3650);
});

const brewbotButton = document.getElementById("brewbotButton");
const chatbot = document.getElementById("chatbot");
const closeChat = document.getElementById("closeChat");
const openBrewBot = document.getElementById("openBrewBot");

const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatMessages = document.getElementById("chatMessages");

const quickButtons = document.querySelectorAll(".quick-options button");

// Conversation memory
let conversationHistory = [];


// OPEN CHATBOT
brewbotButton.onclick = function () {
    chatbot.style.display = "flex";
    chatbot.style.visibility = "visible";
    chatbot.style.opacity = "1";

    userInput.focus();
};


if (openBrewBot) {
    openBrewBot.onclick = function () {
        chatbot.style.display = "flex";
        chatbot.style.visibility = "visible";
        chatbot.style.opacity = "1";
        userInput.focus();
    };
}

function askAboutDrink(drinkName) {
    chatbot.style.display = "flex";
    chatbot.style.visibility = "visible";
    chatbot.style.opacity = "1";
    sendMessage("Tell me about " + drinkName + " and whether you recommend it.");
}

// CLOSE CHATBOT
closeChat.onclick = function () {
    chatbot.style.display = "none";
};


// SEND MESSAGE
async function sendMessage(customMessage = null) {

    const message = customMessage || userInput.value.trim();

    if (message === "") {
        return;
    }


    // USER MESSAGE
    const userMessage = document.createElement("div");

    userMessage.className = "user-message";
    userMessage.textContent = message;

    chatMessages.appendChild(userMessage);

    userInput.value = "";

    chatMessages.scrollTop = chatMessages.scrollHeight;


    // TYPING INDICATOR
    const typingMessage = document.createElement("div");

    typingMessage.className = "bot-message typing-message";
    typingMessage.textContent = "BrewBot is typing... ☕";

    chatMessages.appendChild(typingMessage);

    chatMessages.scrollTop = chatMessages.scrollHeight;


    sendButton.disabled = true;


    try {

        // SEND TO PYTHON
        const response = await fetch(
            "/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message,
                    history: conversationHistory
                })
            }
        );


        const data = await response.json();


        // Remove typing message
        typingMessage.remove();


        if (!response.ok) {
            throw new Error(data.reply || "Server error");
        }


        // SAVE MEMORY
        conversationHistory.push({
            role: "user",
            content: message
        });

        conversationHistory.push({
            role: "assistant",
            content: data.reply
        });


        // Keep memory small
        if (conversationHistory.length > 20) {
            conversationHistory =
                conversationHistory.slice(-20);
        }


        // BOT MESSAGE
        const botMessage = document.createElement("div");

        botMessage.className = "bot-message";
        botMessage.textContent = data.reply;

        chatMessages.appendChild(botMessage);

        chatMessages.scrollTop = chatMessages.scrollHeight;

    }

    catch (error) {

        typingMessage.remove();

        console.error(error);

        const errorMessage = document.createElement("div");

        errorMessage.className = "bot-message";

        errorMessage.textContent =
            "Oops! I can't reach my coffee-powered brain right now ☕";

        chatMessages.appendChild(errorMessage);

    }

    finally {

        sendButton.disabled = false;
        userInput.focus();

    }
}


// SEND BUTTON
sendButton.onclick = function () {
    sendMessage();
};


// ENTER KEY
userInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        event.preventDefault();

        sendMessage();

    }

});


// ==========================================
// QUICK BUTTONS
// ==========================================

quickButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const choice = button.textContent.trim();


        if (choice.includes("Coffee")) {

            sendMessage(
                "Recommend me a coffee from Brew & Beyond."
            );

        }

        else if (choice.includes("Matcha")) {

            sendMessage(
                "Recommend me a matcha drink."
            );

        }

        else if (choice.includes("Surprise")) {

            sendMessage(
                "Surprise me with one drink from the menu!"
            );

        }

    });

});
// ===== BREW & BEYOND CUSTOM CURSOR =====
(() => {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'brew-cursor-dot';
  ring.className = 'brew-cursor-ring';
  document.body.append(dot, ring);
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, lastSpark = 0;
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
    const now = performance.now();
    if (now - lastSpark > 48) {
      lastSpark = now;
      const s = document.createElement('i'); s.className = 'brew-cursor-spark';
      s.style.left = (mx - 2) + 'px'; s.style.top = (my - 2) + 'px';
      s.style.setProperty('--sx', ((Math.random()-.5)*18) + 'px');
      s.style.setProperty('--sy', (8 + Math.random()*14) + 'px');
      document.body.appendChild(s); setTimeout(() => s.remove(), 600);
    }
  });
  const tick = () => { rx += (mx-rx)*.16; ry += (my-ry)*.16; ring.style.left=rx+'px'; ring.style.top=ry+'px'; requestAnimationFrame(tick); }; tick();
  document.addEventListener('mouseover', e => { if (e.target.closest('a,button,.menu-card')) ring.classList.add('is-hovering'); });
  document.addEventListener('mouseout', e => { if (e.target.closest('a,button,.menu-card')) ring.classList.remove('is-hovering'); });
})();
