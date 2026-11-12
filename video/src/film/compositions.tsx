import {Composition, Folder} from 'remotion';
import {scenes, totalFrames} from '../kit/story';
import {MOTION} from '../kit/tokens';
import {Film} from './Film';
import {KitGallery} from './gallery/KitGallery';

export const FilmCompositions = () => <Folder name="Film-v4">
  <Composition id="FILM-ALL" component={Film} durationInFrames={totalFrames}
    fps={MOTION.fps} width={MOTION.width} height={MOTION.height}
    defaultProps={{sceneIds: scenes.map(scene => scene.sceneId)}}/>
  {scenes.map(scene => <Composition key={scene.sceneId} id={`FILM-${scene.sceneId}`} component={Film}
    durationInFrames={scene.frames} fps={MOTION.fps} width={MOTION.width} height={MOTION.height}
    defaultProps={{sceneIds: [scene.sceneId]}}/>)}
  <Composition id="KIT-GALLERY" component={KitGallery} durationInFrames={300}
    fps={MOTION.fps} width={MOTION.width} height={MOTION.height}/>
</Folder>;
