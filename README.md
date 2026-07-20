markdown

# 🚀 Automação de Leads com n8n + Groq + PostgreSQL

![n8n](https://img.shields.io/badge/n8n-2.30.4-blue)
![Groq](https://img.shields.io/badge/Groq-LLM-orange)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-green)
![Kubernetes](https://img.shields.io/badge/Kubernetes-Minikube-blue)

Sistema completo de automação de leads com **n8n**, **Groq (IA)** e **PostgreSQL**, rodando localmente no **Kubernetes (Minikube)**.

---

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Fluxos](#fluxos)
  - [Fluxo 1: Processamento de Leads](#fluxo-1-processamento-de-leads)
  - [Fluxo 2: Dashboard](#fluxo-2-dashboard)
- [Comandos Úteis](#comandos-úteis)
- [Tecnologias](#tecnologias)
- [Próximos Passos](#próximos-passos)
- [Autor](#autor)

---

## 🎯 Sobre o Projeto

Este projeto automatiza o processo de captura e análise de leads usando:

- **n8n** para automação de workflows
- **Groq** para geração de respostas personalizadas com IA
- **PostgreSQL** para persistência dos dados
- **Kubernetes (Minikube)** para orquestração
- **Dashboard** para visualização em tempo real

### Funcionalidades:

✅ Captura automática de leads via formulário  
✅ Análise inteligente com IA (Groq)  
✅ Classificação por orçamento (≥ R$ 1.000 / < R$ 1.000)  
✅ Geração de respostas personalizadas  
✅ Dashboard com estatísticas e filtros  
✅ Impressão de relatórios  
✅ Tudo rodando localmente

---

## 🏗️ Arquitetura

[Formulário] → [PostgreSQL] → [IA (Groq)] → [Dashboard]
↓ ↓ ↓ ↓
Captura de Persistência Respostas Visualização
leads dos personalizadas
dados
text


### Fluxos:

1. **Processamento de Leads**: Formulário → INSERT → IA → UPDATE
2. **Dashboard**: Webhook → SELECT → HTML → Visualização

---

## 📦 Pré-requisitos

- **Docker** (26.0+)
- **Minikube** (v1.35.0+)
- **kubectl** (1.28+)
- **Helm** (3.0+)
- **n8n** (2.30.4+)
- **PostgreSQL** (15+)

---

## 🚀 Instalação

### 1. Iniciar o Minikube

```bash
# Iniciar o cluster com recursos adequados
minikube start --cpus=4 --memory=8192

# Verificar
kubectl get nodes

2. Instalar o n8n com Helm
bash

# Adicionar o repositório
helm repo add helmforge https://repo.helmforge.dev
helm repo update

# Instalar o n8n
helm install meu-n8n helmforge/n8n -f values.yaml

3. Configurar o PostgreSQL
bash

# Acessar o PostgreSQL
kubectl exec -it meu-n8n-postgresql-0 -- env PGPASSWORD=senha-segura-postgres-123 psql -U n8n_user -d n8n

# Criar a tabela de leads
CREATE TABLE leads (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100),
    email VARCHAR(100),
    budget DECIMAL(10,2),
    mensagem TEXT,
    mensagem_personalizada TEXT,
    status VARCHAR(50) DEFAULT 'novo',
    data_processamento TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

4. Acessar o n8n
bash

# Port-forward para acessar a interface
kubectl port-forward svc/meu-n8n-n8n 5678:5678

Abra o navegador: http://localhost:5678
🔄 Fluxos
Fluxo 1: Processamento de Leads

https://assets/fluxo1-leads.png
Nós:
Nó	Função
On form submission	Trigger do formulário
Insert rows in a table	Salva o lead no PostgreSQL
Insert row	Insere na Data Table (opcional)
Groq Chat Model	Modelo de IA (Llama 3.3 70B)
AI Agent	Gera resposta personalizada
Code in JavaScript1	Extrai a resposta da IA
Update rows in a table	Salva a resposta no banco
Code in JavaScript	Simula envio de e-mail
Configuração da IA:

System Prompt:
text

Você é um assistente de vendas. Sua função é analisar a mensagem do lead e gerar uma resposta personalizada.

Regras:
- Se o budget for maior ou igual a R$ 1000, gere uma mensagem convidando para a Masterclass.
- Se o budget for menor que R$ 1000, agradeça educadamente e informe que o orçamento não se enquadra.

IMPORTANTE: Responda APENAS com a mensagem personalizada, sem JSON, sem markdown, sem formatação de código, sem texto adicional.

User Prompt:
text

Lead: Nome: {{ $json.nome }}, Budget: R$ {{ $json.budget }}, Mensagem: {{ $json.mensagem }}

Exemplo de Resposta da IA:

Budget ≥ R$ 1000:
text

Olá Fabio Veras! Agradecemos seu interesse na Masterclass. 
Recebemos sua mensagem: "Eu gostaria muito de participar da MasterClass". 
Com seu orçamento de R$ 1000,00, você se encaixa perfeitamente no nosso perfil. 
Convido você a se inscrever para a nossa Masterclass exclusiva.

Budget < R$ 1000:
text

Prezada Fabiana Veras, agradecemos seu interesse em nossa oportunidade. 
No entanto, o orçamento informado de R$ 100,00 não se enquadra nos requisitos 
necessários para o nosso programa. Estamos procurando por investimentos maiores.

Fluxo 2: Dashboard

https://assets/fluxo2-dashboard.png
Nós:
Nó	Função
Webhook (GET /dashboard)	Trigger da página
Execute a SQL query	Busca todos os leads
Code in JavaScript	Gera o HTML do dashboard
Respond to Webhook	Envia a página HTML
URL do Dashboard:
text

http://localhost:5678/webhook/dashboard

Dashboard Preview:

https://assets/dashboard-preview.png
Cards de Estatísticas:
Card	Descrição
Total Leads	Número total de leads
Processados	Leads com resposta da IA
Pendentes	Leads aguardando processamento
Budget ≥ R$ 1.000	Leads com orçamento alto
Budget < R$ 1.000	Leads com orçamento baixo
Total Budget	Soma de todos os orçamentos
📋 Comandos Úteis
PostgreSQL
bash

# Entrar no banco
kubectl exec -it meu-n8n-postgresql-0 -- env PGPASSWORD=senha-segura-postgres-123 psql -U n8n_user -d n8n

# Ver todos os leads
SELECT id, nome, budget, status, mensagem_personalizada FROM leads ORDER BY id DESC;

# Ver estatísticas
SELECT COUNT(*) AS total, 
       SUM(CASE WHEN status = 'processado' THEN 1 ELSE 0 END) AS processados,
       SUM(CASE WHEN budget >= 1000 THEN 1 ELSE 0 END) AS altos
FROM leads;

n8n
bash

# Ver os pods
kubectl get pods

# Ver os logs do n8n
kubectl logs -l app.kubernetes.io/name=n8n -c n8n

# Port-forward para acessar
kubectl port-forward svc/meu-n8n-n8n 5678:5678

Ollama (opcional)
bash

# Instalar
curl -fsSL https://ollama.com/install.sh | sh

# Configurar para escutar em 0.0.0.0
echo -e "[Service]\nEnvironment=\"OLLAMA_HOST=0.0.0.0\"" | sudo tee /etc/systemd/system/ollama.service.d/override.conf
sudo systemctl daemon-reload
sudo systemctl restart ollama

# Baixar modelo
ollama pull tinyllama

🛠️ Tecnologias
Tecnologia	Versão	Finalidade
n8n	2.30.4	Automação de workflows
Groq	-	IA (LLM) para respostas
PostgreSQL	15	Banco de dados
Kubernetes	1.28	Orquestração
Minikube	v1.35.0	Cluster local
Docker	26.0	Containerização
Helm	3.0	Gerenciador de pacotes
📁 Estrutura do Projeto
text

n8n-leads-project/
├── assets/
│   ├── fluxo1-leads.png        # Screenshot do workflow 1
│   ├── fluxo2-dashboard.png    # Screenshot do workflow 2
│   └── dashboard-preview.png   # Screenshot do dashboard
├── N8N-workflow-Leads.json     # Workflow de processamento
├── N8N-Dashboard-Leads.json    # Workflow do dashboard
├── values.yaml                 # Configuração do n8n
└── README.md                   # Este arquivo

🚧 Próximos Passos

    □

    Configurar envio de e-mails (Gmail OAuth2)
    □

    Adicionar gráficos no dashboard (Chart.js)
    □

    Conectar com Google Sheets
    □

    Criar API para consulta de leads
    □

    Adicionar autenticação no dashboard
    □

    Implementar notificações no Slack

👨‍💻 Autor

Fabio Veras Machado

    GitHub: @FabioVerasMachado

    GitLab: @FabioVerasMachado

📄 Licença

Este projeto é para fins educacionais.

Feito com ❤️, ☕ e muito n8n!
text


---

## 📋 **Resumo do que o README cobre:**

| Seção | O que mostra |
|-------|--------------|
| **Badges** | Tecnologias e versões |
| **Sobre** | Visão geral do projeto |
| **Arquitetura** | Diagrama dos fluxos |
| **Pré-requisitos** | O que precisa instalar |
| **Instalação** | Passo a passo completo |
| **Fluxos** | Explicação de cada workflow com imagens |
| **Comandos** | Comandos úteis do dia a dia |
| **Tecnologias** | Stack utilizada |
| **Estrutura** | Organização do projeto |
| **Próximos Passos** | Melhorias futuras |

---

