import puppeteer from 'puppeteer';
import type { ResultSubject } from '../../services/results.service';

export interface MarksheetData {
  studentName: string;
  studentId: string;
  branchName: string;
  semesterNumber: number;
  yearLabel: string;
  subjects: ResultSubject[];
  gpa: number;
  totalCredits: number;
  overallStatus: string;
}

function buildHtml(data: MarksheetData): string {
  const rows = data.subjects
    .map(
      (s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${s.subjectCode}</td>
      <td>${s.subjectName}</td>
      <td>${s.credits}</td>
      <td>${s.tee}</td>
      <td>${s.teeMax}</td>
      <td>${s.ica}</td>
      <td>${s.icaMax}</td>
      <td>${s.finalMarks.toFixed(2)}</td>
      <td>${s.finalMaxMarks}</td>
      <td>${s.finalGrade}</td>
      <td>${s.overallStatus}</td>
    </tr>`
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, sans-serif; margin: 24px; color: #333; }
    .header { text-align: center; margin-bottom: 24px; border-bottom: 2px solid #1a237e; padding-bottom: 16px; }
    .college { font-size: 18px; font-weight: bold; color: #1a237e; }
    .title { font-size: 14px; color: #666; margin-top: 4px; }
    .student-info { margin: 20px 0; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
    .info-item { font-size: 13px; }
    .info-label { font-weight: 600; color: #555; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 12px; }
    th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; }
    th { background: #1a237e; color: white; font-weight: 600; }
    td { }
    tr:nth-child(even) { background: #f9f9f9; }
    .footer { margin-top: 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
    .gpa-box { background: #e8eaf6; padding: 12px 20px; border-radius: 6px; }
    .gpa-value { font-size: 20px; font-weight: bold; color: #1a237e; }
    .status { font-size: 14px; font-weight: 600; }
    .status.pass { color: #2e7d32; }
    .status.fail { color: #c62828; }
    .status.detention { color: #e65100; }
    @media print { body { margin: 12px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="college">College Student Dashboard</div>
    <div class="title">Statement of Marks / Grade Sheet</div>
  </div>
  <div class="student-info">
    <span class="info-item"><span class="info-label">Name:</span> ${data.studentName}</span>
    <span class="info-item"><span class="info-label">Student ID:</span> ${data.studentId}</span>
    <span class="info-item"><span class="info-label">Branch:</span> ${data.branchName}</span>
    <span class="info-item"><span class="info-label">Semester:</span> ${data.semesterNumber}</span>
    <span class="info-item"><span class="info-label">Academic Year:</span> ${data.yearLabel}</span>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Subject Code</th>
        <th>Subject Name</th>
        <th>Credits</th>
        <th>TEE</th>
        <th>TEE Max</th>
        <th>ICA</th>
        <th>ICA Max</th>
        <th>Final</th>
        <th>Final Max</th>
        <th>Grade</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
  <div class="footer">
    <div class="gpa-box">
      <div>GPA</div>
      <div class="gpa-value">${data.gpa.toFixed(2)}</div>
      <div style="font-size: 11px; color: #666;">Total Credits: ${data.totalCredits}</div>
    </div>
    <div>
      <span class="info-label">Overall Status: </span>
      <span class="status ${data.overallStatus.toLowerCase()}">${data.overallStatus}</span>
    </div>
  </div>
</body>
</html>`;
}

export async function generateMarksheetPdf(data: MarksheetData): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(buildHtml(data), {
      waitUntil: 'networkidle0',
    });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' },
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
