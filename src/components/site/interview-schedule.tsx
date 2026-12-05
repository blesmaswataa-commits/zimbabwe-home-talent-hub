import { Field, inputClass } from "./forms";
import { useLanguage } from "@/lib/language";

export function InterviewSchedule({ duration = 30 }: { duration?: number }) {
  const { t } = useLanguage();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={t("interview.date")}>
        <input name="date" type="date" required className={inputClass} />
      </Field>
      <Field label={t("interview.time")}>
        <input name="time" type="time" required className={inputClass} />
      </Field>
      <Field label={t("interview.duration")}>
        <select name="duration_minutes" defaultValue={duration} className={inputClass}>
          <option value="15">{t("interview.m15")}</option>
          <option value="30">{t("interview.m30")}</option>
          <option value="60">{t("interview.m60")}</option>
        </select>
      </Field>
    </div>
  );
}
