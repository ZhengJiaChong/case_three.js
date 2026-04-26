import './styles/style.css';
import { createScene } from './scene/createScene.js';

const destroyScene = createScene({
  mount: document.querySelector('#app'),
});

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    destroyScene?.();
  });
}
