// ============================================================
// TEMA: Intervalos (generalista — não usa instrumento)
// ============================================================
import { sortear, embaralhar, registrarTema } from './core.js';

// Intervalos com nome, semitons e "grau" (para evitar ambiguidade)
// O cálculo usa a escala cromática e o grau para desambiguar.
const INTERVALOS = [
    { semitons: 1,  grau: 2, nome: 'Segunda menor' },
    { semitons: 2,  grau: 2, nome: 'Segunda maior' },
    { semitons: 3,  grau: 3, nome: 'Terça menor' },
    { semitons: 4,  grau: 3, nome: 'Terça maior' },
    { semitons: 5,  grau: 4, nome: 'Quarta justa' },
    { semitons: 6,  grau: 4, nome: 'Quarta aumentada (trítono)' },
    { semitons: 7,  grau: 5, nome: 'Quinta justa' },
    { semitons: 8,  grau: 6, nome: 'Sexta menor' },
    { semitons: 9,  grau: 6, nome: 'Sexta maior' },
    { semitons: 10, grau: 7, nome: 'Sétima menor' },
    { semitons: 11, grau: 7, nome: 'Sétima maior' },
    { semitons: 12, grau: 8, nome: 'Oitava justa' }
];

// Notas naturais (tônicas possíveis para não gerar acidentes na tônica)
const NOTAS_NATURAIS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

// Escala cromática de referência (12 alturas)
const CIFRAS12 = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

// Mapa: para cada nota natural, qual é o índice na escala cromática
const INDICE_CROMATICO = {
    'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11
};

export function gerarIntervalo() {
    // Sorteia a tônica entre as notas naturais
    const tonica = sortear(NOTAS_NATURAIS);

    // Sorteia um intervalo (exceto oitava, que gera "C e C" e confunde)
    // Se quiser incluir oitava, remova o filtro abaixo
    const intervaloSorteado = sortear(INTERVALOS.filter(i => i.semitons < 12));

    // Calcula a nota alvo na escala cromática
    const idxTonica = INDICE_CROMATICO[tonica];
    const idxAlvo = (idxTonica + intervaloSorteado.semitons) % 12;
    const alvo = CIFRAS12[idxAlvo];

    // Monta as opções: a correta + 3 distratores
    const opcoes = [intervaloSorteado.nome];
    const pool = INTERVALOS
        .filter(i => i.nome !== intervaloSorteado.nome)
        .map(i => i.nome);

    while (opcoes.length < 4) {
        const candidato = sortear(pool);
        if (!opcoes.includes(candidato)) opcoes.push(candidato);
    }

    return {
        tipo: 'intervalo',
        pergunta: `Qual é o intervalo entre ${tonica} e ${alvo}?`,
        opcoes: embaralhar(opcoes),
        correta: intervaloSorteado.nome
    };
}

registrarTema({
    id: 'intervalos',
    nome: 'Intervalos',
    usaInstrumento: false,
    faseNaturais: false,
    gerar: gerarIntervalo
});