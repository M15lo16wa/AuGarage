const { fn, col } = require('sequelize');
const sequelize = require('../configs/database');
const {
    DisponibiliteGarage,
    DisponibiliteHebdomadaire,
    RendezVous
} = require('../models');

const DAYS = [0, 1, 2, 3, 4, 5, 6];
/** Nombre de jours de créneaux concrets maintenus à partir d'aujourd'hui. */
const HORIZON_DAYS = 14;

function pad(value) {
    return String(value).padStart(2, '0');
}

function formatDate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function shortTime(value) {
    return String(value).slice(0, 5);
}

function timeWithSeconds(value) {
    if (typeof value === 'number') {
        return `${pad(Math.floor(value / 60))}:${pad(value % 60)}:00`;
    }

    return `${shortTime(value)}:00`;
}

function minutesSinceMidnight(value) {
    const [hours, minutes] = shortTime(value).split(':').map(Number);
    return hours * 60 + minutes;
}

function weekdayOf(dateString) {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day).getDay();
}

/**
 * Construit les créneaux d'une heure pour une date à partir de l'horaire
 * hebdomadaire fourni.
 */
function buildSlotsForDate(jours, date) {
    const jourSemaine = weekdayOf(date);
    const jour = jours.find((item) => Number(item.jour_semaine) === jourSemaine);

    if (!jour || !jour.actif) {
        return [];
    }

    const slots = [];

    for (const creneau of jour.creneaux) {
        const start = minutesSinceMidnight(creneau.heure_debut);
        const end = minutesSinceMidnight(creneau.heure_fin);

        for (let cursor = start; cursor < end; cursor += 60) {
            slots.push({
                date_disponibilite: date,
                heure_debut: timeWithSeconds(cursor),
                heure_fin: timeWithSeconds(cursor + 60),
                actif: true
            });
        }
    }

    return slots;
}

/**
 * Renvoie l'horaire hebdomadaire complet, avec les sept jours.
 */
async function getSchedule(transaction) {
    const rows = await DisponibiliteHebdomadaire.findAll({
        order: [['jour_semaine', 'ASC'], ['heure_debut', 'ASC']],
        transaction
    });

    return DAYS.map((jourSemaine) => {
        const dayRows = rows.filter((row) => Number(row.jour_semaine) === jourSemaine);

        return {
            jour_semaine: jourSemaine,
            actif: dayRows.some((row) => row.actif),
            creneaux: dayRows.map((row) => ({
                heure_debut: shortTime(row.heure_debut),
                heure_fin: shortTime(row.heure_fin)
            }))
        };
    });
}

/**
 * Aligne les créneaux concrets des prochains jours sur l'horaire
 * hebdomadaire. Les créneaux déjà réservés sont conservés.
 */
async function regenerate(transaction) {
    const schedule = await getSchedule(transaction);
    const today = new Date();

    for (let offset = 0; offset < HORIZON_DAYS; offset += 1) {
        const date = new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() + offset
        );
        const dateString = formatDate(date);
        const desired = buildSlotsForDate(schedule, dateString);

        const existing = await DisponibiliteGarage.findAll({
            where: { date_disponibilite: dateString },
            transaction
        });
        const existingByStart = new Map(
            existing.map((slot) => [shortTime(slot.heure_debut), slot])
        );
        const desiredByStart = new Map(
            desired.map((slot) => [shortTime(slot.heure_debut), slot])
        );

        const existingIds = existing.map((slot) => slot.id_disponibilite);
        const bookedIds = new Set();

        if (existingIds.length) {
            const counts = await RendezVous.findAll({
                attributes: [
                    'disponibilite_id',
                    [fn('COUNT', col('id_rendez_vous')), 'total']
                ],
                where: { disponibilite_id: existingIds },
                group: ['disponibilite_id'],
                raw: true,
                transaction
            });

            for (const row of counts) {
                if (Number(row.total) > 0) {
                    bookedIds.add(String(row.disponibilite_id));
                }
            }
        }

        for (const slot of existing) {
            const start = shortTime(slot.heure_debut);
            const desiredSlot = desiredByStart.get(start);

            if (!desiredSlot) {
                if (!bookedIds.has(String(slot.id_disponibilite))) {
                    await slot.destroy({ transaction });
                }
                continue;
            }

            if (!slot.actif || shortTime(slot.heure_fin) !== shortTime(desiredSlot.heure_fin)) {
                await slot.update({
                    actif: true,
                    heure_fin: desiredSlot.heure_fin
                }, { transaction });
            }
        }

        for (const slot of desired) {
            if (!existingByStart.has(shortTime(slot.heure_debut))) {
                await DisponibiliteGarage.create(slot, { transaction });
            }
        }
    }
}

/**
 * Remplace l'horaire hebdomadaire puis régénère les créneaux concrets.
 */
async function replaceSchedule(jours) {
    return sequelize.transaction(async (transaction) => {
        await DisponibiliteHebdomadaire.destroy({ where: {}, transaction });

        const rows = [];

        for (const jour of jours) {
            for (const creneau of jour.creneaux) {
                rows.push({
                    jour_semaine: jour.jour_semaine,
                    heure_debut: creneau.heure_debut,
                    heure_fin: creneau.heure_fin,
                    actif: jour.actif
                });
            }
        }

        if (rows.length) {
            await DisponibiliteHebdomadaire.bulkCreate(rows, { transaction });
        }

        await regenerate(transaction);

        return getSchedule(transaction);
    });
}

module.exports = {
    buildSlotsForDate,
    getSchedule,
    regenerate,
    replaceSchedule
};
