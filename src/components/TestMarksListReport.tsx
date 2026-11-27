import type { RefObject } from 'react'
import favicon from '../assets/image/favicon.png'
import schoolBadge from '../assets/image/school-badge.jpg'
import { PASS_MARK } from '../data/overviewStats.ts'
import {
  statusLabel,
  type TestMarksRow,
} from '../lib/testMarksList.ts'
import { averageOf, formatScore, hasScore } from '../lib/marks.ts'
import './StudentProgressReport.css'
import './OverviewReports.css'
import './TestMarksListReport.css'

export type TestMarksListReportProps = {
  subjectName: string
  subjectCode?: string
  rows: TestMarksRow[]
  testLabel: string
  yearLabel: string
  staffName: string
  staffRoleLabel?: string
  sectionLabel?: string
  pageBreakAfter?: boolean
  reportRef?: RefObject<HTMLElement | null>
}

const todayLabel = () =>
  new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

function resitCell(row: TestMarksRow) {
  if (!row.hasResit || row.bestResit == null) return '—'
  return formatScore(row.bestResit)
}

export default function TestMarksListReport({
  subjectName,
  subjectCode,
  rows,
  testLabel,
  yearLabel,
  staffName,
  staffRoleLabel = 'Subject teacher',
  sectionLabel = 'All sections',
  pageBreakAfter = false,
  reportRef,
}: TestMarksListReportProps) {
  const classAverage = averageOf(rows.map((r) => r.best))
  const passCount = rows.filter((r) => r.status === 'pass').length
  const resitCount = rows.filter((r) => r.status === 'resit').length
  const dnwCount = rows.filter((r) => r.status === 'dnw').length

  return (
    <article
      className={`progress-report overview-report test-marks-report${
        pageBreakAfter ? ' test-marks-report--break' : ''
      }`}
      ref={reportRef}
    >
      <div className="progress-report__watermark" aria-hidden="true">
        <img src={schoolBadge} alt="" />
      </div>

      <header className="progress-report__letterhead">
        <div className="progress-report__brand">
          <img className="progress-report__favicon" src={favicon} alt="" />
          <div>
            <p className="progress-report__school-short">BMI</p>
            <h1 className="progress-report__school">
              Bediako Memorial Institute
            </h1>
            <p className="progress-report__motto">
              Knowledge · Skills · Values
            </p>
          </div>
        </div>
        <div className="progress-report__meta">
          <p className="progress-report__doc-title">Test Marks List</p>
          <p>
            <strong>Subject:</strong> {subjectName}
            {subjectCode ? ` (${subjectCode})` : ''}
          </p>
          <p>
            <strong>Assessment:</strong> {testLabel}
          </p>
          <p>
            <strong>Section:</strong> {sectionLabel}
          </p>
          <p>
            <strong>Academic year:</strong> {yearLabel}
          </p>
          <p>
            <strong>Date issued:</strong> {todayLabel()}
          </p>
        </div>
      </header>

      <div className="progress-report__rule" />

      <section className="overview-report__summary overview-report__summary--four test-marks-report__summary">
        <div>
          <span>Students</span>
          <strong>{rows.length}</strong>
        </div>
        <div>
          <span>Class average</span>
          <strong>
            {classAverage != null ? `${classAverage}%` : '—'}
          </strong>
        </div>
        <div>
          <span>Pass / Resit</span>
          <strong>
            {passCount} / {resitCount}
          </strong>
        </div>
        <div>
          <span>{staffRoleLabel}</span>
          <strong className="is-text">{staffName}</strong>
        </div>
      </section>

      <p className="overview-report__legend">
        Pass mark is <strong>{PASS_MARK}%</strong>. Best is the higher of first
        sit and any resit. DNW = did not write.
        {dnwCount > 0 ? ` ${dnwCount} DNW recorded.` : ''}
      </p>

      <section className="progress-report__block test-marks-report__block">
        <h2>
          {subjectName} — {testLabel}
        </h2>
        <div className="overview-report__table-wrap">
          <table className="overview-report__table test-marks-report__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>ID</th>
                <th>Section</th>
                <th>First sit</th>
                <th>Resit</th>
                <th>Best</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8}>No students found for this selection.</td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr key={row.id} className="overview-report__student-row">
                    <td>{index + 1}</td>
                    <td>
                      <strong>{row.name}</strong>
                    </td>
                    <td>{row.studentId}</td>
                    <td>{row.section}</td>
                    <td>
                      {row.firstSit != null
                        ? formatScore(row.firstSit)
                        : row.status === 'dnw'
                          ? 'DNW'
                          : '—'}
                    </td>
                    <td>{resitCell(row)}</td>
                    <td>
                      <strong>
                        {hasScore(row.best) ? formatScore(row.best) : '—'}
                      </strong>
                    </td>
                    <td>
                      <span
                        className={`overview-report__chip is-${
                          row.status === 'pass'
                            ? 'pass'
                            : row.status === 'resit' || row.status === 'dnw'
                              ? 'resit'
                              : 'empty'
                        }`}
                      >
                        {statusLabel(row.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="progress-report__signoff">
        <div>
          <p className="progress-report__sign-line" />
          <span>{staffRoleLabel}</span>
          <strong>{staffName}</strong>
        </div>
        <div>
          <p className="progress-report__sign-line" />
          <span>Date</span>
          <strong>{todayLabel()}</strong>
        </div>
        <div>
          <p className="progress-report__sign-line" />
          <span>Pass mark</span>
          <strong>{PASS_MARK}%</strong>
        </div>
      </footer>

      <p className="progress-report__footer-note">
        Official BMI test marks list · {subjectName} · {testLabel} ·{' '}
        {sectionLabel} · {yearLabel}
      </p>
    </article>
  )
}
