import { useState } from 'react';
import { Info } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { BackButton } from '../shared/BackButton';
import { calculateReconstitution } from '../../utils/calculations';

export function ReconScreen({ onBack }) {
  const [peptideAmount, setPeptideAmount] = useState('');
  const [waterAmount, setWaterAmount] = useState('');
  const [desiredDose, setDesiredDose] = useState('');

  const result = calculateReconstitution(
    parseFloat(peptideAmount),
    parseFloat(waterAmount),
    parseFloat(desiredDose)
  );

  return (
    <div>
      <BackButton onClick={onBack} />

      <h2 className="text-2xl font-bold text-gray-900 mb-6">Reconstitution Calculator</h2>

      <Card className="mb-6">
        <Input
          label="Peptide Amount (mg)"
          value={peptideAmount}
          onChange={setPeptideAmount}
          type="number"
          placeholder="e.g., 5"
          helperText="Total amount of peptide powder in the vial"
        />

        <Input
          label="Bacteriostatic Water (mL)"
          value={waterAmount}
          onChange={setWaterAmount}
          type="number"
          placeholder="e.g., 2"
          helperText="Amount of BAC water you'll add to reconstitute"
        />

        <Input
          label="Desired Dose (mcg)"
          value={desiredDose}
          onChange={setDesiredDose}
          type="number"
          placeholder="e.g., 250"
          helperText="Target dose per injection in micrograms"
        />
      </Card>

      {result && (
        <Card className="bg-blue-50 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-4">Results</h3>

          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Concentration:</span>
              <span className="font-medium">{result.concentration} mg/mL</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Volume Needed:</span>
              <span className="font-medium">{result.volumeNeeded} mL</span>
            </div>
            <div className="border-t pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-blue-900">Draw:</span>
                <span className="text-2xl font-bold text-blue-600">
                  {result.syringeUnits} units
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">on a 100-unit insulin syringe</p>
            </div>
          </div>
        </Card>
      )}

      <Card className="mt-6 bg-gray-50">
        <div className="flex gap-3">
          <Info className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-600">
            <p className="font-medium mb-2">Quick Tips:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>1 mg = 1000 mcg (micrograms)</li>
              <li>100 units on insulin syringe = 1 mL</li>
              <li>Store reconstituted peptides at 36-46°F (2-8°C)</li>
              <li>Use within 4-6 weeks after reconstitution</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
