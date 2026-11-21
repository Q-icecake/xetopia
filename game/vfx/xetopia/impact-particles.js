import {Particles, P, Rng, fit} from '../pixelfx/core/index.js';

export const meta={name:'XETOPIA contact particles',size:[76,54],origin:[38,32],duration:.3,
  options:{palette:['#220d30','#763e81','#bc72b8','#fff4df'],count:5,smoke:false,shards:false,still:false,seed:19}};

export function create(options){
  const colors=fit(options.palette,4),random=new Rng(options.seed);
  const particles=new Particles({rng:random,sparks:colors});
  for(let i=0;i<options.count;i++){
    const angle=(i+.35)*Math.PI*2/options.count, speed=random.range(30,65);
    particles.spawn(options.shards?P.GRIT:P.STAR,Math.cos(angle)*9,Math.sin(angle)*5,
      Math.cos(angle)*speed,Math.sin(angle)*speed-25,.3,colors[2+i%2],options.shards?2.4:1.9);
  }
  if(options.smoke)particles.spawn(P.SMOKE,0,0,0,-16,.3,colors[1],3);
  return {update(dt){if(!options.still)particles.update(dt);},draw(p){particles.draw(p);}};
}
