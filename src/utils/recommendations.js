// Goal to peptide recommendation mapping
export const recommendationRules = {
  'Fat Loss': [
    { name: 'Semaglutide', reason: 'Appetite suppression and metabolic enhancement' },
    { name: 'AOD-9604', reason: 'Fat metabolism and weight loss' }
  ],
  'Muscle Gain': [
    { name: 'Ipamorelin + CJC-1295', reason: 'Growth hormone secretion for muscle growth' }
  ],
  'Recovery': [
    { name: 'BPC-157', reason: 'Tissue repair and healing' },
    { name: 'TB-500', reason: 'Recovery and inflammation reduction' }
  ],
  'Joint Health': [
    { name: 'BPC-157', reason: 'Tissue repair and healing' },
    { name: 'TB-500', reason: 'Recovery and inflammation reduction' }
  ],
  'Anti-Aging': [
    { name: 'GHK-Cu', reason: 'Collagen production and skin health' }
  ],
  'Skin Health': [
    { name: 'GHK-Cu', reason: 'Collagen production and skin health' }
  ],
  'Sleep Quality': [
    { name: 'DSIP', reason: 'Delta sleep-inducing peptide for improved sleep' }
  ],
  'Cognitive Function': [
    { name: 'Semax', reason: 'Neuroprotective and cognitive enhancement' },
    { name: 'Selank', reason: 'Anxiolytic and cognitive support' }
  ]
};

// Get unique recommendations based on selected goals
export function getRecommendations(selectedGoals) {
  const recommendations = new Map();

  selectedGoals.forEach(goal => {
    const peptides = recommendationRules[goal] || [];
    peptides.forEach(peptide => {
      if (!recommendations.has(peptide.name)) {
        recommendations.set(peptide.name, {
          name: peptide.name,
          reason: peptide.reason,
          goals: [goal]
        });
      } else {
        recommendations.get(peptide.name).goals.push(goal);
      }
    });
  });

  return Array.from(recommendations.values());
}
