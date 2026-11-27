CREATE TABLE "utilisateurs"(
    "id_utilisateur" bigserial NOT NULL,
    "nom" VARCHAR(100) NOT NULL,
    "prenom" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "mot_de_passe" VARCHAR(255) NOT NULL,
    "role" INTEGER NOT NULL DEFAULT 'CLIENT',
    "date_creation" TIMESTAMP(0) WITH
        TIME zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "actif" BOOLEAN NOT NULL DEFAULT TRUE
);
ALTER TABLE
    "utilisateurs" ADD PRIMARY KEY("id_utilisateur");
ALTER TABLE
    "utilisateurs" ADD CONSTRAINT "utilisateurs_email_unique" UNIQUE("email");
CREATE TABLE "services"(
    "id_service" bigserial NOT NULL,
    "nom" VARCHAR(150) NOT NULL,
    "description" TEXT NULL,
    "prix" DECIMAL(10, 2) NOT NULL,
    "duree_estimee" INTEGER NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT TRUE,
    "date_creation" TIMESTAMP(0) WITH
        TIME zone NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE
    "services" ADD PRIMARY KEY("id_service");
CREATE TABLE "vehicules"(
    "id_vehicule" bigserial NOT NULL,
    "marque" VARCHAR(100) NOT NULL,
    "modele" VARCHAR(100) NOT NULL,
    "immatriculation" VARCHAR(30) NOT NULL,
    "annee" SMALLINT NULL,
    "utilisateur_id" BIGINT NOT NULL
);
ALTER TABLE
    "vehicules" ADD PRIMARY KEY("id_vehicule");
ALTER TABLE
    "vehicules" ADD CONSTRAINT "vehicules_immatriculation_unique" UNIQUE("immatriculation");
CREATE TABLE "disponibilites_garage"(
    "id_disponibilite" bigserial NOT NULL,
    "date_disponibilite" DATE NOT NULL,
    "heure_debut" TIME(0) WITHOUT TIME ZONE NOT NULL,
    "heure_fin" TIME(0) WITHOUT TIME ZONE NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT TRUE
);
ALTER TABLE
    "disponibilites_garage" ADD CONSTRAINT "disponibilites_garage_date_disponibilite_heure_debut_unique" UNIQUE(
        "date_disponibilite",
        "heure_debut"
    );
ALTER TABLE
    "disponibilites_garage" ADD PRIMARY KEY("id_disponibilite");
CREATE INDEX "disponibilites_garage_date_disponibilite_index" ON
    "disponibilites_garage"("date_disponibilite");
CREATE TABLE "rendez_vous"(
    "id_rendez_vous" bigserial NOT NULL,
    "date_demande" TIMESTAMP(0) WITH
        TIME zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "statut" INTEGER NOT NULL DEFAULT 'EN_ATTENTE',
        "prix_reservation" DECIMAL(10, 2) NOT NULL,
        "duree_reservation" INTEGER NOT NULL,
        "utilisateur_id" BIGINT NOT NULL,
        "vehicule_id" BIGINT NOT NULL,
        "service_id" BIGINT NOT NULL,
        "disponibilite_id" BIGINT NOT NULL
);
ALTER TABLE
    "rendez_vous" ADD CONSTRAINT "rendez_vous_disponibilite_id_statut_unique" UNIQUE("disponibilite_id", "statut");
ALTER TABLE
    "rendez_vous" ADD PRIMARY KEY("id_rendez_vous");
CREATE INDEX "rendez_vous_statut_index" ON
    "rendez_vous"("statut");
CREATE INDEX "rendez_vous_utilisateur_id_index" ON
    "rendez_vous"("utilisateur_id");
CREATE INDEX "rendez_vous_vehicule_id_index" ON
    "rendez_vous"("vehicule_id");
CREATE INDEX "rendez_vous_service_id_index" ON
    "rendez_vous"("service_id");
CREATE INDEX "rendez_vous_disponibilite_id_index" ON
    "rendez_vous"("disponibilite_id");
CREATE TABLE "notifications"(
    "id_notification" bigserial NOT NULL,
    "titre" VARCHAR(150) NOT NULL,
    "message" TEXT NOT NULL,
    "type" INTEGER NOT NULL DEFAULT 'GENERAL',
    "lu" BOOLEAN NOT NULL,
    "date_creation" TIMESTAMP(0) WITH
        TIME zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "utilisateur_id" BIGINT NOT NULL,
        "rendez_vous_id" BIGINT NULL
);
CREATE INDEX "notifications_utilisateur_id_lu_index" ON
    "notifications"("utilisateur_id", "lu");
ALTER TABLE
    "notifications" ADD PRIMARY KEY("id_notification");
CREATE TABLE "historique_rendez_vous"(
    "id_historique" bigserial NOT NULL,
    "ancien_statut" INTEGER NULL,
    "nouveau_statut" INTEGER NOT NULL,
    "rendez_vous_id" BIGINT NOT NULL,
    "utilisateur_id" BIGINT NOT NULL
);
ALTER TABLE
    "historique_rendez_vous" ADD PRIMARY KEY("id_historique");
CREATE INDEX "historique_rendez_vous_rendez_vous_id_index" ON
    "historique_rendez_vous"("rendez_vous_id");
ALTER TABLE
    "rendez_vous" ADD CONSTRAINT "rendez_vous_disponibilite_id_foreign" FOREIGN KEY("disponibilite_id") REFERENCES "disponibilites_garage"("id_disponibilite");
ALTER TABLE
    "notifications" ADD CONSTRAINT "notifications_rendez_vous_id_foreign" FOREIGN KEY("rendez_vous_id") REFERENCES "rendez_vous"("id_rendez_vous");
ALTER TABLE
    "vehicules" ADD CONSTRAINT "vehicules_utilisateur_id_foreign" FOREIGN KEY("utilisateur_id") REFERENCES "utilisateurs"("id_utilisateur");
ALTER TABLE
    "historique_rendez_vous" ADD CONSTRAINT "historique_rendez_vous_utilisateur_id_foreign" FOREIGN KEY("utilisateur_id") REFERENCES "utilisateurs"("id_utilisateur");
ALTER TABLE
    "rendez_vous" ADD CONSTRAINT "rendez_vous_service_id_foreign" FOREIGN KEY("service_id") REFERENCES "services"("id_service");
ALTER TABLE
    "rendez_vous" ADD CONSTRAINT "rendez_vous_utilisateur_id_foreign" FOREIGN KEY("utilisateur_id") REFERENCES "utilisateurs"("id_utilisateur");
ALTER TABLE
    "notifications" ADD CONSTRAINT "notifications_utilisateur_id_foreign" FOREIGN KEY("utilisateur_id") REFERENCES "utilisateurs"("id_utilisateur");
ALTER TABLE
    "historique_rendez_vous" ADD CONSTRAINT "historique_rendez_vous_rendez_vous_id_foreign" FOREIGN KEY("rendez_vous_id") REFERENCES "rendez_vous"("id_rendez_vous");
ALTER TABLE
    "rendez_vous" ADD CONSTRAINT "rendez_vous_vehicule_id_foreign" FOREIGN KEY("vehicule_id") REFERENCES "vehicules"("id_vehicule");