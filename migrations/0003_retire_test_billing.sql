-- The owner confirmed these Paddle and trial records were test data.
-- Their rows were removed from production before this schema cleanup.
DROP TABLE IF EXISTS payment_events;
DROP TABLE IF EXISTS payment_orders;
DROP TABLE IF EXISTS trial_notifications;
DROP TABLE IF EXISTS subscriptions;
