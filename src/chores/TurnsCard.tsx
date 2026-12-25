import type { Household } from "../api/households-api";
import type { Task } from "../api/tasks-api";
import { Avatar } from "../components/Avatar";

interface TurnsCardProps {
  household: Household;
  tasks: Task[];
}

// On a computer, next to the chores: for each one people take turns on, who is up now and who follows.
export function TurnsCard({ household, tasks }: TurnsCardProps) {
  const shared = tasks.filter((task) => task.rotation.length > 1 && task.turnMemberId !== null);
  if (shared.length === 0) {
    return null;
  }
  const nameOf = (memberId: string) =>
    memberId === household.currentMemberId
      ? "You"
      : (household.members.find((member) => member.id === memberId)?.name ?? "Someone who left");

  return (
    <section className="turns" aria-labelledby="turns-heading">
      <h2 id="turns-heading" className="section-title">
        Whose turn
      </h2>
      <ul className="panel" aria-labelledby="turns-heading">
        {shared.map((task) => {
          const start = Math.max(0, task.rotation.indexOf(task.turnMemberId ?? ""));
          const order = [...task.rotation.slice(start), ...task.rotation.slice(0, start)];
          return (
            <li key={task.id} className="turns__chore">
              <span className="turns__title">{task.title}</span>
              <ol className="turns__order" aria-label={`Turns for ${task.title}`}>
                {order.map((memberId, position) => (
                  <li key={memberId} className={`with-avatar${position === 0 ? " turns__now" : ""}`}>
                    <Avatar household={household} memberId={memberId} size="small" />
                    {nameOf(memberId)}
                  </li>
                ))}
              </ol>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
