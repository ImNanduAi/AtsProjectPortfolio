// The projects are prepared from the content/projects folders by scripts/build-content.mjs.
import data from './projects.generated.json';

export const listProjects = () => data;
export const getProject = (id) => data.find((p) => p.id === String(id)) || null;
