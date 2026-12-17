import { existsSync } from 'node:fs';

// The website and 3DModelling now share a parent. Keep the original layout
// usable for checkouts that still have Kyoto directly beside the repository.
const project = new URL('../../3DModelling/Kyoto/', import.meta.url);
const directory = existsSync(project) ? project : new URL('../../Kyoto/', import.meta.url);

export function kyotoSource(filename) {
    return new URL(filename, directory);
}
