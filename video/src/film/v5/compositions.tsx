import {Composition} from 'remotion';
import {V00Shell} from './V00Shell';
import {opening5, story5} from './story5';
import {worlds} from './worlds';

const Opening = ({worldId}: {worldId: string}) => {
  const world = worlds[worldId];
  if (!world) throw new Error(`Unregistered V5 world: ${worldId}`);
  return <V00Shell world={world}/>;
};
export const V5Compositions = () => <>{Object.keys(worlds).map(worldId =>
  <Composition key={worldId} id={`V5-V00-${worldId}`} component={Opening} defaultProps={{worldId}}
    width={960} height={600} fps={story5.fps} durationInFrames={opening5.frames}/>)}</>;
