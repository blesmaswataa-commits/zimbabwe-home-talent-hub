ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS launch_date date NOT NULL DEFAULT DATE '2026-12-13',
  ADD COLUMN IF NOT EXISTS launch_promo_enabled boolean NOT NULL DEFAULT true;

UPDATE public.business_settings
SET launch_date = DATE '2026-12-13',
    launch_promo_enabled = true
WHERE id = 1;

COMMENT ON COLUMN public.business_settings.launch_date IS 'Public launch date; the two-calendar-month introductory promotion starts on this date.';
COMMENT ON COLUMN public.business_settings.launch_promo_enabled IS 'When enabled, the two-calendar-month launch promotion is active from launch_date until (but excluding) launch_date plus two months.';
