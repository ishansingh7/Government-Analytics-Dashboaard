const test = require('node:test');
const assert = require('node:assert/strict');
const ExcelJS = require('exceljs');
const { budgetWorkbook } = require('./budgetWorkbook');

async function readReport(ministry, projects) {
  const data = await budgetWorkbook(ministry, projects).xlsx.writeBuffer();
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(data);
  return book.worksheets;
}

test('Excel separates ministry and project utilization and flags unbudgeted spending', async () => {
  const [summary, projects] = await readReport(
    { name: 'Water', totalBudget: 1000, spentBudget: 375 },
    [
      { title: 'Canal', projectBudget: 500, spentAmount: 600, completionPercentage: 80, status: 'On Hold' },
      { title: '=1+1', projectBudget: 0, spentAmount: 50, completionPercentage: 100, status: 'Completed' },
    ]
  );
  assert.equal(summary.getCell('D6').result, 625);
  assert.equal(summary.getCell('E6').result, 0.375);
  assert.equal(summary.getCell('C7').result, 650);
  assert.equal(summary.getCell('E7').result, 1.3);
  assert.equal(summary.getCell('D12').result, 1);
  assert.equal(summary.getCell('E12').result, 1);
  assert.equal(projects.getCell('F6').result, -100);
  assert.equal(projects.getCell('H6').result, 'Over budget');
  assert.equal(projects.getCell('A7').value, '=1+1');
  assert.equal(projects.getCell('G7').result, 'N/A');
  assert.equal(projects.getCell('H7').result, 'Unbudgeted');
});

test('zero allocations and empty portfolios have no utilization percentage', async () => {
  const [summary, projects] = await readReport({ name: 'Health', totalBudget: 0, spentBudget: 100 }, []);
  assert.equal(summary.getCell('D6').result, -100);
  assert.equal(summary.getCell('E6').result, 'N/A');
  assert.equal(summary.getCell('E7').result, 'N/A');
  assert.equal(summary.getCell('A12').value, 0);
  assert.match(projects.getCell('A6').value, /No projects/);
});
