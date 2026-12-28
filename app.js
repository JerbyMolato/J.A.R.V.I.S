
const input = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const micButton = document.getElementById("mic-button");
const clearButton = document.getElementById("clear-button");

const chatBox = document.getElementById("chat-box");
const systemMessage = document.getElementById("system-message");
const engineStatus = document.getElementById("engine-status");
const memoryStatus = document.getElementById("memory-status");
const voiceStatus = document.getElementById("voice-status");
const typingIndicator = document.getElementById("typing-indicator");
const clock = document.getElementById("clock");
const reactor = document.getElementById("reactor");

let busy = false;

// UPDATE CLOCK
function updateClock() {

    clock.textContent =
        new Date().toLocaleTimeString();

}

setInterval(updateClock, 1000);
updateClock();


// DISPLAY MESSAGE
function displayMessage(sender, content, save = true) {

    const message = document.createElement("div");

    message.className =
        sender === "user"
            ? "message user-message"
            : "message jarvis-message";

    const name = document.createElement("div");

    name.className = "message-name";

    name.textContent =
        sender === "user" ? "YOU" : "J.A.R.V.I.S.";

    const paragraph = document.createElement("p");

    paragraph.textContent = content;

    const time = document.createElement("small");

    time.textContent = new Date().toLocaleTimeString();

    message.append(name, paragraph, time);

    chatBox.appendChild(message);

    chatBox.scrollTop = chatBox.scrollHeight;

    if (save) {
        JarvisMemory.save(sender, content);
    }
}


// LOAD SAVED CONVERSATIONS
function loadMemory() {

    const history = JarvisMemory.get();

    history.forEach(item => {

        displayMessage(
            item.role,
            item.content,
            false
        );

    });

    memoryStatus.textContent = "ACTIVE";
}


// SEND MESSAGE
async function sendMessage() {

    const text = input.value.trim();

    if (!text || busy) return;

    busy = true;

    sendButton.disabled = true;
    micButton.disabled = true;

    input.value = "";

    displayMessage("user", text);

    systemMessage.textContent = "PROCESSING COMMAND...";
    typingIndicator.style.visibility = "visible";
    reactor.classList.add("listening");

    try {

        const answer = await JarvisAI.think(text);

        displayMessage("jarvis", answer);

        engineStatus.textContent = "GEMINI AI";

        systemMessage.textContent = "RESPONSE DELIVERED";

        JarvisVoice.speak(answer);

    } catch (error) {

        console.error(error);

        displayMessage(
            "jarvis",
            "I'm sorry, Sir. An unexpected error occurred."
        );

        systemMessage.textContent = "SYSTEM ERROR";

    } finally {

        busy = false;

        sendButton.disabled = false;
        micButton.disabled = false;

        typingIndicator.style.visibility = "hidden";

        reactor.classList.remove("listening");

        input.focus();
    }
}


// BUTTON EVENTS
sendButton.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        sendMessage();
    }

});


// CLEAR CONVERSATIONS
clearButton.addEventListener("click", () => {

    const confirmed = window.confirm(
        "Sir, are you sure you want to clear all conversations?"
    );

    if (!confirmed) return;

    JarvisMemory.clear();

    chatBox.innerHTML = "";

    displayMessage(
        "jarvis",
        "Conversation history cleared, Sir. Ready for your next command.",
        false
    );

});


// QUICK COMMAND BUTTONS
document.querySelectorAll(".quick-command").forEach(button => {

    button.addEventListener("click", () => {

        input.value = button.dataset.command;

        sendMessage();

    });

});


// VOICE INITIALIZATION
JarvisVoice.initialize(

    (transcript) => {

        input.value = transcript;

        sendMessage();

    },

    (status) => {

        systemMessage.textContent = status;

        voiceStatus.textContent =
            status.includes("LISTENING")
                ? "LISTENING"
                : "READY";

    }

);


// MICROPHONE BUTTON
micButton.addEventListener("click", () => {

    JarvisVoice.listen();

});


// INITIALIZE SYSTEM
loadMemory();

engineStatus.textContent = "LOCAL COMMANDS";

systemMessage.textContent = "AWAITING YOUR COMMAND";

console.log("J.A.R.V.I.S. INITIALIZED SUCCESSFULLY.");
