import spots from '@/data/spots';

export async function GET(request) {
  const category = request.nextUrl.searchParams.get('category');

  const result =
    category && category !== 'all'
      ? spots.filter((spot) => spot.category === category)
      : spots;

  return Response.json(result);
}
