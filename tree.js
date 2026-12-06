/* A little tree made of light. All artwork is drawn locally; no WebGL or CDN. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  let seed = 12252026;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  class ChristmasScene {
    constructor(treeCanvas, snowCanvas) {
      this.canvas = treeCanvas;
      this.ctx = treeCanvas.getContext('2d');
      this.snowCanvas = snowCanvas;
      this.snowCtx = snowCanvas.getContext('2d');
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.reduced = this.motion.matches;
      this.snowEnabled = !this.reduced;
      this.lit = false;
      this.light = 0;
      this.time = 0;
      this.pointer = 0;
      this.rotation = 0;
      this.bursts = [];
      this.points = [];
      this.garland = [];
      this.ground = [];
      this.flakes = [];
      this.palette = ['#a8b181', '#cfc083', '#edcc82', '#f4d28a', '#ffe2a2', '#fff1ce'];
      this.sprite = this.makeGlow();
      this.makeTree();
      this.resize();
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(treeCanvas.parentElement);
      window.addEventListener('resize', () => this.resize(), {passive: true});
      window.addEventListener('pointermove', e => {
        if (e.pointerType === 'mouse') this.pointer = (e.clientX / innerWidth - .5) * .15;
      }, {passive: true});
      document.addEventListener('visibilitychange', () => {
        cancelAnimationFrame(this.frame);
        if (!document.hidden) { this.last = 0; this.tick(0); }
      });
      this.motion.addEventListener('change', e => {
        this.reduced = e.matches;
        if (e.matches) this.time = 0;
        cancelAnimationFrame(this.frame);
        this.last = 0;
        this.tick(0);
      });
      this.tick(0);
    }

    makeGlow() {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 64;
      const c = canvas.getContext('2d');
      const gradient = c.createRadialGradient(32,32,0,32,32,32);
      gradient.addColorStop(0,'#fff8df');
      gradient.addColorStop(.06,'#fff0bd');
      gradient.addColorStop(.17,'#f8d37baa');
      gradient.addColorStop(.45,'#d5ae4e25');
      gradient.addColorStop(1,'#c4984000');
      c.fillStyle = gradient;
      c.fillRect(0,0,64,64);
      return canvas;
    }

    makeTree() {
      // Layered branches with feather-like needles keep the silhouette organic.
      for (let layer = 0; layer < 13; layer++) {
        const level = (layer + 1) / 13;
        const branches = 8 + Math.floor(level * 11);
        for (let branch = 0; branch < branches; branch++) {
          const direction = branch / branches * TAU + layer * 2.39;
          const length = Math.pow(level,.86) * (.85 + random() * .15);
          for (let i = 0; i < 44; i++) {
            const u = (i + random()) / 44;
            const radius = length * u;
            const y = level - .14 * Math.pow(1-u,1.4) - .024 * Math.pow(u,8);
            const twist = direction + Math.sin(u * 2.5) * .11;
            for (let side = -1; side <= 1; side++) {
              const needle = (1-u) * .065 * (random() * .8 + .2);
              const x = Math.cos(twist) * radius + Math.cos(twist + Math.PI/2) * needle * side;
              const z = Math.sin(twist) * radius + Math.sin(twist + Math.PI/2) * needle * side;
              this.points.push({x,z,y:y - random()*.018 - needle*.25,size:.45+random()*.8,phase:random()*TAU,color:Math.floor(random()*5)});
            }
          }
        }
      }
      for (let i=0;i<1800;i++) {
        const y = Math.pow(random(),.72);
        const a = random()*TAU;
        const r = Math.pow(y,.9) * Math.sqrt(random()) * .8;
        this.points.push({x:Math.cos(a)*r,z:Math.sin(a)*r,y,size:.35+random()*.6,phase:random()*TAU,color:Math.floor(random()*4)});
      }
      for(let i=0;i<950;i++) {
        const y=i/950;
        const angle=y*TAU*4.7+.4;
        const r=Math.pow(y,.88)*1.015;
        this.garland.push({x:Math.cos(angle)*r,z:Math.sin(angle)*r,y,bulb:i%17===0});
      }
      for(let i=0;i<1300;i++) {
        const a=random()*TAU, r=Math.pow(random(),.6)*1.35;
        this.ground.push({x:Math.cos(a)*r,z:Math.sin(a)*r,size:.35+random()*.85,phase:random()*TAU});
      }
      for(let i=0;i<90;i++) this.flakes.push({x:random(),y:random(),r:.4+random()*1.25,speed:.012+random()*.023,phase:random()*TAU});
    }

    resize() {
      const rect=this.canvas.getBoundingClientRect();
      this.w=rect.width; this.h=rect.height;
      const dpr=Math.min(devicePixelRatio||1,2);
      this.canvas.width=Math.round(this.w*dpr); this.canvas.height=Math.round(this.h*dpr);
      this.ctx.setTransform(dpr,0,0,dpr,0,0);
      this.sw=innerWidth; this.sh=innerHeight;
      this.snowCanvas.width=Math.round(this.sw*dpr); this.snowCanvas.height=Math.round(this.sh*dpr);
      this.snowCtx.setTransform(dpr,0,0,dpr,0,0);
      this.radius=Math.min(this.w*.435,this.h*.43);
      this.treeHeight=this.h*.80;
      this.top=this.h*.08;
      this.starY=this.h*.045;
      this.draw();
    }

    project(x,y,z) {
      const cos=Math.cos(this.rotation), sin=Math.sin(this.rotation);
      const rx=x*cos-z*sin, rz=x*sin+z*cos;
      const perspective=1+rz*.045;
      return {x:this.w*.46+rx*this.radius*perspective,y:this.top+y*this.treeHeight+rz*this.radius*.10,z:rz};
    }

    illuminate() { this.lit=true; this.burst(.5,.48,100); if(this.reduced) {this.light=1;this.draw();} }
    wish() { this.burst(.46,.045,150); if(this.reduced) this.draw(); }
    setSnow(value) {this.snowEnabled=value;this.drawSnow(0);}
    burst(x,y,count) {
      if(this.reduced) return;
      for(let i=0;i<count;i++) {
        const a=random()*TAU,speed=35+random()*140;
        this.bursts.push({x:x*this.w,y:y*this.h,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-15,life:1,decay:.25+random()*.25,size:2+random()*2});
      }
    }

    drawStar() {
      const ctx=this.ctx,x=this.w*.46,y=this.starY;
      const breath=this.reduced?1:1+Math.sin(this.time*1.25)*.07;
      const size=Math.min(43,this.h*.052)*breath;
      ctx.globalAlpha=.6;
      ctx.drawImage(this.sprite,x-size*2,y-size*2,size*4,size*4);
      ctx.globalAlpha=1;
      ctx.fillStyle='#f9e4b4';
      ctx.beginPath();
      for(let i=0;i<16;i++) {
        const a=i*Math.PI/8-Math.PI/2;
        const r=i%2?size*.075:(i%4===0?size:size*.53);
        const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*(i%4===0?1.25:1);
        if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.closePath();ctx.fill();
      ctx.fillStyle='#fff9e8';ctx.beginPath();ctx.arc(x,y,2.3,0,TAU);ctx.fill();
    }

    draw(dt=0) {
      if(!this.ctx||!this.w) return;
      const ctx=this.ctx;
      ctx.clearRect(0,0,this.w,this.h);
      this.rotation=this.time*.065+this.pointer;
      const center=this.w*.46,base=this.top+this.treeHeight;
      ctx.save();ctx.translate(center,base);ctx.scale(1,.14);
      const glow=ctx.createRadialGradient(0,0,0,0,0,this.radius*1.38);
      glow.addColorStop(0,'#c7ae3520');glow.addColorStop(.5,'#c7ae350b');glow.addColorStop(1,'#c7ae3500');
      ctx.fillStyle=glow;ctx.fillRect(-this.radius*1.4,-this.radius*1.4,this.radius*2.8,this.radius*2.8);ctx.restore();
      ctx.strokeStyle='#d8ba7750';ctx.lineWidth=.65;ctx.beginPath();ctx.ellipse(center,base+3,this.radius*1.18,this.radius*.065,0,0,TAU);ctx.stroke();
      for(const p of this.ground) {
        ctx.globalAlpha=(.25+Math.sin(p.phase+this.time)*.12);
        ctx.fillStyle='#ecd596';
        ctx.fillRect(center+p.x*this.radius,base+p.z*this.radius*.08,p.size,p.size);
      }
      ctx.globalCompositeOperation='lighter';
      for(const p of this.points) {
        const q=this.project(p.x,p.y,p.z);
        const twinkle=.73+Math.sin(p.phase+this.time*(.6+p.size))*.27;
        const depth=.6+(q.z+1)*.2;
        ctx.globalAlpha=Math.min(1,twinkle*depth*(.88+this.light*.25));
        ctx.fillStyle=this.palette[Math.min(5,p.color+1+(this.light>.5?1:0))];
        const s=p.size*(this.w<550?1:1.2);
        ctx.fillRect(q.x,q.y,s,s);
        if(p.phase>6.20) {
          const glowSize=8+this.light*5;
          ctx.drawImage(this.sprite,q.x-glowSize/2,q.y-glowSize/2,glowSize,glowSize);
        }
      }
      let previous;
      for(const p of this.garland) {
        const q=this.project(p.x,p.y,p.z);
        ctx.globalAlpha=(q.z>0?.95:.32)*(.85+this.light*.15);
        if(previous) {ctx.strokeStyle='#e9c78a';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(previous.x,previous.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
        if(p.bulb) {
          const size=(q.z>0?24:12)*(1+this.light*.45);
          ctx.drawImage(this.sprite,q.x-size/2,q.y-size/2,size,size);
          ctx.fillStyle='#fff0c2';ctx.beginPath();ctx.arc(q.x,q.y,q.z>0?1.6:1,0,TAU);ctx.fill();
        }
        previous=q;
      }
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='source-over';
      this.drawStar();
      for(const p of this.bursts) {
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=14*dt;p.life-=p.decay*dt;
        if(p.life>0){ctx.globalAlpha=p.life;ctx.drawImage(this.sprite,p.x-5,p.y-5,p.size*4,p.size*4);}
      }
      this.bursts=this.bursts.filter(p=>p.life>0);
      ctx.globalAlpha=1;
    }

    drawSnow(dt) {
      const c=this.snowCtx;
      c.clearRect(0,0,this.sw,this.sh);
      if(!this.snowEnabled)return;
      for(const p of this.flakes) {
        if(!this.reduced) {p.y+=p.speed*dt;p.x+=Math.sin(this.time*.15+p.phase)*.003*dt;}
        if(p.y>1.02){p.y=-.02;p.x=random();}
        const x=(p.x+Math.sin(this.time*.3+p.phase)*.006)*this.sw,y=p.y*this.sh;
        c.globalAlpha=.12+p.r*.16;c.fillStyle='#e4e9d8';c.beginPath();c.arc(x,y,p.r,0,TAU);c.fill();
      }
      c.globalAlpha=1;
    }

    tick(timestamp) {
      if(document.hidden)return;
      const interval=1000/30;
      if(!this.last||timestamp-this.last>=interval) {
        const dt=this.last?Math.min((timestamp-this.last)/1000,.07):0;
        this.last=timestamp;
        if(!this.reduced)this.time+=dt;
        this.light+=((this.lit?1:0)-this.light)*Math.min(1,dt*1.6);
        this.draw(dt);this.drawSnow(dt);
      }
      if(!this.reduced)this.frame=requestAnimationFrame(t=>this.tick(t));
    }
  }
  window.ChristmasScene=ChristmasScene;
})();
