function validCoordinates(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null;
  }

  return { latitude: lat, longitude: lng };
}

function parseCoordinatePair(value) {
  const match = String(value || '').trim().match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);
  return match ? validCoordinates(match[1], match[2]) : null;
}

export function getMapCoordinates({ latitude, longitude, mapLink } = {}) {
  if (String(latitude ?? '').trim() && String(longitude ?? '').trim()) {
    const configuredCoordinates = validCoordinates(latitude, longitude);
    if (configuredCoordinates) return configuredCoordinates;
  }

  const link = String(mapLink || '');
  const linkMatches = [
    link.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/),
    link.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/),
  ];

  for (const match of linkMatches) {
    if (match) {
      const coordinates = validCoordinates(match[1], match[2]);
      if (coordinates) return coordinates;
    }
  }

  try {
    const url = new URL(link);
    const latitudeParam = url.searchParams.get('latitude') || url.searchParams.get('lat');
    const longitudeParam = url.searchParams.get('longitude') || url.searchParams.get('lon') || url.searchParams.get('lng');
    if (latitudeParam && longitudeParam) {
      const coordinates = validCoordinates(latitudeParam, longitudeParam);
      if (coordinates) return coordinates;
    }

    for (const key of ['q', 'query', 'll', 'center']) {
      const coordinates = parseCoordinatePair(url.searchParams.get(key));
      if (coordinates) return coordinates;
    }
  } catch {
    return null;
  }

  return null;
}
