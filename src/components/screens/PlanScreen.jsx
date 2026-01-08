import { useState } from 'react';
import { Check, Clock, Calendar } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';

const todaySchedule = [
  {
    id: '1',
    time: '7:00 AM',
    peptide: 'BPC-157',
    dose: '250mcg',
    status: 'completed'
  },
  {
    id: '2',
    time: '12:00 PM',
    peptide: 'BPC-157',
    dose: '250mcg',
    status: 'pending'
  },
  {
    id: '3',
    time: '10:00 PM',
    peptide: 'Ipamorelin',
    dose: '200mcg',
    status: 'pending'
  }
];

export function PlanScreen({ onBack }) {
  const [schedule, setSchedule] = useState(todaySchedule);

  const markDone = (id) => {
    setSchedule(prev =>
      prev.map(item =>
        item.id === id ? { ...item, status: 'completed' } : item
      )
    );
  };

  const completedCount = schedule.filter(s => s.status === 'completed').length;
  const totalCount = schedule.length;

  return (
    <div>
      <BackButton onClick={onBack} />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Today's Schedule</h2>
          <p className="text-gray-600">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">{completedCount}/{totalCount}</div>
          <p className="text-sm text-gray-500">completed</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-green-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${(completedCount / totalCount) * 100}%` }}
        />
      </div>

      <div className="space-y-3">
        {schedule.map((item) => (
          <Card
            key={item.id}
            className={`${item.status === 'completed' ? 'bg-green-50 border-l-4 border-l-green-500' : 'border-l-4 border-l-gray-300'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-full ${item.status === 'completed' ? 'bg-green-100' : 'bg-gray-100'}`}>
                  {item.status === 'completed' ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Clock className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{item.peptide}</span>
                    <Badge variant={item.status === 'completed' ? 'success' : 'default'}>
                      {item.dose}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">{item.time}</p>
                </div>
              </div>

              {item.status !== 'completed' && (
                <Button
                  variant="success"
                  onClick={() => markDone(item.id)}
                >
                  Mark Done
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Calendar placeholder */}
      <Card className="mt-6 bg-gray-50">
        <div className="flex items-center gap-3 text-gray-500">
          <Calendar className="w-5 h-5" />
          <div>
            <p className="font-medium">Full Calendar View</p>
            <p className="text-sm">Coming soon - view your complete schedule</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
