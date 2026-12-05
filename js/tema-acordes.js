// ============================================================
// TEMA: Formação de Acordes
// Qualidades: XMaj7, Xm7, X7, Xm7(b5)
// Dois sentidos:
//   - acorde → notas
//   - notas → acorde
// ============================================================
import { cromatica, sortear, embaralhar, registrarTema } from './core.js';

// Escala cromática de referência (12 alturas)
const CIFRAS12 = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

// Nomes completos para exibição das notas nas respostas
const NOMES = {
    'C': 'Dó', 'C#': 'Dó sustenido', 'Db': 'Ré bemol',
    'D': 'Ré', 'D#': 'Ré sustenido', 'Eb': 'Mi bemol',
    'E': 'Mi', 'F': 'Fá', 'F#': 'Fá sustenido', 'Gb': 'Sol bemol',
    'G': 'Sol', 'G#': 'Sol sustenido', 'Ab': 'Lá bemol',
    'A': 'Lá', 'A#': 'Lá sustenido', 'Bb': 'Si bemol',
    'B': 'Si'
};

// Tônicas possíveis (naturais para não complicar o iniciante)
const TONICAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

// Definição das qualidades: intervalos em semitons a partir da tônica
// e o sufixo usado na cifra do acorde.
const QUALIDADES = [
    { id: 'maj7', sufixo: 'maj7', nome: 'Maior com sétima maior', intervalos: [0, 4, 7, 11] },
    { id: 'm7',   sufixo: 'm7',   nome: 'Menor com sétima menor', intervalos: [0, 3, 7, 10] },
    { id: '7',    sufixo: '7',    nome: 'Dominante (maior com sétima menor)', intervalos: [0, 4, 7, 10] },
    { id: 'm7b5', sufixo: 'm7(b5)', nome: 'Meio-diminuto', intervalos: [0, 3, 6, 10] }
];

// Converte um índice cromático em cifra (sempre com sustenido, para simplicidade)
function cifraDoIndice(idx) {
    return CIFRAS12[((idx % 12) + 12) % 12];
}

// Gera as notas de um acorde a partir da tônica e da qualidade
function notasDoAcorde(tonica, qualidade) {
    const idxTonica = CIFRAS12.indexOf(tonica);
    return qualidade.intervalos.map(semi => cifraDoIndice(idxTonica + semi));
}

// Formata uma lista de cifras como "D, F, A, C"
function formatarNotas(cifras) {
    return cifras.join(', ');
}

// Formata uma lista de notas com nomes completos (para exibir na pergunta)
function formatarNotasComNomes(cifras) {
    return cifras.map(c => `${c} (${NOMES[c] || c})`).join(', ');
}

// ============================================================
// SENTIDO 1: Acorde → notas
// ============================================================
function gerarAcordeParaNotas() {
    const tonica = sortear(TONICAS);
    const qualidade = sortear(QUALIDADES);
    const notas = notasDoAcorde(tonica, qualidade);
    const acorde = tonica + qualidade.sufixo;

    const correta = formatarNotas(notas);

    // Gera distratores: outras combinações de notas (acordes errados)
    const opcoes = [correta];
    let tentativas = 0;
    while (opcoes.length < 4 && tentativas < 50) {
        tentativas++;
        // Sorteia outra tônica e/ou outra qualidade
        const outraTonica = sortear(TONICAS);
        const outraQualidade = sortear(QUALIDADES);
        // Evita gerar exatamente o mesmo acorde
        if (outraTonica === tonica && outraQualidade.id === qualidade.id) continue;
        const outrasNotas = notasDoAcorde(outraTonica, outraQualidade);
        const candidata = formatarNotas(outrasNotas);
        if (!opcoes.includes(candidata)) opcoes.push(candidata);
    }

    return {
        tipo: 'acorde_para_notas',
        pergunta: `Quais notas formam o acorde ${acorde}?`,
        opcoes: embaralhar(opcoes),
        correta
    };
}

// ============================================================
// SENTIDO 2: Notas → acorde
// ============================================================
function gerarNotasParaAcorde() {
    const tonica = sortear(TONICAS);
    const qualidade = sortear(QUALIDADES);
    const notas = notasDoAcorde(tonica, qualidade);
    const acorde = tonica + qualidade.sufixo;

    // Embaralha a ordem das notas na pergunta (para não dar pistas)
    const notasEmbaralhadas = embaralhar(notas);
    const perguntaNotas = formatarNotasComNomes(notasEmbaralhadas);

    const correta = acorde;

    // Distratores: outros acordes (outra tônica e/ou outra qualidade)
    const opcoes = [correta];
    let tentativas = 0;
    while (opcoes.length < 4 && tentativas < 50) {
        tentativas++;
        const outraTonica = sortear(TONICAS);
        const outraQualidade = sortear(QUALIDADES);
        const candidato = outraTonica + outraQualidade.sufixo;
        if (!opcoes.includes(candidato)) opcoes.push(candidato);
    }

    return {
        tipo: 'notas_para_acorde',
        pergunta: `As notas ${perguntaNotas} formam qual acorde?`,
        opcoes: embaralhar(opcoes),
        correta
    };
}

// ============================================================
// GERADOR PRINCIPAL (sorteia entre os dois sentidos)
// ============================================================
export function gerarAcorde() {
    // 50% de chance para cada sentido
    const sentido = Math.random() < 0.5 ? 'acorde_para_notas' : 'notas_para_acorde';
    return sentido === 'acorde_para_notas' ? gerarAcordeParaNotas() : gerarNotasParaAcorde();
}

registrarTema({
    id: 'acordes',
    nome: 'Formação de acordes',
    usaInstrumento: false,
    faseNaturais: true,   // só entra após a 5ª pergunta quando estudo = "todos"
    gerar: gerarAcorde
});