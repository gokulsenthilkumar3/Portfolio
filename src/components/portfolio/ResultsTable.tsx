import type { Project } from '@/lib/types/portfolio'

export function ResultsTable({ results }: { results: NonNullable<Project['results']> }) {
  return (
    <div className="results-table" tabIndex={0} role="region" aria-label="Results table">
      <table>
        <caption>{results.caption}</caption>
        <thead><tr>{results.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>
          {results.rows.map(([name, ...values]) => (
            <tr key={name}><th scope="row">{name}</th>{values.map((value, index) => <td key={index}>{value}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
