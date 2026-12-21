-- How much of Christmas spending lands in November?
-- Data: Stats NZ, electronic card transactions (Infoshare table ECT004AA), actual values in $ million,
--       updated 14 December 2026. Licensed CC BY 4.0. Not adjusted for price changes.
-- Run:  duckdb < november-share.sql

CREATE TABLE card_spending AS SELECT * FROM 'card-spending-nov-dec.csv';

CREATE VIEW seasons AS
SELECT industry, year,
       sum(value_nzd_m) FILTER (WHERE month = 11) AS nov,
       sum(value_nzd_m) FILTER (WHERE month = 12) AS dec
FROM   card_spending
GROUP  BY ALL
HAVING dec IS NOT NULL;

-- 1. November's share of the two months, every year
SELECT year,
       round(max(100 * nov / (nov + dec)) FILTER (WHERE industry = 'Durables'), 1)    AS durables,
       round(max(100 * nov / (nov + dec)) FILTER (WHERE industry = 'Apparel'), 1)     AS apparel,
       round(max(100 * nov / (nov + dec)) FILTER (WHERE industry = 'Consumables'), 1) AS consumables
FROM   seasons
GROUP  BY year
ORDER  BY year;

-- 2. Before and after
SELECT industry,
       round(avg(100 * nov / (nov + dec)) FILTER (WHERE year <= 2016), 1)              AS avg_2002_2016,
       round(avg(100 * nov / (nov + dec)) FILTER (WHERE year BETWEEN 2023 AND 2025), 1) AS avg_2023_2025
FROM   seasons
GROUP  BY industry
ORDER  BY industry;

-- 3. What the change was worth in 2025, durables ($ million)
WITH old_split AS (
  SELECT avg(nov / (nov + dec)) AS share FROM seasons WHERE industry = 'Durables' AND year <= 2016
)
SELECT round(nov - (nov + dec) * share, 0) AS moved_into_november
FROM   seasons, old_split
WHERE  industry = 'Durables' AND year = 2025;

-- 4. December alone against both months together, 2025 on 2024
SELECT round(100 * (sum(dec) FILTER (WHERE year = 2025) / sum(dec) FILTER (WHERE year = 2024) - 1), 1)             AS december_only,
       round(100 * (sum(nov + dec) FILTER (WHERE year = 2025) / sum(nov + dec) FILTER (WHERE year = 2024) - 1), 1) AS both_months
FROM   seasons
WHERE  industry = 'Durables';

-- 5. A forecast for December 2026, using the lowest and highest November share of 2023 to 2025
WITH recent AS (
  SELECT min(nov / (nov + dec)) AS low, max(nov / (nov + dec)) AS high FROM seasons WHERE industry = 'Durables' AND year >= 2023
)
SELECT round(value_nzd_m * (1 / high - 1), 0) AS december_low,
       round(value_nzd_m * (1 / low - 1), 0)  AS december_high
FROM   card_spending, recent
WHERE  industry = 'Durables' AND year = 2026 AND month = 11;
