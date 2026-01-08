// Sample peptide data for MVP
export const samplePeptides = [
  {
    id: '1',
    name: 'BPC-157',
    dose: '250mcg',
    frequency: '2x daily',
    status: 'active',
    lastTaken: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  },
  {
    id: '2',
    name: 'TB-500',
    dose: '2mg',
    frequency: '2x weekly',
    status: 'active',
    lastTaken: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
  },
  {
    id: '3',
    name: 'Ipamorelin',
    dose: '200mcg',
    frequency: 'Daily before bed',
    status: 'active',
    lastTaken: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
  }
];
