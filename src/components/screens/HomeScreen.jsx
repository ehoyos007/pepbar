import { Syringe, Calculator, ClipboardList, UserCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Disclaimer } from '../shared/Disclaimer';

const navigationCards = [
  {
    id: 'log',
    title: 'Peptide Log',
    description: 'Track active protocols',
    icon: Syringe,
    color: 'blue'
  },
  {
    id: 'recon',
    title: 'Reconstitution',
    description: 'Calculate dosing',
    icon: Calculator,
    color: 'green'
  },
  {
    id: 'plan',
    title: 'Schedule',
    description: "Today's doses",
    icon: ClipboardList,
    color: 'purple'
  },
  {
    id: 'survey',
    title: 'Find Stack',
    description: 'Get recommendations',
    icon: UserCircle,
    color: 'orange'
  }
];

export function HomeScreen({ onNavigate }) {
  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Pepbar</h1>
        <p className="text-gray-600">Your Peptide Management Companion</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {navigationCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.id}
              onClick={() => onNavigate(card.id)}
              className="hover:bg-gray-50"
            >
              <div className="flex flex-col items-center text-center p-2">
                <div className={`p-3 rounded-full bg-${card.color}-100 mb-3`}>
                  <Icon className={`w-6 h-6 text-${card.color}-600`} />
                </div>
                <h3 className="font-semibold text-gray-900">{card.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{card.description}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <Disclaimer />
    </div>
  );
}
