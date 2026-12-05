// ============================================================
// INSTRUMENTOS: afinações por instrumento
// Usado APENAS pelos temas de braço (usaInstrumento: true).
// ============================================================

export const instrumentos = {
    cavaquinho: {
        nome: 'Cavaquinho',
        afinacao: ['D', 'B', 'G', 'D'],
        casas: 12
    },
    violao: {
        nome: 'Violão',
        afinacao: ['E', 'B', 'G', 'D', 'A', 'E'],
        casas: 12
    },
    contrabaixo: {
        nome: 'Contrabaixo',
        afinacao: ['G', 'D', 'A', 'E'],
        casas: 12
    }
};

// Lista para sorteio (ex: escolher um instrumento aleatório por pergunta)
export function sortearInstrumento() {
    const chaves = Object.keys(instrumentos);
    return chaves[Math.floor(Math.random() * chaves.length)];
}

export function getInstrumento(id) {
    return instrumentos[id] || instrumentos.cavaquinho;
}