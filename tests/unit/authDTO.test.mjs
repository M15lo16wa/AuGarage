import { describe, expect, it } from 'vitest';
import authDTO from '../../src/DTO/authDTO.js';

describe('profile update validation', () => {
    it('accepts a partial update and normalizes the e-mail', () => {
        const validation = authDTO.validateProfileUpdate({
            prenom: '  Camille ',
            email: '  CAMILLE@EXAMPLE.COM ',
            telephone: '06 12 34 56 78'
        });

        expect(validation.errors).toEqual([]);
        expect(validation.data).toEqual({
            prenom: 'Camille',
            email: 'camille@example.com',
            telephone: '06 12 34 56 78'
        });
    });

    it('rejects an update without any field', () => {
        const validation = authDTO.validateProfileUpdate({});

        expect(validation.data).toBeNull();
        expect(validation.errors[0].field).toBe('body');
    });

    it('rejects an invalid e-mail', () => {
        const validation = authDTO.validateProfileUpdate({ email: 'invalide' });

        expect(validation.data).toBeNull();
        expect(validation.errors[0].field).toBe('email');
    });

    it('accepts an empty phone number as null', () => {
        const validation = authDTO.validateProfileUpdate({ telephone: '  ' });

        expect(validation.errors).toEqual([]);
        expect(validation.data.telephone).toBeNull();
    });
});

describe('account status validation', () => {
    it.each([true, false])('accepts actif=%s', (actif) => {
        const validation = authDTO.validateAccountStatus({ actif });

        expect(validation.errors).toEqual([]);
        expect(validation.data).toEqual({ actif });
    });

    it('rejects a missing or non-boolean status', () => {
        for (const input of [{}, { actif: 'false' }, null]) {
            const validation = authDTO.validateAccountStatus(input);

            expect(validation.data).toBeNull();
            expect(validation.errors.length).toBeGreaterThan(0);
        }
    });
});
