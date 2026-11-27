function minutesSinceMidnight(value) {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
}

function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(remainingMinutes).padStart(2, '0')}:00`;
}

function buildHourlySlots(data) {
    const start = minutesSinceMidnight(data.heure_debut);
    const end = minutesSinceMidnight(data.heure_fin);
    const slots = [];

    for (let slotStart = start; slotStart < end; slotStart += 60) {
        const slot = {
            date_disponibilite: data.date_disponibilite,
            heure_debut: formatTime(slotStart),
            heure_fin: formatTime(slotStart + 60)
        };
        if (data.actif !== undefined) {
            slot.actif = data.actif;
        }
        slots.push(slot);
    }

    return slots;
}

module.exports = {
    buildHourlySlots
};