alter policy "visitors submit new concierge inquiries"
  on public.concierge_inquiries
  with check (status = 'new' and phone is not null);
