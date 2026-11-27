import { PASS_MARK } from '../data/overviewStats.ts'
import type { LiveStudent, SittingMark } from '../data/loadOverview.ts'
import type { DepartmentStudent } from '../data/loadStudentResults.ts'
import { hasScore } from './marks.ts'

export type TestMarksStatus = 'pass' | 'resit' | 'dnw' | 'missing'

export type TestMarksRow = {
  id: number
  name: string
  studentId: string
  section: string
  firstSit: number | null
  bestResit: number | null
  hasResit: boolean
  best: number | null
  status: TestMarksStatus
  sittings: SittingMark[]
}

export type TestMarksPage = {
  key: string
  subjectName: string
  subjectCode?: string
  rows: TestMarksRow[]
  pageNumber: number
  pageCount: number
}

/** Comfortable rows per A4 page with letterhead + summary. */
export const TEST_MARKS_ROWS_PER_PAGE = 16

export function statusForMark(
  best: number | null,
  sittings: SittingMark[],
): TestMarksStatus {
  if (hasScore(best)) {
    return best >= PASS_MARK ? 'pass' : 'resit'
  }
  if (sittings.some((s) => s.status === 'did_not_write')) return 'dnw'
  return 'missing'
}

export function statusLabel(status: TestMarksStatus): string {
  if (status === 'pass') return 'Pass'
  if (status === 'resit') return 'Needs resit'
  if (status === 'dnw') return 'DNW'
  return 'No mark'
}

export function rowsFromLiveStudents(
  students: LiveStudent[],
  assessmentIndex: number,
): TestMarksRow[] {
  return [...students]
    .sort(
      (a, b) =>
        a.section.localeCompare(b.section) ||
        a.name.localeCompare(b.name) ||
        a.studentId.localeCompare(b.studentId),
    )
    .map((student) => {
      const attempt = student.attempts[assessmentIndex]
      const sittings = attempt?.sittings ?? []
      const best = student.scores[assessmentIndex] ?? null
      return {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        section: student.section,
        firstSit: attempt?.firstSit ?? null,
        bestResit: attempt?.bestResit ?? null,
        hasResit: Boolean(attempt?.hasResit),
        best,
        status: statusForMark(best, sittings),
        sittings,
      }
    })
}

export function rowsFromDepartmentSubject(
  students: DepartmentStudent[],
  subjectId: number,
  assessmentIndex: number,
): TestMarksRow[] {
  return [...students]
    .sort(
      (a, b) =>
        a.section.localeCompare(b.section) ||
        a.name.localeCompare(b.name) ||
        a.studentId.localeCompare(b.studentId),
    )
    .map((student) => {
      const subject = student.subjects.find((s) => s.subjectId === subjectId)
      const attempt = subject?.attempts[assessmentIndex]
      const sittings = attempt?.sittings ?? []
      const best = subject?.scores[assessmentIndex] ?? null
      return {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        section: student.section,
        firstSit: attempt?.firstSit ?? null,
        bestResit: attempt?.bestResit ?? null,
        hasResit: Boolean(attempt?.hasResit),
        best,
        status: statusForMark(best, sittings),
        sittings,
      }
    })
}

export function paginateTestMarksRows(
  rows: TestMarksRow[],
  subjectName: string,
  subjectCode?: string,
  rowsPerPage = TEST_MARKS_ROWS_PER_PAGE,
): TestMarksPage[] {
  if (rows.length === 0) {
    return [
      {
        key: `${subjectName}-empty`,
        subjectName,
        subjectCode,
        rows: [],
        pageNumber: 1,
        pageCount: 1,
      },
    ]
  }

  const pageCount = Math.max(1, Math.ceil(rows.length / rowsPerPage))
  const pages: TestMarksPage[] = []
  for (let i = 0; i < pageCount; i += 1) {
    const slice = rows.slice(i * rowsPerPage, (i + 1) * rowsPerPage)
    pages.push({
      key: `${subjectName}-${i + 1}`,
      subjectName,
      subjectCode,
      rows: slice,
      pageNumber: i + 1,
      pageCount,
    })
  }
  return pages
}
