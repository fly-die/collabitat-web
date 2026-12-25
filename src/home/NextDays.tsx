import type { Household } from "../api/households-api";
import type { Task } from "../api/tasks-api";
import { useCalendar } from "../calendar/useCalendar";
import { daysUntil } from "../chores/chore-format";
import { Avatar } from "../components/Avatar";
import { useMeals } from "../meals/useMeals";
import { DAYS_IN_WEEK, addDays, mondayOf } from "../meals/week";
import { todayIsoDate } from "../money/money-format";

const weekdayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });
const dayOfMonthFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: "UTC" });
const fullDayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

interface NextDaysProps {
  household: Household;
  tasks: Task[];
  onOpenChores: () => void;
  onOpenCalendar: () => void;
  onOpenMeals: () => void;
}

// On a computer's Home: the next seven days side by side, each with its dinner, chores and dates.
// Quiet while the calendar loads; the dinners fill in once the meal plan is there.
export function NextDays({ household, tasks, onOpenChores, onOpenCalendar, onOpenMeals }: NextDaysProps) {
  const today = todayIsoDate();
  const thisMonday = mondayOf(today);
  const { state: calendar } = useCalendar(today);
  // Seven days from today reach into next week, so both plans are needed.
  const { state: thisWeek } = useMeals(thisMonday);
  const { state: nextWeek } = useMeals(addDays(thisMonday, DAYS_IN_WEEK));
  if (calendar.status !== "ready") {
    return null;
  }
  const dinners = [thisWeek, nextWeek].flatMap((plan) =>
    plan.status === "ready" ? plan.week.meals.filter((meal) => meal.slot === "dinner") : [],
  );
  const days = Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(today, index));

  return (
    <section className="next-days" aria-labelledby="next-days-heading">
      <div className="next-days__head">
        <h2 id="next-days-heading" className="section-title">
          Next 7 days
        </h2>
        <button className="link-button" type="button" onClick={onOpenCalendar}>
          Open the calendar
        </button>
      </div>
      <ol className="next-days__days" aria-labelledby="next-days-heading">
        {days.map((day, index) => {
          const isToday = index === 0;
          const date = new Date(`${day}T00:00:00Z`);
          const dayName = fullDayFormat.format(date);
          const dinner = dinners.find((meal) => meal.date === day);
          // Anything overdue still needs doing, so it stays on today.
          const chores = tasks.filter((task) => (isToday ? daysUntil(task.nextDueOn) <= 0 : task.nextDueOn === day));
          const dates = calendar.view.entries.filter((entry) => entry.day === day);
          return (
            <li key={day} className={`next-days__day${isToday ? " next-days__day--today" : ""}`} aria-label={dayName}>
              <p className="next-days__date">
                <span className="next-days__number">{dayOfMonthFormat.format(date)}</span>
                {isToday ? "Today" : weekdayFormat.format(date)}
              </p>
              <p className="next-days__label">Dinner</p>
              {dinner ? (
                <button className="next-days__dinner" type="button" onClick={onOpenMeals}>
                  {dinner.title}
                </button>
              ) : (
                <button
                  className="next-days__dinner next-days__dinner--open"
                  type="button"
                  aria-label={`Plan dinner for ${dayName}`}
                  onClick={onOpenMeals}
                >
                  + Plan
                </button>
              )}
              {chores.map((task) => (
                <button key={task.id} className="next-days__item" type="button" onClick={onOpenChores}>
                  {task.turnMemberId && <Avatar household={household} memberId={task.turnMemberId} size="small" />}
                  {task.title}
                </button>
              ))}
              {dates.map((entry) => (
                <button key={entry.id} className="next-days__item" type="button" onClick={onOpenCalendar}>
                  {entry.time && <span className="next-days__time">{entry.time}</span>}
                  {entry.title}
                </button>
              ))}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
