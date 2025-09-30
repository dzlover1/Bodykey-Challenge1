
import React from 'react';

interface BMICardProps {
  bmi: number | null;
}

const getBMICategory = (bmi: number | null): { category: string; color: string } => {
  if (bmi === null || bmi <= 0) return { category: 'N/A', color: 'text-gray-500 bg-gray-100' };
  if (bmi < 18.5) return { category: 'Underweight', color: 'text-blue-800 bg-blue-100' };
  if (bmi < 25) return { category: 'Normal', color: 'text-green-800 bg-green-100' };
  if (bmi < 30) return { category: 'Overweight', color: 'text-yellow-800 bg-yellow-100' };
  return { category: 'Obese', color: 'text-red-800 bg-red-100' };
};

const BMICard: React.FC<BMICardProps> = ({ bmi }) => {
  const { category, color } = getBMICategory(bmi);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md flex flex-col items-center justify-center">
      <h3 className="text-lg font-medium text-gray-500">Current BMI</h3>
      <p className="text-5xl font-bold text-gray-800 my-2">
        {bmi !== null ? bmi.toFixed(1) : '-'}
      </p>
      <span className={`px-3 py-1 text-sm font-semibold rounded-full ${color}`}>
        {category}
      </span>
    </div>
  );
};

export default BMICard;
