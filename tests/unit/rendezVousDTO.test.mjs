import { describe, expect, it } from 'vitest';
import rendezVousDTO from '../../src/DTO/rendezVousDTO.js';

describe('rendez-vous creation identifiers', () => {
    it('rejects vehicle and service names where database IDs are required', () => {
        const validation = rendezVousDTO.validateCreate({
            vehicule_id: 'Nissan corola',
            service_id: 'vidange & filtres',
            disponibilite_id: '8'
        });

        expect(validation.errors.map(({ field }) => field)).toEqual([
            'vehicule_id',
            'service_id'
        ]);
        expect(validation.errors[0].message).toContain('id_vehicule numérique attendu');
        expect(validation.errors[1].message).toContain('id_service numérique attendu');
    });

    it('accepts numeric IDs for the vehicle, service, and availability', () => {
        const validation = rendezVousDTO.validateCreate({
            vehicule_id: '12',
            service_id: '3',
            disponibilite_id: '8'
        });

        expect(validation.errors).toEqual([]);
        expect(validation.data).toEqual({
            vehicule_id: '12',
            service_id: '3',
            disponibilite_id: '8',
            commentaire: null
        });
    });
});
