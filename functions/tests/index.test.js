const fs = require('fs');
const path = require('path');

describe('Cloud Functions Optimizations', () => {

  it('deve conter a configuração de concorrência definida globalmente', () => {
    const indexContent = fs.readFileSync(path.join(__dirname, '../src/index.ts'), 'utf8');

    // Verifica se a instrução de otimização está lá
    expect(indexContent).toContain('concurrency: 80');
    expect(indexContent).toContain('maxInstances: 10');
  });

  it('deve ter a função redundante exportToBigQuery comentada/removida', () => {
    const indexContent = fs.readFileSync(path.join(__dirname, '../src/index.ts'), 'utf8');

    // Verifica se a função *não* está mais exportada ativamente
    // (Pode estar comentada: // export const exportToBigQuery)
    const isExportedActively = /^export const exportToBigQuery =/m.test(indexContent);

    expect(isExportedActively).toBe(false);
  });
});
