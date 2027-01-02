// Render the catalog once for lightweight external ride dashboards. No saved rider data.
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {mkdirSync, writeFileSync, readFileSync, readdirSync} from 'node:fs';
import {worker} from './worker.mjs';

const out = process.argv[2] || 'dist/garage';
mkdirSync(out,{recursive:true});
const {outputFiles} = await build({
  stdin:{resolveDir:process.cwd(),contents:`
    import * as T from 'three';
    import {Rider} from './src/rider.js';
    import {FRAMES,full,TYPES,STOCK} from './src/garage.js';
    class DisplayBike extends Rider {
      body(){
        this.ck.rotation.x=1;
        this.dv?.turn(1);
        this.pd.forEach((p,i)=>{
          const a=1+(i?0:Math.PI);
          p.position.set((i?1:-1)*(.108+(this.dx||0)),.285-Math.cos(a)*.17,-.02-Math.sin(a)*.17);
        });
      }
    }
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
    renderer.setSize(420,248);
    const scene=new T.Scene(), camera=new T.OrthographicCamera(-1.05,1.05,.62,-.62,.1,12);
    camera.position.set(4,.78,.55);
    camera.lookAt(0,.55,0);
    const sun=new T.DirectionalLight(0xfff6eb,2.35);
    sun.position.set(2,4,2);
    scene.add(sun,new T.HemisphereLight(0xffffff,0xc0c6d3,2.1));
    window.catalog=Object.fromEntries(Object.keys(FRAMES).map(k=>[k,{name:full(k),type:TYPES[FRAMES[k].t]}]));
    window.renderBike=fid=>{
      const bike=new DisplayBike({fid,wid:STOCK[FRAMES[fid].t],pt:0,dirt:0});
      scene.add(bike.g);
      renderer.render(scene,camera);
      const url=renderer.domElement.toDataURL('image/webp',.87);
      scene.remove(bike.g);
      return url.split(',')[1];
    } `},
  bundle:true,plugins:[worker],write:false,loader:{'.svg':'text','.ogg':'binary','.webp':'dataurl'}
});
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage();
  page.on('pageerror',e=>console.error(e.message));
  const fonts=readdirSync('assets/fonts').filter(f=>f.endsWith('.woff2'));
  await page.addStyleTag({content:fonts.map(f=>'@font-face{font-family:lf-'+f.slice(0,-6)+';src:url(data:font/woff2;base64,'+readFileSync('assets/fonts/'+f,'base64')+')}').join('')});
  await page.evaluate(()=>Promise.all(Array.from(document.fonts,f=>f.load())).then(()=>true));
  await page.addScriptTag({content:outputFiles[0].text});
  const catalog=await page.evaluate(()=>window.catalog);
  writeFileSync(out+'/frames.json',JSON.stringify(catalog,null,2)+'\n');
  for(const key of Object.keys(catalog)){
    const bytes=await page.evaluate(k=>window.renderBike(k),key);
    writeFileSync(out+'/'+key+'.webp',Buffer.from(bytes,'base64'));
  }
}finally{await browser.close();}
