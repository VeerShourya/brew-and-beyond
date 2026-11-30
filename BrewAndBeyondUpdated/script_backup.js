// ==========================================
// BREWBOT
// ==========================================

const brewbotButton = document.getElementById("brewbotButton");
const chatbot = document.getElementById("chatbot");
const closeChat = document.getElementById("closeChat");

const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatMessages = document.getElementById("chatMessages");


// OPEN BREWBOT
brewbotButton.onclick = function () {

    chatbot.style.display = "flex";
    chatbot.style.visibility = "visible";
    chatbot.style.opacity = "1";

};


// CLOSE BREWBOT
closeChat.onclick = function () {

    chatbot.style.display = "none";

};


// ==========================================
// SEND MESSAGE TO PYTHON
// ==========================================

async function sendMessage() {

    const message = userInput.value.trim();

    if (message === "") {
        return;
    }


    // Show user's message
    const userMessage = document.createElement("div");

    userMessage.className = "user-message";

    userMessage.textContent = message;

    chatMessages.appendChild(userMessage);


    // Clear input
    userInput.value = "";

    chatMessages.scrollTop = chatMessages.scrollHeight;


    try {

        // SEND MESSAGE TO OUR PYTHON SERVER

        const response = await fetch(
            "http://127.0.0.1:5000/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })
            }
        );


        // Receive Python's response
        const data = await response.json();


        // Create BrewBot message
        const botMessage = document.createElement("div");

        botMessage.className = "bot-message";

        botMessage.textContent = data.reply;

        chatMessages.appendChild(botMessage);


        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    }

    catch (error) {

        console.error(error);

        const errorMessage =
            document.createElement("div");

        errorMessage.className = "bot-message";

        errorMessage.textContent =
            "Oops! BrewBot can't reach the server right now. ☕";

        chatMessages.appendChild(errorMessage);

    }

}


// SEND BUTTON

sendButton.onclick = sendMessage;


// ENTER KEY

userInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {
            sendMessage();
        }

    }
);