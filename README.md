# 🔍 NLP Job Extractor API  
API em Node.js integrada com OpenAI para extrair automaticamente informações estruturadas de vagas do LinkedIn.

A API recebe um texto bruto contendo a descrição de uma vaga e retorna um JSON contendo:
- **Título da vaga**
- **Resumo**
- **Ferramentas e Hard Skills**
- **Requisitos**
- **Senioridade**
- **Salário**
- **E-mails e contatos**
- **Link da vaga**
- **Confidence Score**


Ideal para pipelines de recrutamento, análises automatizadas, ETL de vagas e bots de scraping.

---
## **📃Exemplo de request:**
```
{
    "job_description": "texto"
}
```

## 🚀 Tecnologias Utilizadas

- **Node.js**
- **Express**
- **OpenAI API (GPT-5-nano, mini ou outro modelo)**
- **Dotenv**
- **Body Parser / JSON Middleware**

---

## 📦 Instalação

Clone o repositório:

```bash
git clone https://github.com/vinicius0919/nlp-api.git
cd nlp-api
