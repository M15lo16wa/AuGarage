import { describe, expect, it } from 'vitest';
import rendezVousService from '../../src/services/rendezVousService.js';

describe('rendez-vous vehicle access', () => {
    it('limits clients to their own vehicles', () => {
        expect(rendezVousService.buildVehicleLookup(
            { id: '12', role: 'CLIENT' },
            '34'
        )).toEqual({
            id_vehicule: '34',
            utilisateur_id: '12'
        });
    });

    it('lets responsables select an existing client vehicle', () => {
        expect(rendezVousService.buildVehicleLookup(
            { id: '56', role: 'RESPONSABLE' },
            '34'
        )).toEqual({
            id_vehicule: '34'
        });
    });
});
