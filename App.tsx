import React, { useState, useEffect, useCallback } from 'react';
import type { UserProfile, WeeklyEntry } from './types';
import ProfileSetup from './components/ProfileSetup';
import BMICard from './components/BMICard';
import ProgressChart from './components/ProgressChart';
import ProgressLog from './components/ProgressLog';
import EntryForm from './components/EntryForm';
import ChallengeProgress from './components/ChallengeProgress';

const CHALLENGE_WEEKS = 6;

const App: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<WeeklyEntry[]>([]);

  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('userProfile');
      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }
      const storedEntries = localStorage.getItem('weeklyEntries');
      if (storedEntries) {
        setEntries(JSON.parse(storedEntries));
      }
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
    }
  }, []);

  useEffect(() => {
    if (profile) {
      localStorage.setItem('userProfile', JSON.stringify(profile));
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('weeklyEntries', JSON.stringify(entries));
  }, [entries]);

  const handleProfileSave = (newProfile: UserProfile) => {
    setProfile(newProfile);
  };
  
  const calculateBmi = useCallback((weightKg: number, heightCm: number): number => {
    if (heightCm <= 0) return 0;
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
  }, []);

  const handleAddEntry = (weightKg: number) => {
    if (!profile) return;
    const sorted = [...entries].sort((a, b) => b.week - a.week);
    const nextWeek = sorted.length > 0 ? sorted[0].week + 1 : 1;

    if (nextWeek > CHALLENGE_WEEKS) {
        console.warn("Attempted to add an entry beyond the challenge duration.");
        return;
    }

    const newEntry: WeeklyEntry = {
      id: Date.now(),
      week: nextWeek,
      weightKg,
      bmi: calculateBmi(weightKg, profile.heightCm),
    };
    setEntries(prevEntries => [...prevEntries, newEntry]);
  };
  
  const handleDeleteEntry = (id: number) => {
    setEntries(prevEntries => prevEntries.filter(entry => entry.id !== id));
  };
  
  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all your data? This cannot be undone.")) {
      localStorage.removeItem('userProfile');
      localStorage.removeItem('weeklyEntries');
      window.location.reload();
    }
  };

  if (!profile) {
    return <ProfileSetup onProfileSave={handleProfileSave} />;
  }

  const sortedEntries = [...entries].sort((a, b) => b.week - a.week);
  const latestEntry = sortedEntries.length > 0 ? sortedEntries[0] : null;
  const nextWeekToLog = sortedEntries.length > 0 ? sortedEntries[0].week + 1 : 1;
  const currentWeekForVisualProgress = (latestEntry ? latestEntry.week : 0) + 1;

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
            <div>
                <h1 className="text-4xl font-bold text-gray-800">Hi, {profile.name}!</h1>
                <p className="text-lg text-gray-500 mt-1">Your Bodykey Progress Dashboard</p>
            </div>
            <button
                onClick={handleReset}
                className="mt-4 sm:mt-0 px-4 py-2 text-sm font-medium text-red-700 bg-red-100 rounded-lg hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
            >
                Reset Data
            </button>
        </header>

        <ChallengeProgress currentWeek={currentWeekForVisualProgress} totalWeeks={CHALLENGE_WEEKS} />

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-8">
            <EntryForm nextWeek={nextWeekToLog} onAddEntry={handleAddEntry} challengeDuration={CHALLENGE_WEEKS} />
            <BMICard bmi={latestEntry ? latestEntry.bmi : null} />
          </div>

          <div className="lg:col-span-2 space-y-8">
            <ProgressChart data={[...sortedEntries].reverse()} />
            <ProgressLog entries={sortedEntries} onDeleteEntry={handleDeleteEntry} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;