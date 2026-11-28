import { describe, expect, it } from 'vitest';
import disponibiliteHebdomadaireService from '../../src/services/disponibiliteHebdomadaireService.js';

describe('weekly availability slots', () => {
    const schedule = [
        { jour_semaine: 0, actif: false, creneaux: [] },
        {
            jour_semaine: 1,
            actif: true,
            creneaux: [
                { heure_debut: '08:00', heure_fin: '10:00' },
                { heure_debut: '14:00', heure_fin: '15:00' }
            ]
        },
        { jour_semaine: 2, actif: true, creneaux: [] },
        { jour_semaine: 3, actif: true, creneaux: [] },
        { jour_semaine: 4, actif: true, creneaux: [] },
        { jour_semaine: 5, actif: true, creneaux: [] },
        { jour_semaine: 6, actif: true, creneaux: [] }
    ];

    it('builds one-hour slots for an open day', () => {
        const slots = disponibiliteHebdomadaireService.buildSlotsForDate(
            schedule,
            '2026-11-30'
        );

        expect(slots).toEqual([
            {
                date_disponibilite: '2026-11-30',
                heure_debut: '08:00:00',
                heure_fin: '09:00:00',
                actif: true
            },
            {
                date_disponibilite: '2026-11-30',
                heure_debut: '09:00:00',
                heure_fin: '10:00:00',
                actif: true
            },
            {
                date_disponibilite: '2026-11-30',
                heure_debut: '14:00:00',
                heure_fin: '15:00:00',
                actif: true
            }
        ]);
    });

    it('returns no slot for a closed day', () => {
        expect(
            disponibiliteHebdomadaireService.buildSlotsForDate(
                schedule,
                '2026-11-29'
            )
        ).toEqual([]);
    });
});
