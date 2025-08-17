document.addEventListener('DOMContentLoaded', () => {
    const settingsView = document.getElementById('settings');
    const chatroomView = document.getElementById('chatroom');
    const eraSelect = document.getElementById('era-select');
    const startChatBtn = document.getElementById('start-chat');
    const messagesContainer = document.getElementById('messages');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-button');

    let eras = {};
    let currentEra = null;
    let conversationHistory = [];

    // Load eras data
    fetch('data/eras.json')
        .then(response => response.json())
        .then(data => {
            eras = data;
            Object.keys(eras).forEach(eraKey => {
                const option = document.createElement('option');
                option.value = eraKey;
                option.textContent = eras[eraKey].name;
                eraSelect.appendChild(option);
            });
        });

    startChatBtn.addEventListener('click', () => {
        const selectedEraKey = eraSelect.value;
        if (!selectedEraKey) return;
        
        currentEra = eras[selectedEraKey];
        settingsView.classList.add('hidden');
        chatroomView.classList.remove('hidden');
        bootstrapChat();
    });

    sendBtn.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    function bootstrapChat() {
        // This is where you would make the first call to the AI
        // to get the initial chat participants and greeting.
        console.log('Bootstrapping chat for era:', currentEra.name);
        addMessage('System', `You have entered a chatroom in ${currentEra.name}.`);
    }

    function sendMessage() {
        const messageText = messageInput.value.trim();
        if (!messageText) return;

        addMessage('You', messageText);
        conversationHistory.push({ role: 'user', content: messageText });
        messageInput.value = '';

        // Call the backend worker
        callAI(conversationHistory);
    }

    function addMessage(sender, text) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message');
        messageElement.innerHTML = `<strong>${sender}:</strong> ${text}`;
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    async function callAI(messages) {
        // Replace with your Cloudflare Worker URL
        const workerUrl = '/api/chat'; 

        try {
            const response = await fetch(workerUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    // model: 'your-chosen-model',
                    messages: [
                        { role: 'system', content: `You are a person from ${currentEra.name}. Your speech should reflect the slang and topics of ${JSON.stringify(currentEra.data)}.` },
                        ...messages
                    ]
                })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.statusText}`);
            }

            const data = await response.json();
            const aiMessage = data.choices[0].message.content;
            
            addMessage('AI Person', aiMessage);
            conversationHistory.push({ role: 'assistant', content: aiMessage });

        } catch (error) {
            console.error('Error calling AI:', error);
            addMessage('System', 'Error connecting to the chat service. Please try again later.');
        }
    }
});
