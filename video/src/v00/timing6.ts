// Resolve timing from the unchanged approved subtitle, not a second handwritten schedule.
export function mergeTiming6(beat:{text:string;start:number},framesPerCharacter:number) {
  const index=beat.text.indexOf("'X'");
  if(index<0)throw new Error('Approved quoted X is missing');
  return {start:beat.start,quote:Math.ceil(beat.start+index*framesPerCharacter),
    merge:Math.ceil(beat.start+(index+1)*framesPerCharacter),
    quoteEnd:Math.ceil(beat.start+(index+2)*framesPerCharacter)};
}
