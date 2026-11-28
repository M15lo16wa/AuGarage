-- =====================================================================
-- AuGarage - Horaire d'ouverture hebdomadaire
-- Les créneaux concrets de disponibilites_garage sont générés à partir
-- de ces plages par l'API.
-- =====================================================================

CREATE TABLE IF NOT EXISTS disponibilites_hebdomadaires (
    id_disponibilite_hebdomadaire BIGSERIAL PRIMARY KEY,
    jour_semaine SMALLINT NOT NULL CHECK (jour_semaine BETWEEN 0 AND 6),
    heure_debut TIME NOT NULL,
    heure_fin TIME NOT NULL,
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT disponibilites_hebdomadaires_jour_heure_unique
        UNIQUE (jour_semaine, heure_debut),
    CONSTRAINT disponibilites_hebdomadaires_heures_valides
        CHECK (heure_fin > heure_debut)
);

CREATE INDEX IF NOT EXISTS disponibilites_hebdomadaires_jour_idx
    ON disponibilites_hebdomadaires (jour_semaine);
