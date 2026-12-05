// ============================================================
// TEMA: Intervalos (generalista — não usa instrumento)
// ============================================================
import { sortear, embaralhar, registrarTema } from './core.js';

const INTERVALOS = [
    { semitons: 1,  nome: 'Segunda menor' },
    { semitons: 2,  nome: 'Segunda maior' },
    { semitons: 3,  nome: 'Terça menor' },
    { semitons: 4,  nome: 'Terça maior' },
    { semitons: 5,  nome: 'Quarta justa' },
    { semitons: 6,  nome: 'Trítono' },
    { semitons: 7,  nome: 'Quinta justa' },
    { semitons: 8,  nome: 'Sexta menor' },
    { semitons: 9,  nome: 'Sexta maior' },
    { semitons: 10, nome: 'Sétima menor' },
    { semitons: 11, nome: 'Sétima maior' },
    { semitons: 12, nome: 'Oitava justa' }
];

const NOTAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const CIFRAS12 = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

export function gerarIntervalo() {
    const tonica = sortear(NOTAS);
    const idxCrom = CIFRAS12.indexOf(tonica);
    const intervalo = sortear(INTERVALOS);
    const alvo = CIFRAS12[(idxCrom + intervalo.semitons) % 12];

    const opcoes = [intervalo.nome];
    const pool = INTERVALOS.map(i => i.nome);
    while (opcoes.length < 4) {
        const c = sortear(pool);
        if (!opcoes.includes(c)) opcoes.push(c);
    }

    return {
        tipo: 'intervalo',
        pergunta: `Qual é o intervalo entre ${tonica} e ${alvo}?`,
        opcoes: embaralhar(opcoes),
        correta: intervalo.nome
    };
}

registrarTema({
    id: 'intervalos',
    nome: 'Intervalos',
    usaInstrumento: false,   // generalista
    faseNaturais: false,
    gerar: gerarIntervalo
});