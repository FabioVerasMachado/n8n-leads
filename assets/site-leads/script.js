// URL do webhook no n8n
const WEBHOOK_URL = 'http://localhost:5678/webhook/leads';

// Buscar leads
async function fetchLeads() {
    try {
        const response = await fetch('http://localhost:5678/webhook/dashboard');
        const html = await response.text();
        // Se o n8n retornar HTML, você pode extrair os dados ou criar uma API separada
        console.log('Dados recebidos');
    } catch (error) {
        console.error('Erro:', error);
    }
}

// Enviar lead
document.getElementById('leadForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        nome: document.getElementById('nome').value,
        email: document.getElementById('email').value,
        budget: parseFloat(document.getElementById('budget').value),
        mensagem: document.getElementById('mensagem').value
    };

    try {
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        const msg = document.getElementById('formMessage');
        msg.className = 'success';
        msg.textContent = '✅ Lead enviado com sucesso!';
        document.getElementById('leadForm').reset();
        fetchLeads();
    } catch (error) {
        const msg = document.getElementById('formMessage');
        msg.className = 'error';
        msg.textContent = '❌ Erro ao enviar lead.';
    }
});

// Carregar leads ao iniciar
fetchLeads();