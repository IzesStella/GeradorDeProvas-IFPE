import fs from 'fs';
import path from 'path';
import pkg from 'pg';
import dotenv from 'dotenv';

const { Pool } = pkg;
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const PASTAS = [
  // Miniprovas
  './dados_miniprovas/miniprovas_execucaocondicional',
  './dados_miniprovas/miniprovas_operadoreslogicos',
  './dados_miniprovas/miniprovas_operadorestiposvariaveis',
  './dados_miniprovas/miniprovas_laços1',
  './dados_miniprovas/miniprovas_laços2',
  './dados_miniprovas/miniprovas_subprogramas',
  './dados_miniprovas/miniprovas_vetores',
  './dados_miniprovas/miniprovas_arrays',
  './dados_miniprovas/miniprovas_tipos',
  // Provas Maiores
  './dados_provas/provas_1unidade',
  './dados_provas/provas_2unidade',
  './dados_provas/provas_final'
];

const SQL_INSERIR = `
  INSERT INTO questoes (topico, enunciado, codigo_typescript, nivel_dificuldade, tipo_questao, tabela_enunciado, easter_egg_conteudo, origem, ano)
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);
`;

// OBS!!! Preenche o banco na instalação do sistema. Só roda com a tabela vazia, para não
// apagar nem duplicar as questões que o docente cadastrar depois pelo painel.
async function importarQuestoes() {
  const conexao = await pool.connect();

  try {
    const { rows } = await conexao.query('SELECT COUNT(*) AS total FROM questoes');
    if (Number(rows[0].total) > 0) {
      console.log(`O banco já tem ${rows[0].total} questões. Nada foi alterado.`);
      return;
    }

    // Se algo falhar no meio, o ROLLBACK desfaz tudo e a tabela continua vazia
    await conexao.query('BEGIN');
    let total = 0;

    for (const pasta of PASTAS) {
      const arquivos = fs.readdirSync(pasta).filter(arquivo => arquivo.endsWith('.json'));

      for (const arquivo of arquivos) {
        const questoes = JSON.parse(fs.readFileSync(path.join(pasta, arquivo), 'utf-8'));

        for (const q of questoes) {
          await conexao.query(SQL_INSERIR, [
            q.topico, q.enunciado, q.codigo_typescript, q.nivel_dificuldade, q.tipo_questao,
            q.tabela_enunciado ? JSON.stringify(q.tabela_enunciado) : null,
            q.easter_egg_conteudo, q.origem, q.ano
          ]);
        }
        total += questoes.length;
      }
    }

    await conexao.query('COMMIT');
    console.log(`${total} questões importadas com sucesso.`);
  } catch (erro) {
    await conexao.query('ROLLBACK');
    console.error('Erro na importação. Nada foi salvo:', erro.message);
  } finally {
    conexao.release();
    await pool.end();
  }
}

importarQuestoes();