-- Run this in the Supabase SQL editor.
-- A seat is reserved the moment a visitor picks a class ("cart hold"), for a
-- few minutes, so nobody loses the seat while filling in their details.
-- One hold per class per visitor. When the visitor registers, the hold turns
-- into the normal pending registration (which is held for 15 minutes).

create table if not exists cart_holds (
  token uuid not null,                -- random id of one visitor's browser
  class_id uuid not null references classes(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (token, class_id)
);
create index if not exists idx_cart_holds_class on cart_holds(class_id, expires_at);
alter table cart_holds enable row level security;

-- Active holds now count towards the seats that are taken.
drop view if exists class_availability;

create view class_availability as
select
  c.*,
  coalesce(sum(case when r.status = 'confirmed' then 1 else 0 end), 0)::int as confirmed_count,
  coalesce(sum(case when r.status = 'confirmed' and r.payment_method = 'mobilepay' then 1 else 0 end), 0)::int as paid_count,
  coalesce(sum(case when r.status = 'confirmed' and r.payment_method = 'pay_at_class' then 1 else 0 end), 0)::int as pay_at_class_confirmed_count,
  (
    coalesce(sum(
      case when r.status = 'confirmed'
             or (r.status = 'pending' and r.created_at > now() - interval '15 minutes')
           then 1 else 0 end
    ), 0)
    + coalesce((select count(*) from cart_holds h where h.class_id = c.id and h.expires_at > now()), 0)
  )::int as held_count
from classes c
left join registrations r on r.class_id = c.id
group by c.id;

-- Reserve one seat in one class for a visitor. Returns when the hold ends.
create or replace function hold_class(
  p_token uuid,
  p_class_id uuid,
  p_minutes int,
  p_max_holds int default 3
) returns timestamptz
language plpgsql
as $$
declare
  v_class classes%rowtype;
  v_existing timestamptz;
  v_active int;
  v_held int;
  v_expires timestamptz;
begin
  select * into v_class from classes where id = p_class_id for update;
  if not found then
    raise exception 'class_not_found:%', p_class_id;
  end if;

  if not v_class.is_open
     or (v_class.ends_at is not null and v_class.ends_at < now())
     or (v_class.release_at is not null and v_class.release_at > now()) then
    raise exception 'class_closed:%', p_class_id;
  end if;

  delete from cart_holds where class_id = p_class_id and expires_at <= now();

  -- Already holding this class: keep the existing hold (max one per class).
  select expires_at into v_existing from cart_holds where token = p_token and class_id = p_class_id;
  if found then
    return v_existing;
  end if;

  select count(*) into v_active from cart_holds where token = p_token and expires_at > now();
  if v_active >= p_max_holds then
    raise exception 'too_many_holds';
  end if;

  select count(*) into v_held from registrations
    where class_id = p_class_id
      and (status = 'confirmed'
           or (status = 'pending' and created_at > now() - interval '15 minutes'));
  v_held := v_held + (select count(*) from cart_holds where class_id = p_class_id and expires_at > now());

  if v_held >= v_class.max_participants then
    raise exception 'class_full:%', p_class_id;
  end if;

  v_expires := now() + make_interval(mins => p_minutes);
  insert into cart_holds (token, class_id, expires_at) values (p_token, p_class_id, v_expires);
  return v_expires;
end;
$$;

create or replace function release_hold(p_token uuid, p_class_id uuid)
returns void
language sql
as $$
  delete from cart_holds where token = p_token and class_id = p_class_id;
$$;

-- Registering: a visitor's own holds do not block them, and are used up.
drop function if exists create_registration_group(uuid[], text, text, text, text, text, boolean);

create or replace function create_registration_group(
  p_class_ids uuid[],
  p_owner_name text,
  p_dog_name text,
  p_email text,
  p_phone text,
  p_payment_method text,
  p_newsletter_opt_in boolean,
  p_token uuid default null
) returns setof registrations
language plpgsql
as $$
declare
  v_group uuid := gen_random_uuid();
  v_id uuid;
  v_class classes%rowtype;
  v_held int;
  v_reg registrations%rowtype;
begin
  -- Lock classes in a fixed order so two people booking overlapping sets of
  -- classes can never deadlock each other.
  for v_id in select distinct x from unnest(p_class_ids) as x order by x loop
    select * into v_class from classes where id = v_id for update;
    if not found then
      raise exception 'class_not_found:%', v_id;
    end if;

    if not v_class.is_open
       or (v_class.ends_at is not null and v_class.ends_at < now())
       or (v_class.release_at is not null and v_class.release_at > now()) then
      raise exception 'class_closed:%', v_id;
    end if;

    select count(*) into v_held from registrations
      where class_id = v_id
      and (status = 'confirmed'
           or (status = 'pending' and created_at > now() - interval '15 minutes'));
    -- other people's active holds take seats; the visitor's own do not
    v_held := v_held + (
      select count(*) from cart_holds
       where class_id = v_id and expires_at > now()
         and (p_token is null or token <> p_token)
    );

    if v_held >= v_class.max_participants then
      raise exception 'class_full:%', v_id;
    end if;

    insert into registrations
      (class_id, owner_name, dog_name, email, phone, status, payment_method, newsletter_opt_in, group_id)
    values
      (v_id, p_owner_name, p_dog_name, p_email, p_phone, 'pending', p_payment_method, p_newsletter_opt_in, v_group)
    returning * into v_reg;

    if p_token is not null then
      delete from cart_holds where token = p_token and class_id = v_id;
    end if;

    return next v_reg;
  end loop;
  return;
end;
$$;
