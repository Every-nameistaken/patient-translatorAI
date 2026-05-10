document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('translate-form');
    const medicalTextInput = document.getElementById('medical-text');
    const submitBtn = document.getElementById('submit-btn');
    const loader = document.querySelector('.loader');
    const chatContainer = document.getElementById('chat-container');
    const welcomeScreen = document.getElementById('welcome-screen');
    const newChatBtn = document.getElementById('new-chat-btn');

    // Auto-resize textarea
    medicalTextInput.addEventListener('input', () => {
        medicalTextInput.style.height = 'auto';
        medicalTextInput.style.height = (medicalTextInput.scrollHeight) + 'px';
    });

    const addMessage = (content, role) => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = role === 'ai' ? '<i class="fas fa-robot"></i>' : '';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = content;
        
        if (role === 'ai') {
            messageDiv.appendChild(avatarDiv);
        }
        messageDiv.appendChild(contentDiv);
        
        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        
        return contentDiv;
    };

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const text = medicalTextInput.value.trim();
        if (!text) return;

        // Hide welcome screen on first message
        if (welcomeScreen) welcomeScreen.classList.add('hidden');

        // Add User Message
        addMessage(text, 'user');
        
        // Clear input and reset height
        medicalTextInput.value = '';
        medicalTextInput.style.height = 'auto';

        // UI Loading State
        submitBtn.disabled = true;
        loader.classList.remove('hidden');
        document.querySelector('.fa-paper-plane').classList.add('hidden');

        // Add AI Placeholder
        const aiMessageContent = addMessage('...', 'ai');

        try {
            const response = await fetch('/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to translate.');
            }

            // Update AI Message with result
            aiMessageContent.textContent = data.translated_text;

        } catch (error) {
            aiMessageContent.textContent = `Error: ${error.message}`;
            aiMessageContent.style.color = '#ef4444';
        } finally {
            // Restore UI State
            submitBtn.disabled = false;
            loader.classList.add('hidden');
            document.querySelector('.fa-paper-plane').classList.remove('hidden');
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    });

    newChatBtn.addEventListener('click', () => {
        chatContainer.innerHTML = '';
        chatContainer.appendChild(welcomeScreen);
        welcomeScreen.classList.remove('hidden');
    });

    // Submit on Enter (but allow Shift+Enter for new lines)
    medicalTextInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            form.dispatchEvent(new Event('submit'));
        }
    });
});
