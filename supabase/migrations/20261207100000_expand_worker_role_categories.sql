-- Expand the supported worker role IDs without changing existing worker records.
alter table public.workers
  drop constraint if exists workers_category_check;

alter table public.workers
  add constraint workers_category_check
  check (category = any (array[
    'maid',
    'nanny',
    'babysitter',
    'cook',
    'caregiver',
    'house_manager',
    'assistant',
    'laundry_assistant',
    'cleaner',
    'driver',
    'security_guard',
    'gardener',
    'pool_attendant',
    'farm_worker',
    'pet_care',
    'handyman',
    'electrician',
    'plumber',
    'personal_assistant',
    'other'
  ]::text[]));
