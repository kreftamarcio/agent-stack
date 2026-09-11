import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SerperJobQuerySchema,
  SerperOrganicItemSchema,
  CircuitBreaker,
  cleanJobUrl,
  extractCompanyAndCleanTitle,
  isNonTechDiscard,
  classifyJob,
  SerperJobHunterClient,
  renderJobsMarkdownTable
} from './serper-job-hunter.js';

test('Serper Job Hunter — Contratos Estritos Zod & Invariantes', async (t) => {
  await t.test('deve validar query válida com defaults aplicados', () => {
    const parsed = SerperJobQuerySchema.safeParse({
      q: 'site:linkedin.com/jobs ("pcd" OR "afirmativa")'
    });
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.gl, 'br');
      assert.equal(parsed.data.hl, 'pt-br');
      assert.equal(parsed.data.tbs, 'qdr:d');
      assert.equal(parsed.data.page, 1);
      assert.equal(parsed.data.num, 10);
    }
  });

  await t.test('deve rejeitar query vazia (fail-closed)', () => {
    const parsed = SerperJobQuerySchema.safeParse({ q: '' });
    assert.equal(parsed.success, false);
  });

  await t.test('deve rejeitar item orgânico com URL inválida', () => {
    const parsed = SerperOrganicItemSchema.safeParse({
      title: 'Dev Frontend',
      link: 'nao-e-uma-url'
    });
    assert.equal(parsed.success, false);
  });
});

test('Serper Job Hunter — Higienização de URLs & Deduplicação', async (t) => {
  await t.test('deve remover tracking query parameters da URL', () => {
    const dirtyUrl =
      'https://fcamara.gupy.io/job/eyJqb2JJZCI6MTI0NTgyNjgsInNvdXJjZSI6Imd1cHlfcG9ydGFsIn0=?jobBoardSource=gupy_portal&utm_source=serper&refId=123';
    const cleaned = cleanJobUrl(dirtyUrl);
    assert.equal(cleaned, 'https://fcamara.gupy.io/job/eyJqb2JJZCI6MTI0NTgyNjgsInNvdXJjZSI6Imd1cHlfcG9ydGFsIn0=');
  });

  await t.test('deve extrair cargo e empresa de diferentes formatos de título', () => {
    const sample1 = extractCompanyAndCleanTitle('Página da Vaga | Desenvolvedor FrontEnd React - Sênior - FCamara');
    assert.equal(sample1.cleanTitle, 'Desenvolvedor FrontEnd React - Sênior');
    assert.equal(sample1.company, 'FCamara');

    const sample2 = extractCompanyAndCleanTitle('Senior Software Engineer - LanceSoft, Inc. - LinkedIn');
    assert.equal(sample2.cleanTitle, 'Senior Software Engineer');
    assert.equal(sample2.company, 'LanceSoft, Inc.');

    const sample3 = extractCompanyAndCleanTitle('Java Software Engineer (Relocation to Portugal) at KWAN - 4463437639');
    assert.equal(sample3.cleanTitle, 'Java Software Engineer (Relocation to Portugal)');
    assert.equal(sample3.company, 'KWAN');
  });
});

test('Serper Job Hunter — Filtragem de Ruído e Detecção Semântica', async (t) => {
  await t.test('deve descartar itens não-tech e páginas genéricas de busca', () => {
    assert.equal(
      isNonTechDiscard('AUXILIAR DE ZELADORIA (PCD) na empresa Fort Serv - LinkedIn', 'https://linkedin.com/jobs/view/1'),
      true
    );
    assert.equal(
      isNonTechDiscard('Montador PCD - LinkedIn', 'https://linkedin.com/jobs/view/2'),
      true
    );
    assert.equal(
      isNonTechDiscard('Vagas de desenvolvedor | Encontre oportunidades - Portal Gupy', 'https://portal.gupy.io/job-search/term=desenvolvedor'),
      true
    );
    assert.equal(
      isNonTechDiscard('Desenvolvedor(a) Fullstack (Node/React) - Sênior - FCamara', 'https://fcamara.gupy.io/job/123'),
      false
    );
  });

  await t.test('deve classificar PCD, Remoto e Stacks com precisão', () => {
    const job1 = classifyJob(
      'Desenvolvedor(a) Fullstack (Node/React) - Sênior - FCamara - Gupy',
      'Remoto ícone Remoto. Vaga também para PcD. Ícone de accessibilidade. Experiência com TypeScript e Node.js'
    );
    assert.equal(job1.isPcd, true);
    assert.equal(job1.isRemote, true);
    assert.equal(job1.category, 'PCD_AFIRMATIVA');
    assert.ok(job1.tags.includes('TypeScript'));
    assert.ok(job1.tags.includes('Node.js'));
    assert.ok(job1.tags.includes('React'));

    const job2 = classifyJob(
      'Especialista FrontEnd – Design System - Caju - Gupy',
      'Remoto. Garantir alta adoção do Design System em React e Flutter'
    );
    assert.equal(job2.isRemote, true);
    assert.ok(job2.tags.includes('Design System'));
    assert.ok(job2.tags.includes('React'));
  });
});

test('Serper Job Hunter — Circuit Breaker Suite', async (t) => {
  await t.test('deve abrir o circuito após 3 falhas consecutivas', () => {
    const cb = new CircuitBreaker(3, 1000);
    assert.equal(cb.getState(), 'CLOSED');
    assert.equal(cb.canExecute(), true);

    cb.recordFailure();
    cb.recordFailure();
    assert.equal(cb.getState(), 'CLOSED');

    cb.recordFailure();
    assert.equal(cb.getState(), 'OPEN');
    assert.equal(cb.canExecute(), false);

    cb.reset();
    assert.equal(cb.getState(), 'CLOSED');
    assert.equal(cb.canExecute(), true);
  });
});

test('Serper Job Hunter — Processamento Idempotente do Grafo', async () => {
  const client = new SerperJobHunterClient({ apiKey: 'fake-test-key' });

  const rawMock = [
    {
      title: 'Desenvolvedor(a) Fullstack (Node/React) - Sênior - FCamara - Gupy',
      link: 'https://fcamara.gupy.io/job/12345?jobBoardSource=gupy_portal',
      snippet: 'Remoto. Vaga também para PcD. TypeScript e React.',
      date: 'há 5 horas'
    },
    {
      // Duplicata com query params diferentes
      title: 'Desenvolvedor(a) Fullstack (Node/React) - Sênior - FCamara - Gupy',
      link: 'https://fcamara.gupy.io/job/12345?utm_source=serper',
      snippet: 'Remoto. Vaga também para PcD. TypeScript e React.',
      date: 'há 5 horas'
    },
    {
      // Ruído não-tech
      title: 'AUXILIAR DE ZELADORIA (PCD) na empresa Fort Serv',
      link: 'https://linkedin.com/jobs/view/999',
      snippet: 'Portaria e zeladoria.',
      date: 'há 23 horas'
    },
    {
      // Página genérica do portal
      title: 'Vagas de remoto | Encontre oportunidades - Portal Gupy',
      link: 'https://portal.gupy.io/job-search/term=remoto',
      snippet: 'Buscando vagas de remoto?',
      date: 'há 18 horas'
    }
  ];

  const state1 = client.processOrganicResults(rawMock);
  const state2 = client.processOrganicResults(rawMock);

  // Determinismo estrito: outputs idênticos para inputs idênticos
  assert.equal(state1.qualifiedCount, 1);
  assert.equal(state1.discardedCount, 2);
  assert.equal(state1.jobs[0].id, state2.jobs[0].id);
  assert.equal(state1.jobs[0].cleanTitle, 'Desenvolvedor(a) Fullstack (Node/React) - Sênior');
  assert.equal(state1.jobs[0].url, 'https://fcamara.gupy.io/job/12345');

  // Validação da renderização da tabela Markdown
  const markdown = renderJobsMarkdownTable(state1);
  assert.ok(markdown.includes('| 🟣 Afirmativa PCD |'));
  assert.ok(markdown.includes('FCamara'));
  assert.ok(markdown.includes('[Candidatar-se ↗]'));
});
