const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const swaggerSpec = swaggerJsdoc({
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'AuGarage API',
            version: '1.0.0',
            description: 'API de gestion des prestations, véhicules et rendez-vous du garage.'
        },
        servers: [
            {
                url: '/',
                description: 'Serveur courant'
            }
        ],
        tags: [
            { name: 'Health', description: 'État du service' },
            { name: 'Authentification', description: 'Inscription et connexion' },
            { name: 'Prestations', description: 'Prestations du garage' },
            { name: 'Disponibilités', description: 'Créneaux disponibles du garage' },
            { name: 'Véhicules', description: 'Véhicules du client connecté' },
            { name: 'Rendez-vous', description: 'Demandes et suivi des rendez-vous' },
            { name: 'Notifications', description: 'Notifications du compte connecté' }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },
            parameters: {
                Id: {
                    name: 'id',
                    in: 'path',
                    required: true,
                    schema: {
                        type: 'string',
                        pattern: '^[1-9][0-9]*$'
                    }
                }
            },
            schemas: {
                Error: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' }
                    },
                    required: ['message']
                },
                ValidationError: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' },
                        errors: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    field: { type: 'string' },
                                    message: { type: 'string' }
                                },
                                required: ['field', 'message']
                            }
                        }
                    },
                    required: ['message', 'errors']
                },
                User: {
                    type: 'object',
                    properties: {
                        id_utilisateur: { type: 'string', example: '12' },
                        nom: { type: 'string', example: 'Martin' },
                        prenom: { type: 'string', example: 'Alex' },
                        email: { type: 'string', format: 'email', example: 'alex@example.com' },
                        role: { type: 'string', enum: ['CLIENT', 'RESPONSABLE'] },
                        actif: { type: 'boolean', example: true }
                    }
                },
                RegisterRequest: {
                    type: 'object',
                    required: ['nom', 'prenom', 'email', 'mot_de_passe', 'confirmation_mot_de_passe'],
                    properties: {
                        nom: { type: 'string', maxLength: 100 },
                        prenom: { type: 'string', maxLength: 100 },
                        email: { type: 'string', format: 'email', maxLength: 255 },
                        mot_de_passe: { type: 'string', minLength: 8, maxLength: 72 },
                        confirmation_mot_de_passe: { type: 'string', minLength: 8, maxLength: 72 }
                    }
                },
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'mot_de_passe'],
                    properties: {
                        email: { type: 'string', format: 'email' },
                        mot_de_passe: { type: 'string', minLength: 1, maxLength: 72 }
                    }
                },
                AuthResponse: {
                    type: 'object',
                    required: ['user', 'token'],
                    properties: {
                        user: { $ref: '#/components/schemas/User' },
                        token: { type: 'string', description: 'Jeton JWT à envoyer dans Authorization: Bearer <token>.' }
                    }
                },
                Prestation: {
                    type: 'object',
                    properties: {
                        id_service: { type: 'string', example: '4' },
                        nom: { type: 'string', maxLength: 150 },
                        description: { type: 'string', nullable: true },
                        prix: { type: 'string', example: '49.90' },
                        duree_estimee: { type: 'integer', minimum: 1, maximum: 60 },
                        actif: { type: 'boolean' }
                    }
                },
                PrestationInput: {
                    type: 'object',
                    required: ['nom', 'prix', 'duree_estimee'],
                    properties: {
                        nom: { type: 'string', maxLength: 150 },
                        description: { type: 'string', nullable: true },
                        prix: { type: 'number', minimum: 0.01, maximum: 99999999.99 },
                        duree_estimee: { type: 'integer', minimum: 1, maximum: 60 },
                        actif: { type: 'boolean' }
                    }
                },
                PrestationUpdate: {
                    type: 'object',
                    minProperties: 1,
                    properties: {
                        nom: { type: 'string', maxLength: 150 },
                        description: { type: 'string', nullable: true },
                        prix: { type: 'number', minimum: 0.01, maximum: 99999999.99 },
                        duree_estimee: { type: 'integer', minimum: 1, maximum: 60 },
                        actif: { type: 'boolean' }
                    }
                },
                Disponibilite: {
                    type: 'object',
                    properties: {
                        id_disponibilite: { type: 'string', example: '8' },
                        date_disponibilite: { type: 'string', format: 'date' },
                        heure_debut: { type: 'string', example: '09:00:00' },
                        heure_fin: { type: 'string', example: '10:00:00' },
                        actif: { type: 'boolean' }
                    }
                },
                DisponibiliteInput: {
                    type: 'object',
                    required: ['date_disponibilite', 'heure_debut', 'heure_fin'],
                    properties: {
                        date_disponibilite: { type: 'string', format: 'date' },
                        heure_debut: { type: 'string', example: '09:00' },
                        heure_fin: { type: 'string', example: '10:00' },
                        actif: { type: 'boolean' }
                    }
                },
                Vehicule: {
                    type: 'object',
                    properties: {
                        id_vehicule: { type: 'string', example: '5' },
                        marque: { type: 'string', maxLength: 100 },
                        modele: { type: 'string', maxLength: 100 },
                        immatriculation: { type: 'string', maxLength: 30 },
                        annee: { type: 'integer', nullable: true, minimum: 1900, maximum: 2100 }
                    }
                },
                VehiculeInput: {
                    type: 'object',
                    required: ['marque', 'modele', 'immatriculation'],
                    properties: {
                        marque: { type: 'string', maxLength: 100 },
                        modele: { type: 'string', maxLength: 100 },
                        immatriculation: { type: 'string', maxLength: 30 },
                        annee: { type: 'integer', nullable: true, minimum: 1900, maximum: 2100 }
                    }
                },
                VehiculeUpdate: {
                    type: 'object',
                    minProperties: 1,
                    properties: {
                        marque: { type: 'string', maxLength: 100 },
                        modele: { type: 'string', maxLength: 100 },
                        immatriculation: { type: 'string', maxLength: 30 },
                        annee: { type: 'integer', nullable: true, minimum: 1900, maximum: 2100 }
                    }
                },
                RendezVous: {
                    type: 'object',
                    properties: {
                        id_rendez_vous: { type: 'string', example: '18' },
                        date_demande: { type: 'string', format: 'date-time' },
                        statut: {
                            type: 'string',
                            enum: ['EN_ATTENTE', 'CONFIRME', 'REFUSE', 'ANNULE', 'TERMINE']
                        },
                        commentaire: { type: 'string', nullable: true },
                        motif_refus: { type: 'string', nullable: true },
                        prix_reservation: { type: 'string', example: '49.90' },
                        duree_reservation: { type: 'integer' },
                        utilisateur_id: { type: 'string' },
                        vehicule_id: { type: 'string' },
                        service_id: { type: 'string' },
                        disponibilite_id: { type: 'string' }
                    },
                    additionalProperties: true
                },
                CreateRendezVousRequest: {
                    type: 'object',
                    required: ['vehicule_id', 'service_id', 'disponibilite_id'],
                    properties: {
                        vehicule_id: {
                            oneOf: [{ type: 'string', example: '12' }, { type: 'integer', minimum: 1 }],
                            description: 'id_vehicule du véhicule (pas sa marque ni son modèle).'
                        },
                        service_id: {
                            oneOf: [{ type: 'string', example: '3' }, { type: 'integer', minimum: 1 }],
                            description: 'id_service de la prestation (pas son nom).'
                        },
                        disponibilite_id: {
                            oneOf: [{ type: 'string', example: '8' }, { type: 'integer', minimum: 1 }],
                            description: 'id_disponibilite du créneau choisi.'
                        },
                        commentaire: { type: 'string', nullable: true, maxLength: 2000 }
                    }
                },
                ChangeRendezVousStatusRequest: {
                    type: 'object',
                    required: ['statut'],
                    properties: {
                        statut: {
                            type: 'string',
                            enum: ['EN_ATTENTE', 'CONFIRME', 'REFUSE', 'ANNULE', 'TERMINE']
                        },
                        motif_refus: { type: 'string', maxLength: 1000 },
                        commentaire: { type: 'string', nullable: true, maxLength: 2000 }
                    }
                },
                Notification: {
                    type: 'object',
                    properties: {
                        id_notification: { type: 'string', example: '27' },
                        titre: { type: 'string' },
                        message: { type: 'string' },
                        type: {
                            type: 'string',
                            enum: [
                                'GENERAL',
                                'NOUVELLE_DEMANDE',
                                'RENDEZ_VOUS_CONFIRME',
                                'RENDEZ_VOUS_REFUSE',
                                'RENDEZ_VOUS_ANNULE',
                                'RENDEZ_VOUS_TERMINE'
                            ]
                        },
                        lu: { type: 'boolean' },
                        date_creation: { type: 'string', format: 'date-time' }
                    }
                },
                PrestationResult: {
                    type: 'object',
                    properties: {
                        prestation: { $ref: '#/components/schemas/Prestation' }
                    },
                    required: ['prestation']
                },
                PrestationList: {
                    type: 'object',
                    properties: {
                        prestations: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Prestation' }
                        }
                    },
                    required: ['prestations']
                },
                DisponibiliteResult: {
                    type: 'object',
                    properties: {
                        disponibilite: { $ref: '#/components/schemas/Disponibilite' }
                    },
                    required: ['disponibilite']
                },
                DisponibiliteList: {
                    type: 'object',
                    properties: {
                        disponibilites: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Disponibilite' }
                        }
                    },
                    required: ['disponibilites']
                },
                VehiculeResult: {
                    type: 'object',
                    properties: {
                        vehicule: { $ref: '#/components/schemas/Vehicule' }
                    },
                    required: ['vehicule']
                },
                VehiculeList: {
                    type: 'object',
                    properties: {
                        vehicules: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Vehicule' }
                        }
                    },
                    required: ['vehicules']
                },
                RendezVousResult: {
                    type: 'object',
                    properties: {
                        rendezVous: { $ref: '#/components/schemas/RendezVous' }
                    },
                    required: ['rendezVous']
                },
                RendezVousList: {
                    type: 'object',
                    properties: {
                        rendezVous: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/RendezVous' }
                        }
                    },
                    required: ['rendezVous']
                }
            }
        },
        security: [{ bearerAuth: [] }]
    },
    apis: [path.resolve(__dirname, '../docs/api.docs.js')]
});

module.exports = swaggerSpec;
