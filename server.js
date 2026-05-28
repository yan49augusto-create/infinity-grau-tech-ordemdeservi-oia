const express = require('express')
const fs = require('fs')
const { GoogleGenAI } = require('@google/genai')

const app = express()
const PORT = 3000

app.use(express.json())
app.use(express.static('public'))

const ai = new GoogleGenAI({
    apiKey: 'AIzaSyCSj2eRahsau23yketgA9CXzxIUXz00Tnw'
})

const databasePath = './database/ordens.json'

function readDatabase() {

    const data = fs.readFileSync(databasePath)

    return JSON.parse(data)
}

function saveDatabase(data) {

    fs.writeFileSync(
        databasePath,
        JSON.stringify(data, null, 2)
    )
}

function gerarNumeroOS(id) {

    return `OS-${new Date().getFullYear()}-${id}`
}

async function gerarDiagnostico(defeito, equipamento) {

    try {

        const prompt = `
Você é uma IA especialista em manutenção de computadores gamer.

Equipamento:
${equipamento}

Defeito:
${defeito}

Responda exatamente nesse formato:

Possível causa:
Solução recomendada:
Nível de urgência:
Orçamento médio:
`

        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt
        })

        return response.text || 'IA sem resposta.'

    } catch (error) {

        console.log(error)

        return `
Diagnóstico Inteligente Infinity Grau Tech:

Possível causa:
Problema relacionado ao hardware ou alimentação elétrica.

Solução recomendada:
Executar testes de energia, memória RAM e componentes.

Nível de urgência:
MÉDIO

Orçamento médio:
R$150 a R$350

(Fallback automático da IA)
`
    }
}

app.get('/ordens', (req, res) => {

    const ordens = readDatabase()

    res.json(ordens)
})

app.post('/ordens', async (req, res) => {

    const ordens = readDatabase()

    const id = Date.now()

    const diagnosticoIA = await gerarDiagnostico(
        req.body.defeito,
        req.body.equipamento
    )

    const novaOS = {

        id,

        numeroOS: gerarNumeroOS(id),

        cliente: req.body.cliente,

        telefone: req.body.telefone,

        equipamento: req.body.equipamento,

        defeito: req.body.defeito,

        prioridade: req.body.prioridade,

        previsao: req.body.previsao,

        tecnico: req.body.tecnico,

        status: 'Em análise',

        ia: diagnosticoIA,

        historico: [
            {
                data: new Date().toLocaleString(),
                status: 'Em análise'
            }
        ]
    }

    ordens.push(novaOS)

    saveDatabase(ordens)

    res.json(novaOS)
})

app.put('/status/:id', (req, res) => {

    const ordens = readDatabase()

    const ordem = ordens.find(
        o => o.id == req.params.id
    )

    if (!ordem) {

        return res.status(404).json({
            erro: 'OS não encontrada'
        })
    }

    ordem.status = req.body.status

    ordem.historico.push({
        data: new Date().toLocaleString(),
        status: req.body.status
    })

    saveDatabase(ordens)

    res.json(ordem)
})

app.listen(PORT, () => {

    console.log(
        `Infinity Grau Tech rodando em http://localhost:${PORT}`
    )
})