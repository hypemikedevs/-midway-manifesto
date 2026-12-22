let context,bed
export function toggleSound(e){
 context??=new AudioContext()
 context.resume()
 const active=!bed
 if(active){
  const buffer=context.createBuffer(1,context.sampleRate*4,context.sampleRate)
  const data=buffer.getChannelData(0)
  let last=0
  for(let i=0;i<data.length;i++)data[i]=last=.96*last+.018*(Math.random()-.5)
  bed=context.createBufferSource()
  bed.buffer=buffer
  bed.loop=true
  bed.connect(context.destination)
  bed.start()
  tone(330)
 }else{bed.stop();bed=null}
 e.currentTarget.setAttribute('aria-pressed',active)
}
export function tone(hz){
 if(!bed)return
 const osc=context.createOscillator(),gain=context.createGain()
 osc.type='square'
 osc.frequency.value=hz
 osc.connect(gain).connect(context.destination)
 gain.gain.value=.045
 gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.23)
 osc.start();osc.stop(context.currentTime+.25)
}
