import { redirect } from 'next/navigation';
import season from '../data/season.json';
import { getSession } from '../lib/auth';
import { getPredictionsForUser } from '../lib/predictions';
import { SimulatorApp } from '../components/SimulatorApp';

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const initialPredictions = await getPredictionsForUser(session.userId);

  return (
    <SimulatorApp
      season={season}
      initialPredictions={initialPredictions}
      userEmail={session.email}
    />
  );
}
