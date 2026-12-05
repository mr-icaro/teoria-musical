// ============================================================
// TEMA: Enarmonia (generalista — não usa instrumento)
// ============================================================
import { cromatica, sortear, embaralhar, registrarTema } from './core.js';

export function gerarEnarmonia() {
    const comEnarmonia = cromatica.filter(n => n.enarmonia !== null);
    const entrada = sortear(comEnarmonia);

    const opcoes = [entrada.enarmonia];
    const pool = ['C','C#','Db','D','D#','Eb','E','F','F#','Gb','G','G#','Ab','A','A#','Bb','B'];
    while (opcoes.length < 4) {
        const candidato = sortear(pool);
        if (!opcoes.includes(candidato)) opcoes.push(candidato);
    }

    return {
        tipo: 'enarmonia',
        pergunta: `Qual cifra representa a mesma altura sonora que "${entrada.cifra}" (${entrada.nome})?`,
        opcoes: embaralhar(opcoes),
        correta: entrada.enarmonia
    };
}

registrarTema({
    id: 'enarmonia',
    nome: 'Enarmonia',
    usaInstrumento: false,   // generalista
    faseNaturais: true,      // só após a 5ª pergunta
    gerar: gerarEnarmonia
});