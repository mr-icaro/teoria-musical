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

// ============================================================
// GERAÇÃO DE OPÇÕES DE CIFRA — CORRIGIDA
// ============================================================
// Problemas resolvidos:
//  1. Quando não é fase de naturais, garante mix de sustenidos e bemóis
//  2. Exclui a enarmonia da correta (evita ambiguidade: D# vs Eb)
// ============================================================
export function gerarOpcoesCifras(correta, apenasNaturais = false) {
    // Encontra a entrada da correta na tabela
    const entradaCorreta = cromatica.find(n => n.cifra === correta);
    const enarmoniaDaCorreta = entradaCorreta ? entradaCorreta.enarmonia : null;

    // Conjunto de candidatos possíveis (exclui a correta e sua enarmonia)
    let candidatos;
    if (apenasNaturais) {
        candidatos = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
            .filter(c => c !== correta && c !== enarmoniaDaCorreta);
    } else {
        candidatos = [
            'C','D','E','F','G','A','B',                    // naturais
            'C#','D#','F#','G#','A#',                       // sustenidos
            'Db','Eb','Gb','Ab','Bb'                        // bemóis
        ].filter(c => c !== correta && c !== enarmoniaDaCorreta);
    }

    // Separa por tipo para garantir mix
    const sustenidos = candidatos.filter(c => c.includes('#'));
    const bemois = candidatos.filter(c => c.includes('b'));
    const naturais = candidatos.filter(c => !c.includes('#') && !c.includes('b'));

    const opcoes = [correta];

    // Se estamos na fase de acidentes, garante pelo menos 1 sustenido e 1 bemol
    if (!apenasNaturais) {
        // 1 sustenido (se houver)
        if (sustenidos.length > 0) {
            const s = sortear(sustenidos);
            opcoes.push(s);
        }
        // 1 bemol (se houver)
        if (bemois.length > 0) {
            const b = sortear(bemois);
            if (!opcoes.includes(b)) opcoes.push(b);
        }
    }

    // Completa até 4 opções com candidatos restantes
    const restantes = candidatos.filter(c => !opcoes.includes(c));
    while (opcoes.length < 4 && restantes.length > 0) {
        const idx = Math.floor(Math.random() * restantes.length);
        opcoes.push(restantes.splice(idx, 1)[0]);
    }

    return embaralhar(opcoes);
}