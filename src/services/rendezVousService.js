function buildVehicleLookup(user, vehicleId) {
    const where = { id_vehicule: vehicleId };
    if (user.role === 'CLIENT') {
        where.utilisateur_id = user.id;
    }
    return where;
}

module.exports = {
    buildVehicleLookup
};