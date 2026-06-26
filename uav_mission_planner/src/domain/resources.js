const RESOURCE_BUCKETS = ['maps', 'airports', 'groundStations', 'targets'];

export function createResourceLibrary() {
  return {
    maps: [],
    airports: [],
    groundStations: [],
    targets: []
  };
}

export function upsertMap(library, map) {
  return upsertResource(library, 'maps', {
    id: map.id,
    name: map.name,
    tileScheme: map.tileScheme,
    urlTemplate: map.urlTemplate,
    minZoom: map.minZoom,
    maxZoom: map.maxZoom,
    bounds: { ...map.bounds },
    description: map.description ?? ''
  });
}

export function upsertAirport(library, airport) {
  return upsertResource(library, 'airports', {
    id: airport.id,
    name: airport.name,
    position: { ...airport.position },
    runways: [...(airport.runways ?? [])],
    supportedAircraft: [...(airport.supportedAircraft ?? [])],
    description: airport.description ?? ''
  });
}

export function upsertGroundStation(library, groundStation) {
  return upsertResource(library, 'groundStations', {
    id: groundStation.id,
    name: groundStation.name,
    position: { ...groundStation.position },
    communicationRadiusKm: groundStation.communicationRadiusKm,
    linkType: groundStation.linkType ?? '',
    description: groundStation.description ?? ''
  });
}

export function upsertTarget(library, target) {
  return upsertResource(library, 'targets', {
    id: target.id,
    name: target.name,
    type: target.type,
    position: { ...target.position },
    priority: target.priority ?? 'normal',
    intelligence: target.intelligence ?? '',
    description: target.description ?? ''
  });
}

export function removeResource(library, bucket, id) {
  assertBucket(bucket);
  return {
    ...library,
    [bucket]: library[bucket].filter((item) => item.id !== id)
  };
}

export function findResource(library, bucket, id) {
  assertBucket(bucket);
  return library[bucket].find((item) => item.id === id) ?? null;
}

export function snapshotResources(library, refs) {
  return {
    airports: (refs.airportIds ?? []).map((id) => findResource(library, 'airports', id)).filter(Boolean),
    groundStations: (refs.groundStationIds ?? []).map((id) => findResource(library, 'groundStations', id)).filter(Boolean),
    targets: (refs.targetIds ?? []).map((id) => findResource(library, 'targets', id)).filter(Boolean)
  };
}

function upsertResource(library, bucket, resource) {
  assertBucket(bucket);
  const existing = library[bucket].some((item) => item.id === resource.id);
  return {
    ...library,
    [bucket]: existing
      ? library[bucket].map((item) => (item.id === resource.id ? resource : item))
      : [...library[bucket], resource]
  };
}

function assertBucket(bucket) {
  if (!RESOURCE_BUCKETS.includes(bucket)) {
    throw new Error(`Unknown resource bucket: ${bucket}`);
  }
}
