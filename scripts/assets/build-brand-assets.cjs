/**
 * Gera as variações do logotipo a partir do arquivo original do site anterior
 * (.migration-cache/media/LOGO-1.png): fundo transparente, versão horizontal,
 * versão branca (para fundo marinho) e ícones do app.
 *   node scripts/assets/build-brand-assets.cjs
 * Substitua por arquivos vetoriais oficiais quando a cliente fornecer.
 */
const sharp = require("sharp");
const SRC=".migration-cache/media/LOGO-1.png";
async function toAlpha(region, white=false){
  const {data,info}=await sharp(SRC).removeAlpha().extract(region).raw().toBuffer({resolveWithObject:true});
  const out=Buffer.alloc(info.width*info.height*4);
  for(let p=0;p<info.width*info.height;p++){
    const r=data[p*3],g=data[p*3+1],b=data[p*3+2];
    const d=Math.max(253-r,253-g,253-b,0)/253; // distância do branco do fundo
    let a=Math.min(1,d*1.6);
    let R=r,G=g,B=b;
    if(a>0.02){R=Math.max(0,Math.min(255,(r-253*(1-a))/a));G=Math.max(0,Math.min(255,(g-253*(1-a))/a));B=Math.max(0,Math.min(255,(b-253*(1-a))/a));}
    if(white){ // marinho -> branco; dourado mantém
      const isGold = R>G && G>B && R-B>40;
      if(!isGold){R=255;G=255;B=255;}
    }
    out[p*4]=R;out[p*4+1]=G;out[p*4+2]=B;out[p*4+3]=Math.round(a*255);
  }
  return sharp(out,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
}
(async()=>{
  const sym={left:78,top:20,width:514,height:275};
  const word={left:64,top:325,width:534,height:182};
  for(const white of [false,true]){
    const s=await toAlpha(sym,white), w=await toAlpha(word,white);
    const H=240; const sR=await sharp(s).resize({height:H}).toBuffer(); const sm=await sharp(sR).metadata();
    const wR=await sharp(w).resize({height:Math.round(H*0.78)}).toBuffer(); const wm=await sharp(wR).metadata();
    const gap=48, W=sm.width+gap+wm.width;
    const horiz=await sharp({create:{width:W,height:H,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
      .composite([{input:sR,left:0,top:0},{input:wR,left:sm.width+gap,top:Math.round((H-wm.height)/2)}]).png().toBuffer();
    const suffix=white?"-branco":"";
    await sharp(horiz).resize({height:120}).png({compressionLevel:9,palette:true,quality:90}).toFile(`public/images/marca/logo-horizontal${suffix}.png`);
    await sharp(s).resize({height:160}).png({compressionLevel:9,palette:true,quality:90}).toFile(`public/images/marca/simbolo${suffix}.png`);
    if(!white){
      const full=await toAlpha({left:60,top:15,width:540,height:495});
      await sharp(full).resize({width:480}).png({compressionLevel:9,palette:true,quality:90}).toFile("public/images/marca/logo-vertical.png");
      // ícone do app: símbolo centrado em fundo branco
      const icon=await sharp(s).resize({width:420}).toBuffer(); const im=await sharp(icon).metadata();
      await sharp({create:{width:512,height:512,channels:4,background:"#ffffff"}}).composite([{input:icon,left:46,top:Math.round((512-im.height)/2)}]).png().toFile("src/app/icon.png");
      await sharp({create:{width:180,height:180,channels:4,background:"#ffffff"}}).composite([{input:await sharp(s).resize({width:150}).toBuffer(),gravity:"center"}]).png().toFile("src/app/apple-icon.png");
    }
  }
  console.log("ok");
})();
