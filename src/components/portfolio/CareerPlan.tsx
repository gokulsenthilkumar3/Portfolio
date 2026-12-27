import type { LearningStage } from '@/lib/types/portfolio'

export function CareerPlan({ stages }: { stages: LearningStage[] }) {
  return (
    <ol className="ed-stages">
      {stages.map((stage) => (
        <li key={stage.period}>
          <p className="ed-stages__period">{stage.period}</p>
          <div>
            <h3>{stage.title}</h3>
            <p>{stage.topics.join(', ')}.</p>
            <p><strong>Goal:</strong> {stage.outcome}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
