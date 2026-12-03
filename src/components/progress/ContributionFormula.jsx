import { CONTRIBUTION_WEIGHTS } from '../../utils/progress';

export function ContributionFormula() {
  return (
    <div className="tn-callout info">
      <i className="bi bi-calculator" aria-hidden="true" />
      <div>
        <strong>How contribution is calculated.</strong> Each member earns points: completed task × {CONTRIBUTION_WEIGHTS.completedTasks}, completed subtask × {CONTRIBUTION_WEIGHTS.subtasksDone}, evidence submitted × {CONTRIBUTION_WEIGHTS.evidence}, comment × {CONTRIBUTION_WEIGHTS.comments}. Contribution % is a member’s points divided by the team’s total. Project progress = completed tasks ÷ total tasks.
      </div>
    </div>
  );
}
