// Additional synthetic microbenchmarks against the upstream benchmark server.
const {chromium} = require('playwright');
(async()=>{
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
 try {
 for (const w of [1920,3840]) {
 const page=await browser.newPage({viewport:{width:1400,height:900}});
 await page.goto('http://localhost:'+(process.env.PERF_PORT || 8135)+'/'+(process.env.PAINTX ? 'build/paintx/index.html' : ''));
 await page.waitForFunction(()=>window.Layers && !AppConfig.need_render);
 console.log(JSON.stringify(await page.evaluate(async w=>{
 const h=w*9/16, c=Object.assign(document.createElement('canvas'),{width:w,height:h});
 const ctx=c.getContext('2d');
 ctx.fillStyle='#387dac';ctx.fillRect(0,0,w,h);
 const src=c.toDataURL();
 await Layers.insert({type:'image',name:'Synthetic',data:src});
 const image=AppConfig.layer;
 await image.link.decode();
 await Layers.insert({name:'Text',type:'text',render_function:['text','render'],is_vector:true,x:100,y:100,width:200,height:80,rotate:0,
 params:{boundary:'box',kerning:'metrics',text_direction:'ltr',wrap_direction:'ttb',halign:'left',valign:'top',wrap:'word'},
 data:[[{text:'Hello',meta:{family:AppConfig.PAINTX?'LiberationSans':'Arial',size:30}}]]});
 const text=AppConfig.layer, samples={};
 await Layers.Base_gui.GUI_tools.activate_tool('select');
 const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
 for(let i=-1;i<10;i++){
 const time=async(key,fn)=>{const t=performance.now();await fn();if(i>=0)(samples[key]??=[]).push(performance.now()-t)};
 await time('decode',async()=>{const img=new Image();img.src=src+'#'+i;await img.decode()});
 await time('switch',async()=>{await Layers.select(image.id);await Layers.select(text.id);await frame()});
 await time('fonts',async()=>{
 const select=document.querySelector('#action_attributes #font');
 if(!select) throw Error('No text font selector');
 for(const name of (AppConfig.PAINTX?['LiberationSerif','LiberationMono','LiberationSans']:['Times New Roman','Monospace','Arial'])){
  select.value=name;
  select.dispatchEvent(new Event('change',{bubbles:true}));
  await frame();
  if((text.data[0][0].meta.family || 'Arial')!=name) throw Error('Wrong font: '+name);
 }
});
await time('project',async()=>{if(!FileSave.export_as_json().length)throw Error('No project')});
await time('rotation',async()=>{await Layers.Base_gui.modules['image/rotate'].do_rotate([text],()=>90);await frame()});
 await time('undo',async()=>{await State.undo_action();await frame()});
 for(const key of ['x','width'])await time(key,async()=>{image[key]+=i%2?1:-1;Layers.invalidate_render_cache();AppConfig.need_render=true;await frame()});
 await time('png',async()=>{Layers.convert_layers_to_canvas(ctx,null,false);await new Promise((r,j)=>c.toBlob(b=>b?r():j(Error('PNG'))))});
 }
 return {w,h,heap:performance.memory?.usedJSHeapSize,ms:Object.fromEntries(Object.entries(samples).map(([k,v])=>{v.sort((a,b)=>a-b);return [k,[(v[4]+v[5])/2,v[9]].map(Math.round)]}))};
 },w)));
 await page.close();
 }
 }finally{await browser.close()}
})();
