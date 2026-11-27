-- =====================================================================
-- AuGarage - Données de démonstration
-- Aucun utilisateur n'est créé ici : le premier responsable doit être créé
-- par la procédure sécurisée `npm run create-responsable`, qui hache le mot
-- de passe avec bcrypt. Aucun mot de passe en clair n'est donc stocké dans
-- ce fichier.
-- =====================================================================

INSERT INTO services (nom, description, prix, duree_estimee)
SELECT v.nom, v.description, v.prix, v.duree
FROM (
  VALUES
    (
      'Vidange et filtres',
      'Vidange moteur, remplacement du filtre à huile et contrôle des niveaux.',
      49.90::numeric,
      30
    ),
    (
      'Révision complète',
      'Contrôle complet du véhicule, remplacement des consommables et diagnostic.',
      149.90::numeric,
      60
    ),
    (
      'Diagnostic électronique',
      'Lecture des calculateurs et identification des défauts électroniques.',
      39.90::numeric,
      45
    ),
    (
      'Freinage',
      'Contrôle et remplacement des plaquettes et disques de frein.',
      89.90::numeric,
      60
    ),
    (
      'Climatisation',
      'Contrôle, recharge et désinfection du circuit de climatisation.',
      79.90::numeric,
      60
    ),
    (
      'Pneumatiques',
      'Montage, équilibrage et contrôle de la pression des pneumatiques.',
      59.90::numeric,
      30
    )
) AS v(nom, description, prix, duree)
WHERE NOT EXISTS (
  SELECT 1 FROM services s WHERE lower(s.nom) = lower(v.nom)
);

-- Créneaux d'une heure sur les 14 prochains jours, hors dimanche.
-- Les horaires sont exprimés dans le fuseau local du serveur.
INSERT INTO disponibilites_garage (
  date_disponibilite,
  heure_debut,
  heure_fin,
  actif
)
SELECT
  jour::date,
  creneaux.heure,
  (creneaux.heure + INTERVAL '1 hour')::time,
  TRUE
FROM generate_series(
  CURRENT_DATE::timestamp,
  (CURRENT_DATE + 13)::timestamp,
  INTERVAL '1 day'
) AS jour
CROSS JOIN (
  VALUES
    (TIME '08:00'),
    (TIME '09:00'),
    (TIME '10:00'),
    (TIME '11:00'),
    (TIME '14:00'),
    (TIME '15:00'),
    (TIME '16:00'),
    (TIME '17:00')
) AS creneaux(heure)
WHERE EXTRACT(DOW FROM jour) <> 0
  AND NOT EXISTS (
    SELECT 1
    FROM disponibilites_garage d
    WHERE d.date_disponibilite = jour::date
      AND d.heure_debut = creneaux.heure
  );
