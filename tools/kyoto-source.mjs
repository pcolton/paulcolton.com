import { existsSync } from 'node:fs';

// The Kyoto project is at ~/Development/3D/Kyoto, beside this checkout's
// parent folder, and keeps its built pages in Dropbox behind its `dropbox`
// link. Fall back to the two earlier layouts for older checkouts.
const places = [
    '../../3D/Kyoto/dropbox/final/',
    '../../3DModelling/Kyoto/',
    '../../Kyoto/',
].map(place => new URL(place, import.meta.url));
const directory = places.find(place => existsSync(place)) ?? places[0];

export function kyotoSource(filename) {
    return new URL(filename, directory);
}
