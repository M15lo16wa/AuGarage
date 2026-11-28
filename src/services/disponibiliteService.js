function toMinutes(value) {
    const [hours, minutes] = String(value).split(':').map(Number);
    return hours * 60 + minutes;
}

function toTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}:00`;
}

/**
 * Découpe une plage horaire en créneaux successifs d'une heure.
 *
 * Exemple : 06:00 → 23:00 produit 17 créneaux de 06:00-07:00 à 22:00-23:00.
 */
function buildHourlySlots({ date_disponibilite, heure_debut, heure_fin, actif }) {
    const start = toMinutes(heure_debut);
    const end = toMinutes(heure_fin);
    const slots = [];

    for (let cursor = start; cursor < end; cursor += 60) {
        slots.push({
            date_disponibilite,
            heure_debut: toTime(cursor),
            heure_fin: toTime(cursor + 60),
            actif: actif === undefined ? true : actif
        });
    }

    return slots;
}

module.exports = {
    buildHourlySlots
};
