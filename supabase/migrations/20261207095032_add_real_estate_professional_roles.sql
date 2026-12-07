alter table public.workers
  drop constraint if exists workers_category_check;
alter table public.workers
  add constraint workers_category_check
  check (category = any (array[
    'maid','nanny','babysitter','cook','caregiver','house_manager','assistant',
    'laundry_assistant','cleaner','driver','security_guard','gardener','pool_attendant',
    'farm_worker','pet_care','handyman','electrician','plumber','personal_assistant','other',
    'estate_agent','letting_agent','property_manager','property_surveyor','property_developer','property_valuer'
  ]::text[]));