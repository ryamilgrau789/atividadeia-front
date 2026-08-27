async function sendMessage() {
    const input = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const text = input.value.trim();

    if (!text) return;

    // Adiciona mensagem do usuário
    appendMessage(text, 'user');
    input.value = '';
    
    // Desabilita botão enquanto aguarda
    sendBtn.disabled = true;

    try {
        const response = await fetch('http://localhost:8081/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: text })
        });

        if (!response.ok) {
            throw new Error('Falha na comunicação com o servidor.');
        }

        const data = await response.json();

        if (data.response.startsWith('Erro:')) {
            appendMessage(data.response, 'error-msg');
        } else {
            appendMessage(data.response, 'bot');
        }

    } catch (error) {
        appendMessage('Erro de Conexão: Não foi possível alcançar o servidor backend. Verifique se a aplicação Spring Boot está rodando.', 'error-msg');
    } finally {
        sendBtn.disabled = false;
    }
}

function appendMessage(text, type) {
    const chatBox = document.getElementById('chat-box');
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', type);

    const textSpan = document.createElement('span');
    textSpan.textContent = text;
    msgDiv.appendChild(textSpan);

    // Botão de Copiar apenas nas respostas da IA
    if (type === 'bot') {
        const copyBtn = document.createElement('button');
        copyBtn.classList.add('btn-copy');
        copyBtn.textContent = 'Copiar';
        copyBtn.onclick = () => copyToClipboard(text, copyBtn);
        msgDiv.appendChild(copyBtn);
    }

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function copyToClipboard(text, buttonElement) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = buttonElement.textContent;
        buttonElement.textContent = 'Copiado!';
        setTimeout(() => {
            buttonElement.textContent = originalText;
        }, 2000);
    }).catch(() => {
        alert('Não foi possível copiar a mensagem.');
    });
}

function clearChat() {
    const chatBox = document.getElementById('chat-box');
    chatBox.innerHTML = '';
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}