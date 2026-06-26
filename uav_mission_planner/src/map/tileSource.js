export function createTileSource(mapRef) {
  if (!['XYZ', 'TMS'].includes(mapRef.tileScheme)) {
    throw new Error(`Unsupported tile scheme: ${mapRef.tileScheme}`);
  }
  return {
    tileScheme: mapRef.tileScheme,
    urlTemplate: mapRef.urlTemplate,
    minZoom: Number(mapRef.minZoom),
    maxZoom: Number(mapRef.maxZoom)
  };
}

export function getTileUrl(source, tile) {
  const y = source.tileScheme === 'TMS' ? flipTmsY(tile.z, tile.y) : tile.y;
  return source.urlTemplate
    .replace('{z}', String(tile.z))
    .replace('{x}', String(tile.x))
    .replace('{y}', String(y));
}

export function clampZoom(source, zoom) {
  return Math.max(source.minZoom, Math.min(source.maxZoom, zoom));
}

function flipTmsY(z, y) {
  return (2 ** z - 1) - y;
}
