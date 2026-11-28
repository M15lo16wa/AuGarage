/**
 * Filtre de recherche du véhicule lors de la création d'un rendez-vous.
 *
 * Un client ne peut réserver que pour ses propres véhicules. Un responsable
 * peut sélectionner le véhicule d'un client existant.
 */
function buildVehicleLookup(user, vehicleId) {
    if (user.role === 'CLIENT') {
        return {
            id_vehicule: vehicleId,
            utilisateur_id: user.id
        };
    }

    return { id_vehicule: vehicleId };
}

module.exports = {
    buildVehicleLookup
};
