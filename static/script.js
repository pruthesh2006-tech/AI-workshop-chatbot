let messages = [];

async function sendMessage() {

    let input = document.getElementById("user-input");
    let chatBox = document.getElementById("chat-box");
    let sendBtn = document.getElementById("send-btn");

    let message = input.value.trim();

    if (message === "") {
        return;
    }

    // Display user message
    let userDiv = document.createElement("div");
    userDiv.className = "user-message";
    userDiv.textContent = message;

    chatBox.appendChild(userDiv);

    // Save user message
    messages.push({
        role: "user",
        content: message
    });

    input.value = "";
    sendBtn.disabled = true;

    // Show loading message
    let loading = document.createElement("div");
    loading.className = "bot-message";
    loading.textContent = "Thinking...";

    chatBox.appendChild(loading);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        // Send message to Python backend
        let response = await fetch("/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                messages: messages
            })
        });

        let data = await response.json();

        loading.remove();

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        // Display bot response
        let botDiv = document.createElement("div");
        botDiv.className = "bot-message";
        botDiv.textContent = data.reply;

        chatBox.appendChild(botDiv);

        // Save bot response
        messages.push({
            role: "assistant",
            content: data.reply
        });

    }

    catch (error) {

        loading.textContent = "Error: " + error.message;

    }

    finally {

        sendBtn.disabled = false;
        input.focus();
        chatBox.scrollTop = chatBox.scrollHeight;

    }
}

// Send message using Enter key
document.getElementById("user-input").addEventListener(
    "keydown",
    function(event) {
        if (event.key === "Enter") {
            sendMessage();
        }
    }
);