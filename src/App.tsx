import { useEffect, useState } from 'react';
import { Workout } from './types/workout';
import {
  createDefaultCycle,
  createId,
  createSampleWorkouts,
  duplicateWorkoutData,
  loadWorkouts,
  saveWorkouts,
} from './utils/storage';
import { workoutAudio } from './utils/audio';
import { WorkoutHome } from './components/WorkoutHome';
import { WorkoutEditor } from './components/WorkoutEditor';
import { WorkoutPlayer } from './components/WorkoutPlayer';

type ActiveView =
  | { screen: 'home' }
  | { screen: 'editor'; workout: Workout; isNew: boolean }
  | { screen: 'player'; workout: Workout };

export default function App() {
  const [workouts, setWorkouts] = useState<Workout[]>(() => loadWorkouts());
  const [view, setView] = useState<ActiveView>({ screen: 'home' });

  useEffect(() => {
    saveWorkouts(workouts);
  }, [workouts]);

  const handleCreateWorkout = () => {
    const now = Date.now();
    const blankWorkout: Workout = {
      id: createId(),
      name: '',
      notes: '',
      cycles: [createDefaultCycle(1)],
      createdAt: now,
      updatedAt: now,
    };
    setView({ screen: 'editor', workout: blankWorkout, isNew: true });
  };

  const handleEditWorkout = (workout: Workout) => {
    setView({ screen: 'editor', workout, isNew: false });
  };

  const handleSaveWorkout = (saved: Workout, navigateHome = true) => {
    setWorkouts((prev) => {
      const exists = prev.some((w) => w.id === saved.id);
      if (exists) {
        return prev.map((w) => (w.id === saved.id ? saved : w));
      }
      return [saved, ...prev];
    });
    if (navigateHome) {
      setView({ screen: 'home' });
    }
  };

  const handleDuplicateWorkout = (workout: Workout) => {
    const copy = duplicateWorkoutData(workout);
    setWorkouts((prev) => [copy, ...prev]);
  };

  const handleDeleteWorkout = (workoutId: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
  };

  const handleRestoreSample = () => {
    const sample = createSampleWorkouts();
    setWorkouts(sample);
  };

  const handleStartWorkout = (workout: Workout) => {
    workoutAudio.unlock();
    setView({ screen: 'player', workout });
  };

  if (view.screen === 'player') {
    return (
      <WorkoutPlayer
        workout={view.workout}
        onExit={() => setView({ screen: 'home' })}
      />
    );
  }

  if (view.screen === 'editor') {
    return (
      <WorkoutEditor
        initialWorkout={view.workout}
        isNew={view.isNew}
        onSave={handleSaveWorkout}
        onStartWorkout={handleStartWorkout}
        onBack={() => setView({ screen: 'home' })}
      />
    );
  }

  return (
    <WorkoutHome
      workouts={workouts}
      onStartWorkout={handleStartWorkout}
      onCreateWorkout={handleCreateWorkout}
      onEditWorkout={handleEditWorkout}
      onDuplicateWorkout={handleDuplicateWorkout}
      onDeleteWorkout={handleDeleteWorkout}
      onRestoreSample={handleRestoreSample}
    />
  );
}
