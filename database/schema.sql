-- =====================================================================
-- AuGarage - Schéma de référence complet
-- Ce fichier documente l'état cible de la base. Les évolutions doivent
-- passer par database/migrations/ et npm run db:migrate.
-- =====================================================================
-- =====================================================================
-- AuGarage - Migration initiale
-- Base : PostgreSQL
-- Toutes les dates/heures de crÃ©neaux sont exprimÃ©es dans le fuseau local
-- du serveur (colonnes DATE et TIME WITHOUT TIME ZONE).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE role_utilisateur AS ENUM ('CLIENT', 'RESPONSABLE');

CREATE TYPE statut_rendez_vous AS ENUM (
  'EN_ATTENTE',
  'CONFIRME',
  'REFUSE',
  'ANNULE',
  'TERMINE'
);

CREATE TYPE type_notification AS ENUM (
  'GENERAL',
  'NOUVELLE_DEMANDE',
  'RENDEZ_VOUS_CONFIRME',
  'RENDEZ_VOUS_REFUSE',
  'RENDEZ_VOUS_ANNULE',
  'RENDEZ_VOUS_TERMINE'
);

-- ---------------------------------------------------------------------
-- Utilisateurs
-- ---------------------------------------------------------------------
CREATE TABLE utilisateurs (
  id_utilisateur BIGSERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  telephone VARCHAR(25),
  mot_de_passe VARCHAR(255) NOT NULL,
  role role_utilisateur NOT NULL DEFAULT 'CLIENT',
  date_creation TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT chk_utilisateurs_nom_non_vide CHECK (btrim(nom) <> ''),
  CONSTRAINT chk_utilisateurs_prenom_non_vide CHECK (btrim(prenom) <> ''),
  CONSTRAINT chk_utilisateurs_email_non_vide CHECK (btrim(email) <> ''),
  CONSTRAINT chk_utilisateurs_telephone_non_vide CHECK (
    telephone IS NULL OR btrim(telephone) <> ''
  )
);

-- UnicitÃ© de l'email sans distinction de casse.
CREATE UNIQUE INDEX uq_utilisateurs_email_ci
  ON utilisateurs (lower(email));
CREATE INDEX idx_utilisateurs_role_actif
  ON utilisateurs (role, actif);

-- ---------------------------------------------------------------------
-- Services (prestations du garage)
-- ---------------------------------------------------------------------
CREATE TABLE services (
  id_service BIGSERIAL PRIMARY KEY,
  nom VARCHAR(150) NOT NULL,
  description TEXT,
  prix NUMERIC(10, 2) NOT NULL,
  duree_estimee INTEGER NOT NULL,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  date_creation TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_services_nom_non_vide CHECK (btrim(nom) <> ''),
  CONSTRAINT chk_services_prix_positif CHECK (prix > 0),
  CONSTRAINT chk_services_duree CHECK (duree_estimee BETWEEN 1 AND 60)
);

CREATE INDEX idx_services_actif ON services (actif);

-- ---------------------------------------------------------------------
-- VÃ©hicules
-- ---------------------------------------------------------------------
CREATE TABLE vehicules (
  id_vehicule BIGSERIAL PRIMARY KEY,
  marque VARCHAR(100) NOT NULL,
  modele VARCHAR(100) NOT NULL,
  immatriculation VARCHAR(30) NOT NULL,
  annee SMALLINT,
  utilisateur_id BIGINT NOT NULL,
  CONSTRAINT fk_vehicules_utilisateur
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id_utilisateur)
    ON DELETE RESTRICT,
  CONSTRAINT chk_vehicules_marque_non_vide CHECK (btrim(marque) <> ''),
  CONSTRAINT chk_vehicules_modele_non_vide CHECK (btrim(modele) <> ''),
  CONSTRAINT chk_vehicules_immatriculation_non_vide CHECK (btrim(immatriculation) <> ''),
  CONSTRAINT chk_vehicules_annee CHECK (annee IS NULL OR annee BETWEEN 1900 AND 2100)
);

-- UnicitÃ© de l'immatriculation sans distinction de casse.
CREATE UNIQUE INDEX uq_vehicules_immatriculation_ci
  ON vehicules (upper(immatriculation));
CREATE INDEX idx_vehicules_utilisateur ON vehicules (utilisateur_id);

-- ---------------------------------------------------------------------
-- DisponibilitÃ©s du garage
-- Chaque crÃ©neau dure exactement une heure et ne peut pas en chevaucher
-- un autre. L'extension btree_gist permet la contrainte d'exclusion.
-- ---------------------------------------------------------------------
CREATE TABLE disponibilites_garage (
  id_disponibilite BIGSERIAL PRIMARY KEY,
  date_disponibilite DATE NOT NULL,
  heure_debut TIME(0) WITHOUT TIME ZONE NOT NULL,
  heure_fin TIME(0) WITHOUT TIME ZONE NOT NULL,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT chk_disponibilites_ordre CHECK (heure_fin > heure_debut),
  CONSTRAINT chk_disponibilites_duree_une_heure CHECK (
    heure_fin = heure_debut + INTERVAL '1 hour'
  ),
  CONSTRAINT chk_disponibilites_debut_max CHECK (heure_debut <= TIME '23:00'),
  CONSTRAINT ex_disponibilites_sans_chevauchement EXCLUDE USING gist (
    date_disponibilite WITH =,
    tsrange(
      date_disponibilite + heure_debut,
      date_disponibilite + heure_fin
    ) WITH &&
  )
);

CREATE INDEX idx_disponibilites_date
  ON disponibilites_garage (date_disponibilite);
CREATE INDEX idx_disponibilites_date_actif
  ON disponibilites_garage (date_disponibilite, actif);

-- ---------------------------------------------------------------------
-- Rendez-vous
-- Le prix et la durÃ©e sont des instantanÃ©s pris au moment de la demande.
-- ---------------------------------------------------------------------
CREATE TABLE rendez_vous (
  id_rendez_vous BIGSERIAL PRIMARY KEY,
  date_demande TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  statut statut_rendez_vous NOT NULL DEFAULT 'EN_ATTENTE',
  commentaire TEXT,
  motif_refus TEXT,
  prix_reservation NUMERIC(10, 2) NOT NULL,
  duree_reservation INTEGER NOT NULL,
  utilisateur_id BIGINT NOT NULL,
  vehicule_id BIGINT NOT NULL,
  service_id BIGINT NOT NULL,
  disponibilite_id BIGINT NOT NULL,
  CONSTRAINT fk_rendez_vous_utilisateur
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id_utilisateur)
    ON DELETE RESTRICT,
  CONSTRAINT fk_rendez_vous_vehicule
    FOREIGN KEY (vehicule_id) REFERENCES vehicules (id_vehicule)
    ON DELETE RESTRICT,
  CONSTRAINT fk_rendez_vous_service
    FOREIGN KEY (service_id) REFERENCES services (id_service)
    ON DELETE RESTRICT,
  CONSTRAINT fk_rendez_vous_disponibilite
    FOREIGN KEY (disponibilite_id) REFERENCES disponibilites_garage (id_disponibilite)
    ON DELETE RESTRICT,
  CONSTRAINT chk_rendez_vous_prix CHECK (prix_reservation >= 0),
  CONSTRAINT chk_rendez_vous_duree CHECK (duree_reservation BETWEEN 1 AND 60),
  CONSTRAINT chk_rendez_vous_motif_refus CHECK (
    statut <> 'REFUSE'
    OR (motif_refus IS NOT NULL AND btrim(motif_refus) <> '')
  ),
  CONSTRAINT chk_rendez_vous_commentaire CHECK (
    commentaire IS NULL OR char_length(commentaire) <= 2000
  ),
  CONSTRAINT chk_rendez_vous_motif_longueur CHECK (
    motif_refus IS NULL OR char_length(motif_refus) <= 1000
  )
);

-- Un crÃ©neau ne peut Ãªtre occupÃ© que par un seul rendez-vous actif.
CREATE UNIQUE INDEX uq_rdv_creneau_occupe
  ON rendez_vous (disponibilite_id)
  WHERE statut IN ('EN_ATTENTE', 'CONFIRME');

CREATE INDEX idx_rendez_vous_statut ON rendez_vous (statut);
CREATE INDEX idx_rendez_vous_utilisateur ON rendez_vous (utilisateur_id);
CREATE INDEX idx_rendez_vous_vehicule ON rendez_vous (vehicule_id);
CREATE INDEX idx_rendez_vous_service ON rendez_vous (service_id);
CREATE INDEX idx_rendez_vous_disponibilite ON rendez_vous (disponibilite_id);
CREATE INDEX idx_rendez_vous_date_demande ON rendez_vous (date_demande DESC);

-- ---------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------
CREATE TABLE notifications (
  id_notification BIGSERIAL PRIMARY KEY,
  titre VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  type type_notification NOT NULL DEFAULT 'GENERAL',
  lu BOOLEAN NOT NULL DEFAULT FALSE,
  date_creation TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  utilisateur_id BIGINT NOT NULL,
  rendez_vous_id BIGINT,
  CONSTRAINT fk_notifications_utilisateur
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id_utilisateur)
    ON DELETE CASCADE,
  CONSTRAINT fk_notifications_rendez_vous
    FOREIGN KEY (rendez_vous_id) REFERENCES rendez_vous (id_rendez_vous)
    ON DELETE SET NULL,
  CONSTRAINT chk_notifications_titre_non_vide CHECK (btrim(titre) <> ''),
  CONSTRAINT chk_notifications_message_non_vide CHECK (btrim(message) <> '')
);

CREATE INDEX idx_notifications_utilisateur_lu
  ON notifications (utilisateur_id, lu);
CREATE INDEX idx_notifications_utilisateur_date
  ON notifications (utilisateur_id, date_creation DESC);

-- ---------------------------------------------------------------------
-- Historique des rendez-vous
-- ---------------------------------------------------------------------
CREATE TABLE historique_rendez_vous (
  id_historique BIGSERIAL PRIMARY KEY,
  ancien_statut statut_rendez_vous,
  nouveau_statut statut_rendez_vous NOT NULL,
  commentaire TEXT,
  date_modification TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  rendez_vous_id BIGINT NOT NULL,
  utilisateur_id BIGINT NOT NULL,
  CONSTRAINT fk_historique_rendez_vous
    FOREIGN KEY (rendez_vous_id) REFERENCES rendez_vous (id_rendez_vous)
    ON DELETE RESTRICT,
  CONSTRAINT fk_historique_utilisateur
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs (id_utilisateur)
    ON DELETE RESTRICT,
  CONSTRAINT chk_historique_commentaire CHECK (
    commentaire IS NULL OR char_length(commentaire) <= 2000
  )
);

CREATE INDEX idx_historique_rendez_vous
  ON historique_rendez_vous (rendez_vous_id, date_modification DESC);
CREATE INDEX idx_historique_utilisateur
  ON historique_rendez_vous (utilisateur_id);

