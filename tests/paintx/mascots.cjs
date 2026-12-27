const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const script=fs.readFileSync('extension/skins.js','utf8');
async function run(files,skin='screen',rapid=false){
	const seen=[],data=new Uint8ClampedArray([120,30,170,119]);
	const canvas={dataset:{},style:{},setAttribute(){},getContext:()=>({
		drawImage(){},getImageData:()=>({data}),putImageData(){},
	})};
	let redraw;
	function surface(){
		let src;
		return {getContext:()=>({
			drawImage(image){src=image.src;},
			getImageData(){
				const pixels=new Uint8ClampedArray(200*100*4);
				if(!src.includes('transparent')){
					for(let y=25;y<75;y++)for(let x=50;x<150;x++)pixels[(y*200+x)*4+3]=119;
				}
				return {data:pixels};
			},
		})};
	}
	const body={dataset:{},append(){}};
	const env={
		document:{body,dispatchEvent(){},createElement:()=>{ if (!canvas.created) { canvas.created=true; return canvas; } return surface(); },
			addEventListener:(_,fn)=>{redraw=fn;},
			querySelector:()=>({getBoundingClientRect:()=>({bottom:300})})},
		window:{addEventListener(){},devicePixelRatio:2},innerWidth:900,innerHeight:750,
		Event,MutationObserver:class{observe(){}},ResizeObserver:class{observe(){}},
		localStorage:{getItem:()=>skin,setItem(){throw Error('Storage denied');}},
		fetch:async()=>({json:()=>files}),
		Image:class{
			naturalWidth=200;naturalHeight=100;
			async decode(){
				seen.push(this.src);
				if(this.src.includes('bad'))throw Error('corrupt');
				if(rapid&&this.src.includes('screen')){
					body.dataset.skin='floppy';
					await redraw();
				}
			}
		},
	};
	vm.runInNewContext(script,env);
	await new Promise(resolve=>setImmediate(resolve));
	if(!canvas.hidden){
		assert.deepEqual([canvas.style.width,canvas.style.height],['60px','30px']);
		assert.deepEqual([canvas.width,canvas.height],canvas.dataset.ready==='floppy'?[60,30]:[120,60]);
	}
	assert.equal(data[3],119);
	return {seen,canvas,data};
}
(async()=>{
	const files=['screen-123.PNG','floppy-1.webp','generic-5.png'];
	const first=await run(files);
	assert.deepEqual(first.seen,['mascots/screen-123.PNG']);
	assert.deepEqual([...first.data],[120,30,170,119]);
	const switched=await run(files,'screen',true);
	assert.equal(switched.canvas.dataset.ready,'floppy');
	assert.deepEqual([...switched.data],[255,255,255,119]);
	const fallback=await run(['screen-1-bad.png','generic-05.png']);
	assert.deepEqual(fallback.seen,['mascots/screen-1-bad.png','mascots/generic-05.png']);
	assert.deepEqual((await run(['screen-2-transparent.png','generic-5.png'])).seen,['mascots/screen-2-transparent.png','mascots/generic-5.png']);
	for(const list of [[],['generic-1-transparent.png'],['floppy-3.png'],['generic-6-bad.png']])assert.ok((await run(list)).canvas.hidden);
	console.log('Mascot priority, fallback, alpha, aspect, storage denial and stale decode passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
