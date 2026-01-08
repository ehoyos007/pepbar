/**
 * Calculate reconstitution values for peptide dosing
 *
 * @param {number} peptideAmount - Total peptide powder in mg
 * @param {number} waterAmount - Bacteriostatic water added in mL
 * @param {number} desiredDose - Target dose per injection in mcg
 * @returns {object} Calculated values
 */
export function calculateReconstitution(peptideAmount, waterAmount, desiredDose) {
  // Validate inputs
  if (!peptideAmount || !waterAmount || !desiredDose) {
    return null;
  }

  if (peptideAmount <= 0 || waterAmount <= 0 || desiredDose <= 0) {
    return null;
  }

  // Concentration in mg per mL
  const concentration = peptideAmount / waterAmount;

  // Volume needed in mL (convert mcg to mg first: mcg / 1000 = mg)
  const volumeNeeded = (desiredDose / 1000) / concentration;

  // Insulin syringe units (100 units = 1 mL)
  const syringeUnits = volumeNeeded * 100;

  return {
    concentration: concentration.toFixed(2),
    volumeNeeded: volumeNeeded.toFixed(3),
    syringeUnits: Math.round(syringeUnits * 10) / 10
  };
}
