import { describe, expect, it } from 'vitest';
import disponibiliteDTO from '../../src/DTO/disponibiliteDTO.js';
import disponibiliteService from '../../src/services/disponibiliteService.js';

describe('disponibilite creation ranges', () => {
    it('expands a full-day range into one-hour slots ending at 23:00', () => {
        const validation = disponibiliteDTO.validateCreate({
            date_disponibilite: '2026-11-27',
            heure_debut: '06:00',
            heure_fin: '23:00',
            actif: true
        });

        expect(validation.errors).toEqual([]);
        const slots = disponibiliteService.buildHourlySlots(validation.data);
        expect(slots).toHaveLength(17);
        expect(slots[0]).toEqual({
            date_disponibilite: '2026-11-27',
            heure_debut: '06:00:00',
            heure_fin: '07:00:00',
            actif: true
        });
        expect(slots[16]).toEqual({
            date_disponibilite: '2026-11-27',
            heure_debut: '22:00:00',
            heure_fin: '23:00:00',
            actif: true
        });
    });

    it('rejects ranges that do not contain complete one-hour slots', () => {
        const validation = disponibiliteDTO.validateCreate({
            date_disponibilite: '2026-11-27',
            heure_debut: '06:00',
            heure_fin: '06:30'
        });

        expect(validation.errors).toHaveLength(1);
        expect(validation.errors[0].field).toBe('heure_fin');
    });

    it('keeps updates limited to one-hour slots', () => {
        const validation = disponibiliteDTO.validateUpdate(
            { heure_fin: '08:00' },
            {
                date_disponibilite: '2026-11-27',
                heure_debut: '06:00',
                heure_fin: '07:00',
                actif: true
            }
        );

        expect(validation.errors).toHaveLength(1);
        expect(validation.errors[0].field).toBe('heure_fin');
    });
});
