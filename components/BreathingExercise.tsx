
import React, { useState, useEffect } from 'react';

const phases = [
  { text: 'Breathe In...', duration: 4000 },
  { text: 'Hold', duration: 7000 },
  { text: 'Breathe Out...', duration: 8000 },
];

export const BreathingExercise: React.FC = () => {
  const [phaseIndex, setPhaseIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPhaseIndex((prevIndex) => (prevIndex + 1) % phases.length);
    }, phases[phaseIndex].duration);

    return () => clearTimeout(timer);
  }, [phaseIndex]);

  const currentPhase = phases[phaseIndex];

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="relative flex items-center justify-center w-48 h-48">
        <div
          key={phaseIndex}
          className={`absolute w-full h-full bg-teal-100 rounded-full ${phaseIndex === 0 ? 'animate-[pulse_4s_ease-in-out_infinite]' : phaseIndex === 2 ? 'animate-[shrink_8s_ease-in-out_infinite]' : ''}`}
        ></div>
        <div className="relative text-2xl font-semibold text-teal-800">{currentPhase.text}</div>
      </div>
       <style>{`
        @keyframes shrink {
          0% { transform: scale(1); }
          100% { transform: scale(0.5); }
        }
      `}</style>
      <p className="mt-6 text-gray-600">Follow the 4-7-8 breathing technique to calm your mind.</p>
    </div>
  );
};
