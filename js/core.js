// ============================================================
// CORE: helpers compartilhados e registro de temas
// ============================================================

export const cromatica = [
    { cifra: 'C',  nome: 'Dó',             enarmonia: null,   tipo: 'natural' },
    { cifra: 'D',  nome: 'Ré',             enarmonia: null,   tipo: 'natural' },
    { cifra: 'E',  nome: 'Mi',             enarmonia: null,   tipo: 'natural' },
    { cifra: 'F',  nome: 'Fá',             enarmonia: null,   tipo: 'natural' },
    { cifra: 'G',  nome: 'Sol',            enarmonia: null,   tipo: 'natural' },
    { cifra: 'A',  nome: 'Lá',             enarmonia: null,   tipo: 'natural' },
    { cifra: 'B',  nome: 'Si',             enarmonia: null,   tipo: 'natural' },
    { cifra: 'C#', nome: 'Dó sustenido',   enarmonia: 'Db',   tipo: 'acidente' },
    { cifra: 'Db', nome: 'Ré bemol',       enarmonia: 'C#',   tipo: 'acidente' },
    { cifra: 'D#', nome: 'Ré sustenido',   enarmonia: 'Eb',   tipo: 'acidente' },
    { cifra: 'Eb', nome: 'Mi bemol',       enarmonia: 'D#',   tipo: 'acidente' },
    { cifra: 'F#', nome: 'Fá sustenido',   enarmonia: 'Gb',   tipo: 'acidente' },
    { cifra: 'Gb', nome: 'Sol bemol',      enarmonia: 'F#',   tipo: 'acidente' },
    { cifra: 'G#', nome: 'Sol sustenido',  enarmonia: 'Ab',   tipo: 'acidente' },
    { cifra: 'Ab', nome: 'Lá bemol',       enarmonia: 'G#',   tipo: 'acidente' },
    { cifra: 'A#', nome: 'Lá sustenido',   enarmonia: 'Bb',   tipo: 'acidente' },
    { cifra: 'Bb', nome: 'Si bemol',       enarmonia: 'A#',   tipo: 'acidente' }
];

export const cifras12 = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

export function sortear(array) {
    return array[Math.floor(Math.random() * array.length)];
}

export function embaralhar(array) {
    return array.slice().sort(() => Math.random() - 0.5);
}

export function gerarOpcoesNomes(correta, apenasNaturais = false) {
    const todosNomes = apenasNaturais
        ? ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si']
        : [
            'Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si',
            'Dó sustenido', 'Ré sustenido', 'Fá sustenido',
            'Sol sustenido', 'Lá sustenido',
            'Ré bemol', 'Mi bemol', 'Sol bemol',
            'Lá bemol', 'Si bemol'
        ];
    const opcoes = [correta];
    while (opcoes.length < 4) {
        const candidato = sortear(todosNomes);
        if (!opcoes.includes(candidato)) opcoes.push(candidato);
    }
    return embaralhar(opcoes);
}

export function gerarOpcoesCifras(correta, apenasNaturais = false) {
    const entradaCorreta = cromatica.find(n => n.cifra === correta);
    const enarmoniaDaCorreta = entradaCorreta ? entradaCorreta.enarmonia : null;

    let candidatos;
    if (apenasNaturais) {
        candidatos = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
            .filter(c => c !== correta && c !== enarmoniaDaCorreta);
    } else {
        candidatos = [
            'C','D','E','F','G','A','B',
            'C#','D#','F#','G#','A#',
            'Db','Eb','Gb','Ab','Bb'
        ].filter(c => c !== correta && c !== enarmoniaDaCorreta);
    }

    const sustenidos = candidatos.filter(c => c.includes('#'));
    const bemois = candidatos.filter(c => c.includes('b'));
    const opcoes = [correta];

    if (!apenasNaturais) {
        if (sustenidos.length > 0) {
            const s = sortear(sustenidos);
            opcoes.push(s);
        }
        if (bemois.length > 0) {
            const b = sortear(bemois);
            if (!opcoes.includes(b)) opcoes.push(b);
        }
    }

    const restantes = candidatos.filter(c => !opcoes.includes(c));
    while (opcoes.length < 4 && restantes.length > 0) {
        const idx = Math.floor(Math.random() * restantes.length);
        opcoes.push(restantes.splice(idx, 1)[0]);
    }

    return embaralhar(opcoes);
}

// --- Registro de temas ---
const TEMAS = [];

export function registrarTema(tema) {
    TEMAS.push(tema);
}

// ============================================================
// SORTEIO DE PERGUNTA — CORRIGIDO
// ============================================================
// Regras:
//  - Se o estudo for "todos": aplica fase de naturais (5 primeiras)
//  - Se o estudo for específico (ex: "enarmonia"): IGNORA a fase de naturais,
//    pois o aluno já escolheu o tema e não deve ser bloqueado pelo filtro.
//  - Se após o filtro não houver temas elegíveis, lança erro descritivo.
// ============================================================
export function sortearPergunta(ctx) {
    const estudoEspecifico = ctx.estudo && ctx.estudo !== 'todos';
    const faseNaturais = estudoEspecifico ? false : (ctx.perguntaIndice < 5);

    const elegiveis = TEMAS.filter(t => {
        // Filtro por estudo escolhido
        if (estudoEspecifico && t.id !== ctx.estudo) return false;
        // Filtro de fase (só se não for estudo específico)
        if (t.faseNaturais && faseNaturais) return false;
        return true;
    });

    if (elegiveis.length === 0) {
        throw new Error(
            `Nenhum tema elegível para estudo="${ctx.estudo}". ` +
            `Temas registrados: ${TEMAS.map(t => t.id).join(', ')}. ` +
            `Verifique os imports no script.js.`
        );
    }

    const tema = sortear(elegiveis);
    return tema.gerar({ ...ctx, faseNaturais });
}

export function listarTemas() {
    return TEMAS.map(t => ({ id: t.id, nome: t.nome, usaInstrumento: t.usaInstrumento }));
}