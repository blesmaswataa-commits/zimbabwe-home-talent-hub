import { Field, inputClass } from "./forms";

export function InterviewSchedule({ duration = 30 }: { duration?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Proposed date">
        <input name="date" type="date" required className={inputClass} />
      </Field>
      <Field label="Start time (Zimbabwe, UTC+2)">
        <input name="time" type="time" required className={inputClass} />
      </Field>
      <Field label="Duration">
        <select name="duration_minutes" defaultValue={duration} className={inputClass}>
          <option value="15">15 minutes</option>
          <option value="30">30 minutes</option>
          <option value="60">60 minutes</option>
        </select>
      </Field>
    </div>
  );
}
