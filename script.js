// ============================================================
// NÚCLEO: fluxo do quiz, estado, envio ao Sheets
// ============================================================
import { sortearPergunta } from './js/core.js';

// Importa os temas para auto-registro no core
import './js/tema-enarmonia.js';
import './js/tema-notas-braco.js';
import './js/tema-intervalos.js';

// ============================================================
// CONFIGURAÇÃO
// ============================================================
const GAS_URL = 'https://script.google.com/macros/s/AKfycbwRrGgYwQth2NNJeWoMjLqroEWq4LS6k1b8zTxcIl9nZNkiQRzFfpgmcSOn6W2BRDb-Hg/exec';
const TOTAL_PERGUNTAS = 10;
const PERGUNTAS_COM_LEGENDA = 2;

// ============================================================
// ESTADO
// ============================================================
let aluno = { nome: '', estudo: 'todos', instrumento: 'todos', respostas: [], inicio: null };
let perguntaAtual = null;
let acertos = 0;
let erros = 0;
let perguntasRespondidas = 0;
let timerProxima = null;

// ============================================================
// LEGENDA
// ============================================================
function atualizarLegenda() {
    const legenda = document.getElementById('legenda-referencia');
    if (!legenda) return;
    legenda.style.display = perguntasRespondidas < PERGUNTAS_COM_LEGENDA ? 'block' : 'none';
}

// ============================================================
// MOSTRAR/OCULTAR DROPDOWN DE INSTRUMENTO
// ============================================================
function atualizarCampoInstrumento() {
    const estudo = document.getElementById('estudo').value;
    const campo = document.getElementById('campo-instrumento');
    campo.style.display = estudo === 'notas_braco' ? 'block' : 'none';
}

// ============================================================
// QUIZ
// ============================================================
function carregarPergunta() {
    if (timerProxima) { clearTimeout(timerProxima); timerProxima = null; }
    if (perguntasRespondidas >= TOTAL_PERGUNTAS) return finalizarSessao();

    atualizarLegenda();

    // ctx.instrumento só é repassado se o estudo for de braço
    const ctx = {
        perguntaIndice: perguntasRespondidas,
        estudo: aluno.estudo
    };
    if (aluno.estudo === 'notas_braco') {
        ctx.instrumento = aluno.instrumento; // 'todos' = sorteio dentro do tema
    }

    perguntaAtual = sortearPergunta(ctx);

    document.getElementById('pergunta-texto').textContent = perguntaAtual.pergunta;
    const container = document.getElementById('opcoes-container');
    container.innerHTML = '';
    const feedback = document.getElementById('feedback');
    feedback.textContent = '';
    feedback.className = 'feedback';
    document.getElementById('btn-proxima').style.display = 'none';

    const pct = (perguntasRespondidas / TOTAL_PERGUNTAS) * 100;
    document.getElementById('progresso-barra').style.width = pct + '%';

    perguntaAtual.opcoes.forEach(opcao => {
        const btn = document.createElement('button');
        btn.className = 'opcao-btn';
        btn.textContent = opcao;
        btn.onclick = () => responder(opcao, btn);
        container.appendChild(btn);
    });
}

function responder(opcao, btn) {
    const botoes = document.querySelectorAll('.opcao-btn');
    botoes.forEach(b => { b.disabled = true; });

    const acertou = opcao === perguntaAtual.correta;
    const feedback = document.getElementById('feedback');

    if (acertou) {
        btn.classList.add('correta');
        feedback.textContent = '✅ Correto!';
        feedback.className = 'feedback sucesso';
        acertos++;
        registrarResposta(opcao, true);
        timerProxima = setTimeout(() => { timerProxima = null; carregarPergunta(); }, 2000);
    } else {
        btn.classList.add('errada');
        botoes.forEach(b => {
            if (b.textContent === perguntaAtual.correta) b.classList.add('correta');
        });
        feedback.textContent = `❌ Errado. A resposta correta é: ${perguntaAtual.correta}`;
        feedback.className = 'feedback erro';
        erros++;
        registrarResposta(opcao, false);
        document.getElementById('btn-proxima').style.display = 'block';
    }

    document.getElementById('placar').textContent = `Acertos: ${acertos} | Erros: ${erros}`;
}

function registrarResposta(opcao, acertou) {
    aluno.respostas.push({
        tipo: perguntaAtual.tipo,
        pergunta: perguntaAtual.pergunta,
        correta: perguntaAtual.correta,
        dada: opcao,
        acertou,
        timestamp: new Date().toISOString()
    });
    perguntasRespondidas++;
}

function finalizarSessao() {
    enviarParaGoogleSheets(aluno);
    const pct = Math.round((acertos / TOTAL_PERGUNTAS) * 100);
    document.getElementById('resumo-resultado').innerHTML =
        `Você acertou <strong>${acertos}</strong> de <strong>${TOTAL_PERGUNTAS}</strong> perguntas ` +
        `(<strong>${pct}%</strong>).`;
    document.getElementById('tela-quiz').classList.remove('ativa');
    document.getElementById('tela-resultado').classList.add('ativa');
}

// ============================================================
// GOOGLE SHEETS
// ============================================================
async function enviarParaGoogleSheets(dados) {
    if (!GAS_URL || GAS_URL === 'COLE_AQUI_SUA_URL_DO_APPS_SCRIPT') {
        console.warn('URL do Google Apps Script não configurada.');
        return;
    }
    try {
        for (const resp of dados.respostas) {
            await fetch(GAS_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    aluno: dados.nome,
                    estudo: dados.estudo,
                    instrumento: dados.instrumento,
                    ...resp
                })
            });
        }
    } catch (e) {
        console.error('Erro ao enviar para o Sheets:', e);
    }
}

// ============================================================
// EVENTOS
// ============================================================
const btnComecar = document.getElementById('btn-comecar');
const selectEstudo = document.getElementById('estudo');

// Mostra/oculta o dropdown de instrumento conforme o estudo
selectEstudo.addEventListener('change', atualizarCampoInstrumento);
atualizarCampoInstrumento(); // estado inicial

btnComecar.addEventListener('click', () => {
    const nome = document.getElementById('nome-aluno').value.trim();
    const estudo = document.getElementById('estudo').value;
    const instrumento = estudo === 'notas_braco'
        ? document.getElementById('instrumento').value
        : 'todos';

    if (!nome) { alert('Por favor, digite seu nome.'); return; }

    aluno = { nome, estudo, instrumento, respostas: [], inicio: new Date().toISOString() };
    acertos = 0; erros = 0; perguntasRespondidas = 0;

    document.getElementById('info-aluno').textContent = `Aluno: ${nome}`;
    document.getElementById('placar').textContent = `Acertos: 0 | Erros: 0`;

    document.getElementById('tela-inicio').classList.remove('ativa');
    document.getElementById('tela-quiz').classList.add('ativa');
    atualizarLegenda();
    carregarPergunta();
});

btnComecar.dataset.bind = 'true';

document.getElementById('btn-proxima').addEventListener('click', carregarPergunta);

document.getElementById('btn-reiniciar').addEventListener('click', () => {
    document.getElementById('tela-resultado').classList.remove('ativa');
    document.getElementById('tela-inicio').classList.add('ativa');
    perguntasRespondidas = 0;
    atualizarCampoInstrumento();
    atualizarLegenda();
});