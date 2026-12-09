INSERT INTO ridesafe.mechanics (id,name,area,services,available,fee_paise,eta_minutes)
SELECT base + team, 'Demo ' || label, area,
  CASE WHEN team = 2 THEN ARRAY['puncture','battery','starting'] ELSE ARRAY['puncture','starting','battery','fuel','mechanical','towing'] END,
  team <> 3, fee, eta
FROM (VALUES (10,'KGRCET'),(20,'Moinabad'),(30,'Aziz Nagar')) AS areas(base,area)
CROSS JOIN (VALUES (1,'Road Crew',15000,25),(2,'Pit Stop',10000,15),(3,'Service Van',20000,35)) AS teams(team,label,fee,eta)
ON CONFLICT (id) DO NOTHING
