// The database: one table, created the first time the app runs.

export const schema = `
  -- If two copies of the app start together, let one finish the setup first.
  SELECT pg_advisory_xact_lock(20270101);

  CREATE TABLE IF NOT EXISTS bookings (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    service       text NOT NULL,
    customer_name text NOT NULL,
    phone         text NOT NULL,
    starts_at     timestamptz NOT NULL,
    ends_at       timestamptz NOT NULL,
    status        text NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'cancelled')),
    created_at    timestamptz NOT NULL DEFAULT now(),
    CHECK (ends_at > starts_at)
  );

  -- ONE CHAIR, ONE CUSTOMER.
  -- The database itself refuses two bookings that overlap, even by one minute,
  -- and even if both customers press the button in the same second.
  -- (Two barbers? Add a barber column, and include it in this rule.)
  DO $$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'one_chair_one_customer') THEN
      ALTER TABLE bookings ADD CONSTRAINT one_chair_one_customer
        EXCLUDE USING gist (tstzrange(starts_at, ends_at) WITH &&) WHERE (status = 'booked');
    END IF;
  END $$;
`;
