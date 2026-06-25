/* NEKO HQ engine — bigger, cuter cat cafe.
   Host calls: NEKO.start(canvasEl, overlayEl, getState)
   getState(now) -> { office, headline, prompt(0/1), agents:[ {name, fur:{F,d,l,B,I,N,iris,s}, busy:0..5, tool} ] }
*/
window.NEKO = (function(){
  function start(canvas, overlay, getState){
    var x=canvas.getContext('2d'); x.imageSmoothingEnabled=false;
    var W=canvas.width, H=canvas.height, STEP=0, dimT=0;
    function p(X,Y,w,h,c){x.fillStyle=c;x.fillRect(X|0,Y|0,Math.ceil(w),Math.ceil(h));}
    function al(X,Y,w,h,c){x.fillStyle=c;x.fillRect(X|0,Y|0,Math.ceil(w),Math.ceil(h));}
    function ss(X,Y,w,h){al(X,Y,w,h,'rgba(40,28,16,0.20)');}
    function rr(X,Y,w,h,fill,out){var j,ins;
      for(j=0;j<h;j++){ins=(j===0||j===h-1)?1:0;p(X+ins,Y+j,w-2*ins,1,out);}
      for(j=1;j<h-1;j++){var i2=(j===1||j===h-2)?1:0;p(X+1+i2,Y+j,w-2-2*i2,1,fill);}}
    function box(X,Y,w,h,base,dk,lt,out){rr(X,Y,w,h,base,out);p(X+1,Y+1,w-2,1,lt);p(X+1,Y+h-2,w-2,1,dk);p(X+w-2,Y+2,1,h-4,dk);}
    var OUT='#241c14';
    var COL={
      wallA:'#f0e4cd',wallB:'#e8d9bf',wallC:'#dcc9a8',
      wain:'#bcae8c',wainTop:'#8a7250',base:'#6e4a28',
      floorA:'#b07c4e',floorB:'#9c6b3e',floorC:'#8a5d34',
      tableT:'#8a5630',tableTd:'#5e3a1e',tableTl:'#a06a3c',leg:'#46290f',
      lapK:'#cfd2d8',lapKd:'#9a9da3',lapKl:'#e7eaee',lapC:'#34394a',lapDk:'#23263a',
      scrG:'#10231b',scrT:'#0c140e',scrW:'#0e1b28',code:'#7be08f',codeB:'#6fb6ef',
      key:'#cfcfcf',keyDk:'#9a9a9a',
      mug:'#d9534f',mugDk:'#b23e3a',steam:'#eef6ff',
      pot:'#c2622f',potDk:'#974321',leaf:'#4aa552',leafDk:'#2f7a34',leafLt:'#62c168',vine:'#3f8f44',
      cushA:'#e58aa0',cushB:'#c96a82',cushC:'#f0a8b8',
      counter:'#7a4a26',counterT:'#8a5630',cake:'#f7c5d6',cakeIn:'#e89ab0',cherry:'#d23b54',cream:'#fff4ea',
      chrome:'#c9ced6',chromeDk:'#9098a2',mach:'#d34f4f',machDk:'#a83a3a',
      cb:'#26302a',cbF:'#6e4a28',ch1:'#f4c1d0',ch2:'#bfe0c2',ch3:'#bcd6f0',chalk:'#f4efe6',
      sky1:'#8fc7ef',sky2:'#a3d2f2',sky3:'#b6ddf5',sky4:'#c9e6f7',sun:'#ffd14a',sunG:'#ffe79a',cloud:'#ffffff',
      frame:'#6e4a28',sill:'#8a5e36',
      rug:'#7c4a8f',rug2:'#6a3d7c',rugLt:'#9a63ad',
      sign:'#5e3a1e',signL:'#7a4a26',signTxt:'#f3dcae',
      tree:'#7a5230',treeDk:'#5e3a1e',plaque:'#caa46a',plaqueDk:'#9a7a48',plaqueLt:'#e6cf9a',
      bunt:'#cfd2d8',f1:'#ef8aa0',f2:'#f2c463',f3:'#8fd0a0',f4:'#8fbfe6',f5:'#c69ce0'
    };
    var RES=[{F:'#9aa3b2',d:'#7c8698',l:'#bcc4d2',B:'#e6ebf2',I:'#f3a9bb',N:'#d97f96',iris:'#6fae9a',s:'#7c8698'},
             {F:'#efe6d3',d:'#d6ccb4',l:'#fbf6ea',B:'#fffaf0',I:'#f3a9bb',N:'#e07a92',iris:'#caa24a',s:null}];

    function cat(ox,oy,f,pose){
      var blink=(Math.floor(STEP/9)%13===0);
      ss(ox+3,oy+23,14,2);
      p(ox+15,oy+17,3,3,OUT); p(ox+15,oy+18,2,2,f.F);
      p(ox+16,oy+14,3,3,OUT); p(ox+16,oy+15,2,2,f.F);
      p(ox+15,oy+12,3,3,OUT); p(ox+15,oy+13,2,2,f.F);
      if(f.s){ p(ox+16,oy+13,1,1,f.s); p(ox+16,oy+16,1,1,f.s); }
      rr(ox+4,oy+12,12,11,f.F,OUT);
      p(ox+5,oy+21,10,1,f.d);
      rr(ox+7,oy+13,6,9,f.B,OUT);
      if(f.s){ p(ox+5,oy+15,1,4,f.s); p(ox+14,oy+15,1,4,f.s); }
      rr(ox+3,oy+3,14,11,f.F,OUT);
      p(ox+5,oy+4,10,1,f.l);
      p(ox+5,oy+12,10,1,f.d);
      p(ox+4,oy,2,1,OUT); p(ox+3,oy+1,4,1,OUT); p(ox+4,oy+1,2,1,f.F);
      p(ox+3,oy+2,4,1,f.F); p(ox+4,oy+2,2,1,f.I);
      p(ox+14,oy,2,1,OUT); p(ox+13,oy+1,4,1,OUT); p(ox+14,oy+1,2,1,f.F);
      p(ox+13,oy+2,4,1,f.F); p(ox+14,oy+2,2,1,f.I);
      if(f.s){ p(ox+9,oy+3,1,3,f.s); p(ox+7,oy+4,1,2,f.s); p(ox+12,oy+4,1,2,f.s); }
      rr(ox+6,oy+8,8,5,f.B,OUT);
      var ey=oy+6, exL=ox+6, exR=ox+11;
      if(pose==='sleep'||blink){ p(exL,ey+2,3,1,OUT); p(exR,ey+2,3,1,OUT); }
      else{ var dd=(pose==='read')?1:0;
        p(exL,ey,3,4,'#ffffff'); p(exR,ey,3,4,'#ffffff');
        p(exL,ey,3,1,OUT); p(exR,ey,3,1,OUT);
        p(exL,ey+1,3,2,f.iris); p(exR,ey+1,3,2,f.iris);
        p(exL+1,ey+1+dd,1,2,'#0e1118'); p(exR+1,ey+1+dd,1,2,'#0e1118');
        p(exL+2,ey+1,1,1,'#ffffff'); p(exR+2,ey+1,1,1,'#ffffff'); }
      p(ox+9,oy+10,2,1,f.N);
      p(ox+9,oy+11,1,1,f.d); p(ox+10,oy+11,1,1,f.d);
      var py=oy+22;
      if(pose==='walk'){ var k=Math.floor(STEP/2)%2;
        p(ox+6,py,3,1,f.F); p(ox+11,py,3,1,f.F);
        if(k===0) p(ox+5,py,2,1,f.F); else p(ox+13,py,2,1,f.F);
        p(ox+6,py-1,3,1,f.F); p(ox+11,py-1,3,1,f.F);
      } else if(pose==='read'){
        rr(ox+5,oy+18,10,5,'#e9e7df',OUT); p(ox+10,oy+18,1,5,'#c4c1b8');
        p(ox+6,oy+20,3,1,'#b7b4ab'); p(ox+11,oy+20,3,1,'#b7b4ab');
        p(ox+6,py,3,1,f.F); p(ox+11,py,3,1,f.F);
      } else { var k2=Math.floor(STEP/3)%2;
        p(ox+6,py-(pose==='type'&&k2===0?1:0),3,2,f.F);
        p(ox+11,py-(pose==='type'&&k2===1?1:0),3,2,f.F);
        p(ox+7,py+1,1,1,f.d); p(ox+12,py+1,1,1,f.d); }
      if(pose==='sleep' && Math.floor(STEP/12)%2===0){ p(ox+17,oy,1,1,OUT); p(ox+19,oy-2,1,1,OUT); }
      if(pose==='type' && Math.floor(STEP/10)%3===0){ rr(ox+6,oy-5,9,4,'#ffffff',OUT); p(ox+8,oy-3,1,1,OUT); p(ox+10,oy-3,1,1,OUT); p(ox+12,oy-3,1,1,OUT); }
    }

    function laptop(lx,ly,tool){
      var sc=COL.scrG, cc=COL.code;
      if(tool==='Bash'){ sc=COL.scrT; cc=COL.code; }
      else if(tool==='WebSearch'||tool==='WebFetch'){ sc=COL.scrW; cc=COL.codeB; }
      box(lx,ly-7,14,8,COL.lapC,COL.lapDk,'#454b60',OUT);
      p(lx+1,ly-6,12,6,sc);
      for(var q=0;q<3;q++){ var ax=lx+2+((STEP+q*3)%9); p(ax,ly-5+q*1.6,4,1,q%2?cc:'#3a7f55'); }
      box(lx-1,ly+1,16,3,COL.lapK,COL.lapKd,COL.lapKl,OUT);
    }

    function tableCat(cx,dy,fur,busy,tool){
      ss(cx-24,dy+13,48,3);
      var pose = busy>0 ? (((tool==='Read'||tool==='WebSearch')) ? 'read':'type') : 'sleep';
      cat(cx-10, dy-22, fur, pose);
      box(cx-25,dy,50,4,COL.tableT,COL.tableTd,COL.tableTl,OUT);
      p(cx-3,dy+4,6,11,COL.leg); p(cx-9,dy+15,18,2,COL.leg);
      if(pose!=='read') laptop(cx-7, dy-1, tool);
      box(cx+13,dy-4,4,4,COL.mug,COL.mugDk,'#e9817d',OUT);
      if(busy>0 && Math.floor(STEP/6)%2===0){ p(cx+14,dy-6,1,1,COL.steam); }
      box(cx-13,dy+5,26,6,COL.plaque,COL.plaqueDk,COL.plaqueLt,OUT);
    }

    function layout(n){
      var pos=[]; if(n<=0) return pos;
      var rows=(n<=4)?1:2, perRow=Math.ceil(n/rows), xs=70, xe=276, i;
      for(var r=0;r<rows;r++){
        var cnt=(r<rows-1)?perRow:(n-perRow*r); if(cnt<=0) continue;
        var topY=(r===0)?150:120, off=(rows>1 && r===1)?28:0;
        for(var c=0;c<cnt;c++){
          var fx=(cnt===1)?(xs+xe)/2:xs+(xe-xs)*c/(cnt-1);
          fx+=off; if(fx>xe) fx=xe;
          pos.push({x:Math.round(fx),topY:topY});
        }
      }
      return pos;
    }

    function bunting(){
      p(0,9,W,1,'#7a6e58');
      var cols=[COL.f1,COL.f2,COL.f3,COL.f4,COL.f5], i=0, fx;
      for(fx=6;fx<W-8;fx+=16){ var c=cols[(i++)%5];
        p(fx,10,8,1,c); p(fx+1,11,6,1,c); p(fx+2,12,4,1,c); p(fx+3,13,2,1,c); }
    }

    function sign(){
      box(126,2,64,15,COL.sign,'#3e260f',COL.signL,OUT);
      // paw
      p(140,9,4,3,COL.signTxt); p(139,7,1,1,COL.signTxt); p(141,6,1,1,COL.signTxt); p(143,6,1,1,COL.signTxt); p(145,7,1,1,COL.signTxt);
      // cup
      box(150,7,7,6,COL.cream,'#d8c5b0','#ffffff','#3e260f'); p(157,8,2,2,'#d8c5b0');
      // heart
      p(165,6,2,2,COL.f1); p(168,6,2,2,COL.f1); p(165,8,5,1,COL.f1); p(166,9,3,1,COL.f1); p(167,10,1,1,COL.f1);
      p(176,7,3,3,COL.signTxt);
    }

    function windowC(X,Y,w,h){
      box(X-2,Y-2,w+4,h+4,COL.sill,COL.frame,'#9a6a3e',OUT);
      var bands=[COL.sky1,COL.sky2,COL.sky3,COL.sky4], bh=Math.floor(h/4), i;
      for(i=0;i<4;i++){ p(X,Y+i*bh,w,(i===3?h-3*bh:bh),bands[i]); }
      p(X+w-13,Y+4,8,8,COL.sunG); p(X+w-12,Y+5,6,6,COL.sun);
      p(X+5,Y+8,10,3,COL.cloud); p(X+9,Y+5,8,3,COL.cloud);
      p(X+Math.floor(w/2)-1,Y,2,h,COL.frame); p(X,Y+Math.floor(h/2)-1,w,2,COL.frame);
      p(X-3,Y+h+2,w+6,2,'#8a5e36');
      // little potted plant on sill
      box(X+4,Y+h+1,6,4,COL.pot,COL.potDk,'#d97a45',OUT); p(X+3,Y+h-2,8,3,COL.leaf); p(X+5,Y+h-4,4,2,COL.leafLt);
    }

    function chalkboard(X,Y,w,h){
      box(X,Y,w,h,COL.cb,'#1c241f','#34403a',COL.cbF);
      p(X+5,Y+5,w-10,1,COL.chalk);
      p(X+5,Y+10,3,3,COL.ch1); p(X+10,Y+11,w-22,1,COL.chalk);
      p(X+5,Y+16,3,3,COL.ch2); p(X+10,Y+17,w-26,1,COL.chalk);
      p(X+5,Y+22,3,3,COL.ch3); p(X+10,Y+23,w-20,1,COL.chalk);
      p(X+w-12,Y+h-8,2,2,COL.ch1); p(X+w-9,Y+h-8,2,2,COL.ch1); p(X+w-12,Y+h-6,5,1,COL.ch1);
    }

    function hang(X){
      p(X+3,0,1,5,'#5a5044');
      box(X,5,8,4,COL.pot,COL.potDk,'#d97a45',OUT);
      var i; for(i=0;i<4;i++){ p(X+1+i*2,9,1,4+(i%2)*3,COL.vine); p(X+1+i*2,9+(4+(i%2)*3),1,1,COL.leafLt); }
    }

    function plant(X,Y){
      ss(X,Y+12,12,2);
      box(X+1,Y+6,8,8,COL.pot,COL.potDk,'#d97a45',OUT);
      p(X,Y+2,12,4,COL.leafDk); p(X+2,Y,8,4,COL.leaf); p(X+3,Y-2,6,3,COL.leafLt);
      p(X+1,Y+3,3,2,COL.leaf); p(X+8,Y+3,3,2,COL.leaf);
    }

    function counter(){
      ss(2,116,72,3);
      // body
      p(2,96,68,22,COL.counter); p(2,96,68,1,'#6e4420');
      box(2,92,68,5,COL.counterT,'#5e3a1e','#a06a3c',OUT);
      // wood front panels
      p(20,99,1,16,'#5e3a1e'); p(46,99,1,16,'#5e3a1e');
      // espresso machine
      box(8,78,20,14,COL.mach,COL.machDk,'#e07a7a',OUT);
      p(11,82,14,5,COL.chrome); p(12,83,12,3,'#0e231a');
      p(15,92,2,4,COL.chromeDk); p(14,96,4,1,COL.chromeDk);
      p(24,80,2,2, (STEP%20<10)?'#ffe79a':'#caa42f');
      if(Math.floor(STEP/5)%2===0){ p(16,76,1,2,COL.steam); }
      // cake stand
      box(40,84,16,3,COL.cream,'#d8c5b0','#ffffff',OUT); p(47,87,2,4,'#d8c5b0'); p(44,91,8,1,'#d8c5b0');
      rr(42,79,12,5,COL.cake,COL.cakeIn); p(43,80,10,1,COL.cream); p(48,77,1,2,COL.cherry);
    }

    function catTree(){
      var X=290;
      ss(X-2,116,26,3);
      p(X+6,40,6,78,COL.tree); p(X+6,40,2,78,COL.treeDk);
      box(X,104,18,5,COL.tree,COL.treeDk,'#a06a3c',OUT);
      box(X+2,72,14,5,COL.tree,COL.treeDk,'#a06a3c',OUT);
      box(X+1,40,16,5,COL.tree,COL.treeDk,'#a06a3c',OUT);
      // cushion + napping resident cat on top
      rr(X+2,36,14,4,COL.cushA,COL.cushB);
      cat(X+0,18,RES[0],'sleep');
    }

    function cushionCat(X,Y,fur){
      rr(X-2,Y+20,22,5,COL.cushA,COL.cushB); p(X+0,Y+21,16,1,COL.cushC);
      cat(X,Y,fur,'sleep');
    }

    function rug(){
      var X=84,Y=150,w=150,h=26;
      rr(X,Y,w,h,COL.rug,COL.rug2); rr(X+6,Y+4,w-12,h-8,COL.rugLt,COL.rug2); rr(X+12,Y+8,w-24,h-16,COL.rug,COL.rug2);
    }

    function lights(ob){
      var glow=0.02+ob*0.05, xs=[96,224], i, d;
      for(i=0;i<xs.length;i++){ var lx=xs[i];
        for(d=0;d<5;d++){ al(lx-7-d*4,16+d*18,15+d*8,18,'rgba(255,225,150,'+glow.toFixed(3)+')'); }
      }
    }

    function vignette(){
      al(0,0,W,8,'rgba(20,14,8,0.12)'); al(0,H-8,W,8,'rgba(20,14,8,0.16)');
      al(0,0,6,H,'rgba(20,14,8,0.10)'); al(W-6,0,6,H,'rgba(20,14,8,0.10)');
    }
    function zee(X,Y,c){ p(X,Y,4,1,c); p(X+3,Y+1,1,1,c); p(X+2,Y+2,1,1,c); p(X+1,Y+3,1,1,c); p(X,Y+4,4,1,c); }

    var labels=[];
    function syncLabels(arr){
      var i;
      while(labels.length<arr.length){ var d=document.createElement('div'); d.className='nk-name'; if(overlay) overlay.appendChild(d); labels.push(d); }
      for(i=0;i<labels.length;i++){
        if(i<arr.length){ var L=arr[i]; if(labels[i].textContent!==L.name) labels[i].textContent=L.name;
          labels[i].style.display='block'; labels[i].style.left=(L.x/W*100).toFixed(2)+'%'; labels[i].style.top=(L.y/H*100).toFixed(2)+'%';
        } else { labels[i].style.display='none'; } }
    }

    function frame(now){
      var st=getState(now)||{}; var agents=st.agents||[];
      if(agents.length>8) agents=agents.slice(0,8);
      var ob=0,i; for(i=0;i<agents.length;i++){ if((agents[i].busy||0)>ob) ob=agents[i].busy; }
      dimT += ((ob/5)-dimT)*0.07;
      // background
      p(0,0,W,32,COL.wallA); p(0,32,W,34,COL.wallB); p(0,66,W,52,COL.wallC);
      p(0,112,W,6,COL.wain); p(0,112,W,1,COL.wainTop); p(0,118,W,4,COL.base);
      p(0,122,W,24,COL.floorC); p(0,146,W,22,COL.floorB); p(0,168,W,24,COL.floorA);
      for(var fy=128;fy<H;fy+=8){ p(0,fy,W,1,'rgba(60,38,18,0.22)'); }
      for(var fx=18;fx<W;fx+=24){ p(fx,122,1,70,'rgba(60,38,18,0.16)'); }
      rug();
      bunting(); sign();
      windowC(214,28,72,34); chalkboard(92,26,72,34);
      hang(58); hang(296);
      counter(); catTree();
      cushionCat(40,128,RES[1]);
      plant(2,150);
      // agents
      var pos=layout(agents.length);
      var order=[]; for(i=0;i<pos.length;i++) order.push(i);
      order.sort(function(a,b){return pos[a].topY-pos[b].topY;});
      var lab=[];
      order.forEach(function(idx){ var pz=pos[idx], a=agents[idx]||{};
        tableCat(pz.x, pz.topY, a.fur||RES[0], a.busy||0, a.tool||null);
        lab.push({x:pz.x, y:pz.topY+8, name:(a.name||'?')});
      });
      // new task banner note on chalkboard
      if(st.prompt && Math.floor(STEP/5)%2===0){ p(150,30,4,3,COL.f1); }
      lights(ob);
      var dim=Math.max(0,(0.42-dimT))*0.5; if(dim>0.01) al(0,0,W,H,'rgba(12,10,24,'+dim.toFixed(3)+')');
      if(dimT<0.12){ zee(150,40+(Math.floor(STEP/6)%2),'#d8ccec'); zee(156,33,'#d8ccec'); }
      vignette();
      syncLabels(lab);
      STEP++;
      setTimeout(function(){requestAnimationFrame(frame);},70);
    }
    requestAnimationFrame(frame);
  }
  return {start:start};
})();
