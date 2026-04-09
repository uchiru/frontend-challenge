import { render } from './modules/render.js';
import { loadCats } from './modules/api.js';
import { attachEventListeners } from './modules/handlers.js';

attachEventListeners(render);

render();

loadCats(render);
