import spots from '@/data/spots';
import TravelArchiveNoSSR from '@/components/TravelArchiveNoSSR';

export default function Home() {
  return (
    <main>
      <TravelArchiveNoSSR initialSpots={spots} />
    </main>
  );
}
