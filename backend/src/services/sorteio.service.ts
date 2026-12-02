import { QuestaoRepository, FiltroSorteio } from '../repositories/questao.repository.js';
import { montarModeloLivre } from './modelo-livre.service.js';

// Composição fixa dos modelos de avaliação (Tabelas 3 e 4 do relatório).
// Cada item é uma posição da prova, na ordem em que aparece, com os tópicos
// presentes no acervo de avaliações.
const PRIMEIRA_UNIDADE: FiltroSorteio[] = [
  { tipo: 'Implementação', topicos: ['Operadores Lógicos'] },
  { tipo: 'Implementação', topicos: ['Subprogramas'] },
  { tipo: 'Implementação', topicos: ['Laços'] },
  { tipo: 'Implementação', topicos: ['Subprogramas'] },
  { tipo: 'Execução de Código', topicos: ['Subprogramas'] },
  { tipo: 'Correção de Código', topicos: ['Subprogramas'] },
  { muitoDificil: true, topicos: ['Recursão - Unidade 1'] }
];

const SEGUNDA_UNIDADE_FINAL: FiltroSorteio[] = [
  { tipo: 'Implementação', topicos: ['Vetores'] },
  { tipo: 'Implementação', topicos: ['Arrays'] },
  { tipo: 'Implementação', topicos: ['Tipos'] },
  { tipo: 'Correção de Código', topicos: ['Tipos'] },
  { tipo: 'Execução de Código', topicos: ['Tipos'] },
  { muitoDificil: true, topicos: ['Tipos', 'Recursão - Unidade 2'] }
];

export const SorteioService = {
  async gerarSimulado(filtros: any) {
    const topicosEscolhidos: string[] = filtros.topicos ?? [];
    const dificuldades: string[] = filtros.dificuldades ?? [];

    switch (filtros.modo) {
      case 'miniprova':
        if (topicosEscolhidos.length === 0) return [];
        return sortearMiniprova(topicosEscolhidos[0]);
      case 'unidade1':
        return sortearPorComposicao(PRIMEIRA_UNIDADE);
      case 'unidade2':
      case 'final':
        return sortearPorComposicao(SEGUNDA_UNIDADE_FINAL);
      default: {
        const quantidade = Math.min(parseInt(filtros.quantidade, 10) || 5, 12);
        const questoes = await
        QuestaoRepository.buscarParaModeloLivre(expandirTopicos(topicosEscolhidos), dificuldades);
        return montarModeloLivre(questoes, topicosEscolhidos, dificuldades, quantidade);
      }
    }
  }
};

// Sorteia uma questão para cada posição, na ordem da composição, sem repetir questões
async function sortearPorComposicao(composicao: FiltroSorteio[]) {
  const prova: any[] = [];
  for (const posicao of composicao) {
    const questao = await 
    QuestaoRepository.sortearUma(posicao, prova.map(q => q.id));
    if (questao) prova.push(questao);
  }
  return prova;
}

// Sorteia uma questão de Implementação e uma de Execução de Código do tópico escolhido.
// Se o tópico ainda não tiver questão de Execução, a segunda também é de Implementação.
async function sortearMiniprova(topico: string) {
  const filtro = { topicos: [topico], apenasMiniprovas: true };
  const primeira = await QuestaoRepository.sortearUma({ ...filtro, tipo: 'Implementação' }, []);
  const ids = primeira ? [primeira.id] : [];

  const segunda =
    await QuestaoRepository.sortearUma({ ...filtro, tipo: 'Execução de Código' }, ids) ??
    await QuestaoRepository.sortearUma({ ...filtro, tipo: 'Implementação' }, ids);

  return [primeira, segunda].filter(Boolean);
}

// O tópico Laços inclui as duas partes em que ele é dividido nas miniprovas
function expandirTopicos(topicos: string[]) {
  const expandidos = new Set(topicos);
  if (expandidos.has('Laços')) {
    expandidos.add('Laços - Parte 1');
    expandidos.add('Laços - Parte 2');
  }
  return [...expandidos];
}
