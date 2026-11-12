import {renderScene} from './render-scene.mjs';
try {await renderScene('GALLERY', {stills: true});}
catch (error) {console.error(String(error)); process.exitCode = 1;}
