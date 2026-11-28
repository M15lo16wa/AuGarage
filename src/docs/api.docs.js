/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Vérifier que l'API répond
 *     security: []
 *     responses:
 *       200:
 *         description: API opérationnelle
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *
 * /api/auth/register:
 *   post:
 *     tags: [Authentification]
 *     summary: Créer un compte client
 *     description: Le rôle CLIENT est attribué automatiquement; le rôle fourni par le client n'est pas accepté.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Compte créé et jeton émis
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Données d'inscription invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       409:
 *         description: Adresse e-mail déjà utilisée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 * /api/auth/register-responsable:
 *   post:
 *     tags: [Authentification]
 *     summary: Créer un compte responsable
 *     description: Réservé à un compte RESPONSABLE connecté. Le rôle est attribué par le serveur.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Compte responsable créé et jeton émis
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Données d'inscription invalides
 *       401:
 *         description: Jeton absent, invalide ou compte désactivé
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       409:
 *         description: Adresse e-mail déjà utilisée
 *
 * /api/auth/login:
 *   post:
 *     tags: [Authentification]
 *     summary: Ouvrir une session
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Connexion réussie
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Données de connexion invalides
 *       401:
 *         description: Identifiants invalides
 *
 * /api/auth/me:
 *   get:
 *     tags: [Authentification]
 *     summary: Obtenir le compte connecté
 *     responses:
 *       200:
 *         description: Compte courant
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Jeton absent, invalide ou compte désactivé
 *   patch:
 *     tags: [Authentification]
 *     summary: Mettre à jour le profil du compte connecté
 *     description: Les champs nom, prenom, email et telephone sont optionnels ; au moins un doit être fourni.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nom:
 *                 type: string
 *                 maxLength: 100
 *               prenom:
 *                 type: string
 *                 maxLength: 100
 *               email:
 *                 type: string
 *                 format: email
 *               telephone:
 *                 type: string
 *                 maxLength: 25
 *                 nullable: true
 *     responses:
 *       200:
 *         description: Compte mis à jour
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Jeton absent, invalide ou compte désactivé
 *       409:
 *         description: Adresse e-mail déjà utilisée
 *
 * /api/auth/users/{id}/status:
 *   patch:
 *     tags: [Authentification]
 *     summary: Activer ou désactiver un compte utilisateur
 *     description: Réservé au rôle RESPONSABLE. Définissez actif à true pour activer le compte, ou à false pour le désactiver.
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [actif]
 *             properties:
 *               actif:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Statut du compte modifié
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Identifiant ou statut invalide
 *       401:
 *         description: Jeton absent, invalide ou compte désactivé
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       404:
 *         description: Compte utilisateur introuvable
 *
 * /api/auth/users/{id}:
 *   delete:
 *     tags: [Authentification]
 *     summary: Supprimer un compte utilisateur
 *     description: Réservé au rôle RESPONSABLE. La suppression est refusée si des véhicules, rendez-vous ou entrées d’historique sont rattachés au compte.
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Compte utilisateur supprimé
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Compte utilisateur supprimé.
 *       400:
 *         description: Identifiant invalide
 *       401:
 *         description: Jeton absent, invalide ou compte désactivé
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       404:
 *         description: Compte utilisateur introuvable
 *       409:
 *         description: Compte lié à des données qui doivent être conservées
 *
 * /api/auth/logout:
 *   post:
 *     tags: [Authentification]
 *     summary: Déconnecter le compte courant
 *     description: Le jeton JWT reste valide jusqu'à son expiration. Le client doit le supprimer de son stockage après cet appel.
 *     responses:
 *       200:
 *         description: Déconnexion confirmée côté client
 *       401:
 *         description: Jeton absent, invalide ou compte désactivé
 *
 * /api/prestations:
 *   get:
 *     tags: [Prestations]
 *     summary: Lister les prestations actives
 *     security: []
 *     responses:
 *       200:
 *         description: Liste des prestations
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PrestationList'
 *   post:
 *     tags: [Prestations]
 *     summary: Créer une prestation
 *     description: Réservé au rôle RESPONSABLE.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PrestationInput'
 *     responses:
 *       201:
 *         description: Prestation créée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PrestationResult'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *
 * /api/prestations/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/Id'
 *   get:
 *     tags: [Prestations]
 *     summary: Obtenir une prestation active
 *     security: []
 *     responses:
 *       200:
 *         description: Prestation trouvée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PrestationResult'
 *       404:
 *         description: Prestation introuvable
 *   patch:
 *     tags: [Prestations]
 *     summary: Modifier une prestation
 *     description: Réservé au rôle RESPONSABLE. Seuls les champs fournis sont modifiés.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PrestationUpdate'
 *     responses:
 *       200:
 *         description: Prestation modifiée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PrestationResult'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       404:
 *         description: Prestation introuvable
 *   delete:
 *     tags: [Prestations]
 *     summary: Supprimer une prestation
 *     description: Réservé au rôle RESPONSABLE. La suppression échoue si la prestation est déjà utilisée.
 *     responses:
 *       204:
 *         description: Prestation supprimée
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       404:
 *         description: Prestation introuvable
 *       409:
 *         description: Prestation liée à des rendez-vous
 *
 * /api/disponibilites:
 *   get:
 *     tags: [Disponibilités]
 *     summary: Lister les créneaux actifs
 *     security: []
 *     parameters:
 *       - name: date
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrer les créneaux par date (AAAA-MM-JJ).
 *     responses:
 *       200:
 *         description: Liste des créneaux
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisponibiliteList'
 *       400:
 *         description: Date invalide
 *   post:
 *     tags: [Disponibilités]
 *     summary: Créer un ou plusieurs créneaux
 *     description: Réservé au rôle RESPONSABLE. Une plage de plusieurs heures est découpée en créneaux consécutifs d’une heure, jusqu’à 23:00.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DisponibiliteInput'
 *     responses:
 *       201:
 *         description: Un ou plusieurs créneaux créés
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/DisponibiliteResult'
 *                 - $ref: '#/components/schemas/DisponibiliteList'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       409:
 *         description: Créneau déjà existant
 *
 * /api/disponibilites/semaine:
 *   get:
 *     tags: [Disponibilités]
 *     summary: Horaire d'ouverture hebdomadaire
 *     security: []
 *     responses:
 *       200:
 *         description: Les sept jours de la semaine
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 jours:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       jour_semaine:
 *                         type: integer
 *                         minimum: 0
 *                         maximum: 6
 *                       actif:
 *                         type: boolean
 *                       creneaux:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             heure_debut:
 *                               type: string
 *                               example: '08:00'
 *                             heure_fin:
 *                               type: string
 *                               example: '12:00'
 *   put:
 *     tags: [Disponibilités]
 *     summary: Remplacer l'horaire hebdomadaire
 *     description: Réservé au rôle RESPONSABLE. Les sept jours sont requis. Les créneaux concrets sont régénérés pour les prochains jours.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [jours]
 *             properties:
 *               jours:
 *                 type: array
 *                 minItems: 7
 *                 maxItems: 7
 *                 items:
 *                   type: object
 *                   required: [jour_semaine, actif, creneaux]
 *                   properties:
 *                     jour_semaine:
 *                       type: integer
 *                       minimum: 0
 *                       maximum: 6
 *                     actif:
 *                       type: boolean
 *                     creneaux:
 *                       type: array
 *                       items:
 *                         type: object
 *                         required: [heure_debut, heure_fin]
 *                         properties:
 *                           heure_debut:
 *                             type: string
 *                             example: '08:00'
 *                           heure_fin:
 *                             type: string
 *                             example: '12:00'
 *     responses:
 *       200:
 *         description: Horaire mis à jour
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *
 * /api/disponibilites/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/Id'
 *   get:
 *     tags: [Disponibilités]
 *     summary: Obtenir un créneau actif
 *     security: []
 *     responses:
 *       200:
 *         description: Créneau trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisponibiliteResult'
 *       404:
 *         description: Créneau introuvable
 *   patch:
 *     tags: [Disponibilités]
 *     summary: Modifier un créneau
 *     description: Réservé au rôle RESPONSABLE.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date_disponibilite:
 *                 type: string
 *                 format: date
 *               heure_debut:
 *                 type: string
 *                 example: '09:00'
 *               heure_fin:
 *                 type: string
 *                 example: '10:00'
 *               actif:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Créneau modifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DisponibiliteResult'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       404:
 *         description: Créneau introuvable
 *   delete:
 *     tags: [Disponibilités]
 *     summary: Supprimer un créneau
 *     description: Réservé au rôle RESPONSABLE. La suppression échoue si le créneau est lié à un rendez-vous.
 *     responses:
 *       204:
 *         description: Créneau supprimé
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       404:
 *         description: Créneau introuvable
 *       409:
 *         description: Créneau lié à des rendez-vous
 *
 * /api/vehicules:
 *   get:
 *     tags: [Véhicules]
 *     summary: Lister les véhicules du client connecté
 *     responses:
 *       200:
 *         description: Liste des véhicules personnels
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VehiculeList'
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle CLIENT requis
 *   post:
 *     tags: [Véhicules]
 *     summary: Ajouter un véhicule au compte connecté
 *     description: Réservé au rôle CLIENT. Le propriétaire est déduit du jeton.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VehiculeInput'
 *     responses:
 *       201:
 *         description: Véhicule créé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VehiculeResult'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle CLIENT requis
 *
 * /api/vehicules/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/Id'
 *   get:
 *     tags: [Véhicules]
 *     summary: Obtenir un véhicule appartenant au client connecté
 *     responses:
 *       200:
 *         description: Véhicule trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VehiculeResult'
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle CLIENT requis
 *       404:
 *         description: Véhicule introuvable
 *   patch:
 *     tags: [Véhicules]
 *     summary: Modifier un véhicule personnel
 *     description: Réservé au rôle CLIENT; seuls les champs fournis sont modifiés.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VehiculeUpdate'
 *     responses:
 *       200:
 *         description: Véhicule modifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/VehiculeResult'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle CLIENT requis
 *       404:
 *         description: Véhicule introuvable
 *   delete:
 *     tags: [Véhicules]
 *     summary: Supprimer un véhicule personnel
 *     responses:
 *       204:
 *         description: Véhicule supprimé
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle CLIENT requis
 *       404:
 *         description: Véhicule introuvable
 *       409:
 *         description: Véhicule lié à un rendez-vous
 *
 * /api/rendez-vous:
 *   get:
 *     tags: [Rendez-vous]
 *     summary: Lister les rendez-vous
 *     description: Un CLIENT ne voit que ses rendez-vous; un RESPONSABLE les voit tous.
 *     responses:
 *       200:
 *         description: Liste des rendez-vous
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RendezVousList'
 *       401:
 *         description: Authentification requise
 *   post:
 *     tags: [Rendez-vous]
 *     summary: Demander un rendez-vous
 *     description: Réservé aux rôles CLIENT et RESPONSABLE. Envoyez les identifiants numériques du véhicule, de la prestation et du créneau, pas leurs noms. Un responsable peut programmer un rendez-vous avec un véhicule déjà enregistré; le rendez-vous reste rattaché au propriétaire du véhicule. Le prix et la durée sont copiés depuis la prestation active.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateRendezVousRequest'
 *     responses:
 *       201:
 *         description: Demande créée au statut EN_ATTENTE
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RendezVousResult'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle CLIENT ou RESPONSABLE requis
 *       404:
 *         description: Véhicule, prestation ou créneau introuvable
 *       409:
 *         description: Créneau déjà réservé
 *
 * /api/rendez-vous/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/Id'
 *   get:
 *     tags: [Rendez-vous]
 *     summary: Obtenir un rendez-vous
 *     description: Un CLIENT ne peut consulter que ses rendez-vous.
 *     responses:
 *       200:
 *         description: Rendez-vous trouvé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RendezVousResult'
 *       401:
 *         description: Authentification requise
 *       404:
 *         description: Rendez-vous introuvable
 *
 * /api/rendez-vous/{id}/status:
 *   patch:
 *     tags: [Rendez-vous]
 *     summary: Changer le statut d'un rendez-vous
 *     description: Réservé au rôle RESPONSABLE. Une transition de statut autorisée est requise; un motif est obligatoire pour REFUSE.
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangeRendezVousStatusRequest'
 *     responses:
 *       200:
 *         description: Statut modifié; historique et notification créés
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RendezVousResult'
 *       400:
 *         description: Données invalides
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle RESPONSABLE requis
 *       404:
 *         description: Rendez-vous introuvable
 *       409:
 *         description: Transition de statut impossible
 *
 * /api/rendez-vous/{id}/cancel:
 *   patch:
 *     tags: [Rendez-vous]
 *     summary: Annuler son rendez-vous
 *     description: Réservé au rôle CLIENT et au propriétaire du rendez-vous. Le corps est facultatif.
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               commentaire:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 2000
 *     responses:
 *       200:
 *         description: Rendez-vous annulé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RendezVousResult'
 *       401:
 *         description: Authentification requise
 *       403:
 *         description: Rôle CLIENT requis
 *       404:
 *         description: Rendez-vous introuvable
 *       409:
 *         description: Rendez-vous non annulable
 *
 * /api/notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: Lister les notifications du compte connecté
 *     responses:
 *       200:
 *         description: Notifications personnelles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 notifications:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Notification'
 *       401:
 *         description: Authentification requise
 *
 * /api/notifications/read-all:
 *   patch:
 *     tags: [Notifications]
 *     summary: Marquer toutes ses notifications comme lues
 *     responses:
 *       200:
 *         description: Nombre de notifications mises à jour
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 updatedCount:
 *                   type: integer
 *       401:
 *         description: Authentification requise
 *
 * /api/notifications/{id}/read:
 *   patch:
 *     tags: [Notifications]
 *     summary: Marquer une notification personnelle comme lue
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200:
 *         description: Notification marquée comme lue
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 notification:
 *                   $ref: '#/components/schemas/Notification'
 *       401:
 *         description: Authentification requise
 *       404:
 *         description: Notification introuvable
 */
