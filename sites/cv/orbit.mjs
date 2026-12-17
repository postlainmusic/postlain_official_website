import {
  BufferGeometry, Color, Float32BufferAttribute, Group, LineBasicMaterial,
  LineLoop, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SphereGeometry, WebGLRenderer,
} from 'three';

export function mountOrbit(frame, canvas, context, playback, motion) {
  const renderer = new WebGLRenderer({canvas, context, alpha:true, antialias:true});
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 45);
  camera.position.set(0, 0, 7);
  const rig = new Group();
  scene.add(rig);
  const tracks = [
    [0.68, 0.35, -0.44, '#ead5ff', .92],
    [1.03, -0.58, 0.16, '#c19bf1', .72],
    [-0.66, 0.68, 0.60, '#b991f0', .69],
    [0.36, 1.02, -0.83, '#a887df', .68],
  ];
  const markers = [];
  const steps = 96;
  function point(t, i) {
    return [1.45*Math.cos(t), (1.12+.05*i)*Math.sin(t), 0];
  }
  tracks.forEach(([x,y,z,color,opacity], i) => {
    const vertices = [];
    for(let j=0;j<steps;j++) vertices.push(...point(2*Math.PI*j/steps,i));
    const shape = new BufferGeometry();
    shape.setAttribute('position',new Float32BufferAttribute(vertices,3));
    const track = new Group();
    track.rotation.set(x,y,z);
    const line = new LineLoop(shape,new LineBasicMaterial({color:new Color(color),transparent:true,opacity}));
    track.add(line);
    const marker = new Mesh(new SphereGeometry(i%2===0?.038:.025,12,8),
      new MeshBasicMaterial({color:i%2===0?'#eaf5bd':'#ead5ff'}));
    track.add(marker);
    rig.add(track);
    markers.push(marker);
  });
  const center = new Mesh(new SphereGeometry(.056,16,10),new MeshBasicMaterial({color:'#fff0ff'}));
  rig.add(center);

  let disposed = false, raf = 0, start = 0, last = 0, time = 0, onScreen = true;
  const duration = 3400, active = new AbortController();
  function draw(t) {
    if(disposed) return;
    rig.rotation.set(-.22+.20*t, .50+.82*t, -.18);
    markers.forEach((m,i)=>m.position.set(...point(i*.87+t*(1.8+i*.16),i)));
    renderer.render(scene,camera);
  }
  function fit() {
    const width=frame.clientWidth, height=frame.clientHeight;
    if(!width||!height||disposed) return;
    camera.aspect=width/height;
    camera.position.z=height<=180?8.9:7.25;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(width,height,false);
    if(onScreen&&!document.hidden) draw(time);
  }
  function stop() {
    if(raf) cancelAnimationFrame(raf);
    raf=0; start=0; last=0;
    if(!disposed) frame.dataset.orbitState='static';
  }
  function step(now) {
    if(disposed||motion.matches||document.hidden||!onScreen) {stop();return}
    if(!start) start=now;
    const elapsed=now-start;
    if(now-last>=32||elapsed>=duration){
      const progress=Math.min(1,elapsed/duration);
      time=1-(1-progress)**2;
      draw(time);
      last=now;
    }
    if(elapsed<duration) raf=requestAnimationFrame(step);
    else stop();
  }
  function play() {
    if(disposed||motion.matches||document.hidden||!onScreen) return;
    stop();
    frame.dataset.orbitState='playing';
    raf=requestAnimationFrame(step);
  }
  function dispose() {
    if(disposed) return;
    stop();
    disposed=true;
    active.abort(); viewport.disconnect(); size.disconnect();
    scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()});
    renderer.dispose();
    canvas.remove();
    if (document.activeElement === playback) frame.focus({preventScroll:true});
    playback.hidden=true;
    frame.removeAttribute('data-orbit');
    frame.dataset.orbitState='fallback';
  }
  const viewport=new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting;
    if(!onScreen) stop();
  });
  const size=new ResizeObserver(fit);
  const opts={signal:active.signal};
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();dispose()},opts);
  motion.addEventListener('change',()=>{if(motion.matches)dispose()},opts);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},opts);
  window.addEventListener('pagehide',event=>{if(event.persisted)stop();else dispose()},opts);
  playback.addEventListener('click',play,opts);
  frame.insertBefore(canvas,playback);
  fit();
  frame.dataset.orbit='3d';
  playback.hidden=false;
  viewport.observe(frame); size.observe(frame);
  play();
}
