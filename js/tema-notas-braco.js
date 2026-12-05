// ============================================================
// TEMA: Notas no braço (usa instrumento — sorteia um a cada pergunta)
// ============================================================
import { cromatica, cifras12, sortear, registrarTema, gerarOpcoesCifras } from './core.js';
import { getInstrumento, sortearInstrumento } from './instrumentos.js';

export function gerarMapaBraco(instrumentoId) {
    const inst = getInstrumento(instrumentoId);
    const mapa = [];
    inst.afinacao.forEach((notaCorda, idxCorda) => {
        const posBase = cifras12.indexOf(notaCorda);
        for (let casa = 0; casa <= inst.casas; casa++) {
            const cifraResultante = cifras12[(posBase + casa) % 12];
            const entrada = cromatica.find(n => n.cifra === cifraResultante);
            mapa.push({ corda: idxCorda + 1, casa, cifra: entrada.cifra, nome: entrada.nome });
        }
    });
    return mapa;
}

export function gerarNotaNoBraco(ctx) {
    // Este tema SEMPRE escolhe um instrumento (ignora ctx.instrumento se não vier)
    const instrumentoId = ctx.instrumento || sortearInstrumento();
    const inst = getInstrumento(instrumentoId);
    const mapa = gerarMapaBraco(instrumentoId);

    // Filtro pedagógico na fase de naturais
    const pool = ctx.faseNaturais
        ? mapa.filter(p => {
            const entrada = cromatica.find(n => n.cifra === p.cifra);
            return entrada && entrada.tipo === 'natural';
        })
        : mapa;

    const pos = sortear(pool);
    const opcoes = gerarOpcoesCifras(pos.cifra, ctx.faseNaturais);

    return {
        tipo: 'braco_posicao',
        pergunta: `No ${inst.nome}, na ${pos.corda}ª corda, casa ${pos.casa}, qual cifra encontramos?`,
        opcoes,
        correta: pos.cifra
    };
}

registrarTema({
    id: 'notas_braco',
    nome: 'Notas no braço',
    usaInstrumento: true,    // este tema precisa de instrumento
    faseNaturais: false,     // participa desde a 1ª pergunta
    gerar: gerarNotaNoBraco
});