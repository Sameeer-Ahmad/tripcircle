DO $$
BEGIN
  IF to_regclass('realtime.messages') IS NULL THEN
    RETURN;
  END IF;

  CREATE FUNCTION public.is_in_trip_of(topic text) RETURNS boolean
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
  AS $function$
    SELECT EXISTS (
      SELECT FROM public."TripMember"
      WHERE 'trip:' || "tripId" = topic AND "userId" = (SELECT auth.uid())
    );
  $function$;

  CREATE POLICY "Friends hear changes and see who is here"
  ON realtime.messages FOR SELECT TO authenticated
  USING ((SELECT public.is_in_trip_of((SELECT realtime.topic()))));

  CREATE POLICY "Friends show that they are here"
  ON realtime.messages FOR INSERT TO authenticated
  WITH CHECK (
    extension = 'presence'
    AND (SELECT public.is_in_trip_of((SELECT realtime.topic())))
  );
END
$$;
