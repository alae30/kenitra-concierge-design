update public.rental_properties
set max_guests = 4, updated_at = now()
where featured and max_guests <> 4;
