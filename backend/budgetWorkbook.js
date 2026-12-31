const ExcelJS = require('exceljs');
const Ministry = require('./models/Ministry');
const Project = require('./models/Project');

const navy = 'FF123568', blue = 'FF2155A1', teal = 'FF006D63', ink = 'FF203956';
const white = 'FFFFFFFF', pale = 'FFF0F5FB', mint = 'FFE3F5F0', red = 'FFAC2525';
const money = '"₹"#,##0.00;[Red]("₹"#,##0.00);"₹"0.00';
const percent = '0.00%';
const fill = argb => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
const font = (color, size = 11, bold = false) => ({ name: 'Calibri', size, bold, color: { argb: color } });
const calc = (formula, result) => ({ formula, result });
const ratio = (budget, spent, amount, used) =>
  calc('IF(' + budget + '>0,' + spent + '/' + budget + ',"N/A")', amount > 0 ? used / amount : 'N/A');

function band(sheet, row, last, text, bg = navy, color = white, size = 12, height = 27) {
  sheet.mergeCells(row, 1, row, last);
  const cell = sheet.getCell(row, 1);
  cell.value = text;
  cell.font = font(color, size, size >= 12);
  cell.fill = fill(bg);
  cell.alignment = { vertical: 'middle', indent: 1, wrapText: true };
  sheet.getRow(row).height = height;
}

function line(sheet, index, values, bg = white, color = ink, bold = false) {
  const row = sheet.getRow(index);
  row.values = values;
  row.height = 25;
  row.eachCell(cell => {
    cell.font = font(color, 11, bold);
    cell.fill = fill(bg);
    cell.alignment = { vertical: 'middle', indent: 1, horizontal: cell.col === 1 ? 'left' : 'right', wrapText: true };
  });
  return row;
}

function warn(sheet, ref, formula) {
  sheet.addConditionalFormatting({ ref, rules: [{
    type: 'expression', formulae: [formula], style: { font: font(red, 11, true), fill: fill('FFFFE9E7') },
  }] });
}

function budgetWorkbook(ministry, projects, now = new Date()) {
  const book = new ExcelJS.Workbook();
  book.creator = 'GovAnalytics';
  book.created = now;
  book.calcProperties.fullCalcOnLoad = true;
  const stamp = now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
  function page(name, widths, color) {
    const sheet = book.addWorksheet(name, {
      properties: { tabColor: { argb: color } },
      views: [{ showGridLines: false }],
      pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true },
    });
    sheet.columns = widths.map(width => ({ width }));
    sheet.headerFooter.oddFooter = '&LGovAnalytics&C' + stamp + '&RPage &P of &N';
    band(sheet, 1, widths.length, 'GOVANALYTICS     /     ' + name.toUpperCase() + '     /     INR', color, white, 12);
    band(sheet, 2, widths.length, ministry.name, navy, white, 19, 48);
    band(sheet, 3, widths.length, 'All recorded amounts as of ' + stamp + '     •     No financial year filter', pale, ink, 11);
    return sheet;
  }

  const summary = page('Budget utilization', [34, 24, 24, 24, 20], blue);
  const detail = page('Projects', [42, 19, 16, 23, 23, 23, 17, 22], teal);
  detail.views = [{ state: 'frozen', ySplit: 5, xSplit: 1, showGridLines: false }];
  detail.pageSetup.printTitlesRow = '1:5';
  line(detail, 5, ['Project', 'Status', 'Progress', 'Allocated', 'Spent', 'Balance', 'Utilization', 'Budget status'], teal, white, true);
  const end = 5 + projects.length;
  const total = Math.max(7, end + 1);
  const allocated = projects.reduce((sum, p) => sum + p.projectBudget, 0);
  const spent = projects.reduce((sum, p) => sum + p.spentAmount, 0);
  projects.forEach((p, i) => {
    const n = i + 6;
    const a = p.projectBudget, s = p.spentAmount;
    const status = !a ? (s > 0 ? 'Unbudgeted' : 'No allocation') : s > a ? 'Over budget' : 'Within budget';
    const row = line(detail, n, [
      p.title, p.status, p.completionPercentage / 100, a, s,
      calc('D' + n + '-E' + n, a - s), ratio('D' + n, 'E' + n, a, s),
      calc('IF(D' + n + '=0,IF(E' + n + '>0,"Unbudgeted","No allocation"),IF(E' + n + '>D' + n + ',"Over budget","Within budget"))', status),
    ], i % 2 ? pale : white);
    row.height = Math.min(400, Math.max(30, 17 * Math.ceil(p.title.length / 34)));
    row.getCell(3).numFmt = percent;
  });
  if (projects.length) {
    detail.autoFilter = 'A5:H' + end;
    warn(detail, 'F6:H' + end, '$E6>$D6');
  } else {
    band(detail, 6, 8, 'No projects recorded for this ministry.', pale, ink, 11);
  }
  const sum = (col, value) => projects.length ? calc('SUM(' + col + '6:' + col + end + ')', value) : 0;
  line(detail, total, ['All projects', '', '', sum('D', allocated), sum('E', spent),
    calc('D' + total + '-E' + total, allocated - spent), ratio('D' + total, 'E' + total, allocated, spent)], mint, teal, true);
  for (let i = 6; i <= total; i++) {
    if (!projects.length && i === 6) continue;
    for (const c of ['D','E','F']) detail.getCell(c + i).numFmt = money;
    detail.getCell('G' + i).numFmt = percent;
  }

  line(summary, 5, ['Account', 'Allocated', 'Spent', 'Balance', 'Utilization'], blue, white, true);
  const a = ministry.totalBudget, s = ministry.spentBudget;
  line(summary, 6, ['Ministry budget', a, s, calc('B6-C6', a - s), ratio('B6','C6', a, s)], pale, navy, true);
  line(summary, 7, ['Project budgets', calc('Projects!D' + total, allocated), calc('Projects!E' + total, spent),
    calc('B7-C7', allocated - spent), ratio('B7','C7', allocated, spent)], mint, teal, true);
  for (const n of [6,7]) {
    for (const c of ['B','C','D']) summary.getCell(c + n).numFmt = money;
    summary.getCell('E' + n).numFmt = percent;
  }
  warn(summary, 'D6:E7', '$C6>$B6');
  band(summary, 8, 5, 'Ministry and project spending may overlap. Read each row separately to avoid counting the same spending twice.', pale, ink, 11, 34);
  band(summary, 10, 5, 'Project delivery and budget checks', teal);
  line(summary, 11, ['Total projects', 'Completed', 'On hold', 'Over budget', 'Unbudgeted'], navy, white, true);
  const count = (col, value, filter) => projects.length
    ? calc('COUNTIF(Projects!' + col + '6:' + col + end + ',"' + value + '")', projects.filter(filter).length) : 0;
  line(summary, 12, [projects.length,
    count('B', 'Completed', p => p.status === 'Completed'), count('B', 'On Hold', p => p.status === 'On Hold'),
    count('H', 'Over budget', p => p.projectBudget > 0 && p.spentAmount > p.projectBudget),
    count('H', 'Unbudgeted', p => !p.projectBudget && p.spentAmount > 0)], mint, teal, true);
  band(summary, 14, 5, 'How to read this report', navy);
  [
    'Balance equals allocation minus spending. Parentheses indicate a deficit.',
    'Utilization equals spending divided by allocation. N/A means there is no allocation. Values above 100% indicate overspending.',
    'Unbudgeted projects have spending but no allocation. Their spending is included in project totals.',
    'Use the Projects sheet to filter individual records. Totals always cover all projects in this ministry.',
  ].forEach((text,i) => band(summary, 15 + i, 5, text, i % 2 ? white : pale, ink, 11, 30));
  return book;
}

async function downloadBudget(req, res) {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ message: 'Invalid ministry ID.' });
  const ministry = await Ministry.findById(req.params.id).select('name totalBudget spentBudget');
  if (!ministry) return res.status(404).json({ message: 'Ministry not found.' });
  const projects = await Project.find({ ministryId: ministry._id })
    .select('title status completionPercentage projectBudget spentAmount').sort({ title: 1 });
  const buffer = await budgetWorkbook(ministry, projects).xlsx.writeBuffer();
  res.set('Cache-Control', 'private, no-store').attachment('budget-' + ministry.id + '.xlsx').send(buffer);
}

module.exports = { budgetWorkbook, downloadBudget };
