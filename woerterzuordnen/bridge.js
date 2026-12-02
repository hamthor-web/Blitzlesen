(() => {
  'use strict';

  const assetBase = new URL('bruecke/', document.currentScript.src);
  const poses = [
    [0,87,207,55.2,205.92],
    [87,83,206,34.56,204.96],
    [170,114,197,31.44,196.32],
    [284,87,207,55.2,205.92],
    [371,107,207,55.2,205.92],
    [478,113,207,57.36,205.92],
  ];
  const startX = 326;
  const shoreX = 830;
  const firstArchCube = 8;
  const farBankCube = 20;
  const spacing = (shoreX - startX) / farBankCube;
  const groundY = 713;
  const archHeight = 68;
  const spriteHeight = 112;
  const hopHeight = 18;
  const headroom = 12;
  const cubeWidth = 24.5;
  const cubeHeight = cubeWidth * 141 / 162;
  const cubeToeX = cubeWidth * 320 / 405;
  const cubeToeY = cubeHeight * 41 / 352;
  const hopMs = 132;
  const buildDelay = 240;
  const buildMs = 420;
  const poseTimeline = [
    [0,9,0,0],[0,5,0,7],[1,6,-5,7],[2,8,-4,1],[2,11,1,1],
    [2,5,1,-8],[1,5,5,-8],[3,6,4,0],[4,6,-3,2],[5,7,-3,0],[5,23,0,0]
  ];

  const finale = [];
  for (const [pose, count, begin, end] of poseTimeline) {
    for (let frame=0; frame<count; frame++) {
      const part = frame / Math.max(1,count-1);
      finale.push({pose, angle:begin+(end-begin)*smooth(part), end:Math.round((finale.length+1)*100/24)*10});
    }
  }
  const finaleLength = finale.at(-1).end;

  function loadImage(name) {
    return new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = new URL(name,assetBase).href;
    });
  }

  function smooth(value) {
    return value * value * (3 - 2 * value);
  }

  window.createMatchingBridge = function (canvas) {
    const ctx = canvas.getContext('2d');
    let assets;
    let landscape, cube, sprites;
    let round = null;
    let animationId;
    let width, height, readingScale, fontFamily;

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      if (round?.start == null || !bounds.width || !bounds.height) return;
      width = bounds.width;
      height = bounds.height;
      const pixelRatio = Math.min(devicePixelRatio || 1,2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      const style = getComputedStyle(canvas);
      fontFamily = style.fontFamily;
      readingScale = Number(style.getPropertyValue('--reading-scale')) || 1;
      render(performance.now());
    }

    function worldX(index) {
      return startX + spacing * index;
    }
    function trackY(index) {
      if (index < firstArchCube || index >= farBankCube) return groundY;
      const part = (index - (firstArchCube - 1)) / (farBankCube - (firstArchCube - 1));
      return groundY - archHeight * Math.sin(Math.PI * part) ** 2;
    }
    function drawLandscape(left, right) {
      ctx.drawImage(landscape,0,0);
      // Mirror the outer meadow for a continuous route beyond the edge of the painting.
      const strip = 255;
      const start = landscape.width;
      const first = Math.max(0,Math.floor((left-start)/strip));
      const last = Math.floor((right-start)/strip);
      for (let tile=first; tile<=last; tile++) {
        const x = start + tile * strip;
        ctx.save();
        ctx.translate(x + (tile%2 === 0 ? strip : 0),0);
        if (tile%2 === 0) ctx.scale(-1,1);
        ctx.drawImage(landscape,start-strip,0,strip,landscape.height,0,0,strip,landscape.height);
        ctx.restore();
      }
    }
    function drawCube(index, progress) {
      const x = worldX(index)-cubeToeX;
      const y = trackY(index)-cubeToeY;
      const lift = groundY-trackY(index);
      ctx.save();
      ctx.globalAlpha = progress;
      ctx.fillStyle = lift > 0 ? "#21557648" : "#324e4255";
      ctx.beginPath();
      ctx.ellipse(x+cubeWidth*.52,groundY-cubeToeY+cubeHeight-1,12.3,2.7,0,0,Math.PI*2);
      ctx.fill();
      ctx.translate(0,(1-progress)*7);
      ctx.drawImage(cube,x,y,cubeWidth,cubeHeight);
      if (round.ends.has(index)) drawCubeNumber(index,x,y);
      ctx.restore();
    }
    function drawCubeNumber(index,x,y) {
      // Center the number on the blue face of the original cube crop.
      const frontCenterX = x + cubeWidth * 141 / 405;
      const frontCenterY = y + cubeHeight * 210 / 352;
      const labelWidth = cubeWidth * .57;
      const label = String(index);
      ctx.font = `800 ${11.8 * readingScale}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = "#18364b";
      ctx.fillStyle = "#fffdf2";
      ctx.strokeText(label,frontCenterX,frontCenterY,labelWidth);
      ctx.fillText(label,frontCenterX,frontCenterY,labelWidth);
    }
    function drawCharacter(x,y,pose,angle) {
      const [sourceX,width,height,anchorX,anchorY] = poses[pose];
      const scale = spriteHeight / poses[0][2];
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle*Math.PI/180);
      ctx.drawImage(sprites,sourceX,0,width,height,-anchorX*scale,-anchorY*scale,width*scale,height*scale);
      ctx.restore();
    }

    function render(now) {
      const elapsed = Math.max(0,(round.pausedAt ?? now)-round.start);
      const buildTime = round.previous < round.best ? buildDelay + buildMs : 0;
      const {score: current, best} = round;
      const hopTime = current * hopMs;
      const jumpTime = Math.max(0,elapsed-buildTime);
      const location = Math.min(current,jumpTime/hopMs);
      const jumping = jumpTime < hopTime && elapsed >= buildTime;
      const landedAt = Math.floor(location);
      const phase = location - landedAt;
      const idleOnGrass = location === 0;
      const x = worldX(location);
      const floorY = landedAt === 0 ? groundY + 9 : trackY(landedAt);
      const nextY = trackY(landedAt+1);
      const y = idleOnGrass ? floorY
        : floorY + (nextY-floorY)*phase - (jumping ? Math.sin(phase*Math.PI)*hopHeight : 0);
      const extra = Math.max(0,jumpTime-hopTime);
      const finishing = current > 0 && elapsed >= buildTime + hopTime;
      if (finishing && !round.ends.has(current)) {
        round.ends.add(current);
        round.onLand();
      }
      const sprite = finishing
        ? (finale.find(frame => extra < frame.end) ?? finale.at(-1))
        : {pose:jumping && phase>.23 && phase<.78 ? 1 : 0,angle:jumping ? Math.sin(phase*Math.PI)*-6 : 0};
      const zoom = Math.min(Math.max(width/850,1.40), height/(archHeight+hopHeight+spriteHeight+headroom+30));
      const visible = width/zoom;
      const baseLeft = Math.max(0,startX-visible*.32);
      const followPosition = .59 + .27*Math.min(1,Math.max(0,(width-420)/550));
      const left = Math.max(baseLeft,x-visible*followPosition);
      const visibleHeight = height/zoom;
      const aboveGround = Math.max(visibleHeight*.67,archHeight+hopHeight+spriteHeight+headroom);
      const top = groundY-aboveGround;
      ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
      ctx.clearRect(0,0,width,height);
      ctx.scale(zoom,zoom);
      ctx.translate(-left,-top);
      ctx.save();
      const backgroundScale = Math.max(
        aboveGround/groundY,
        (visibleHeight-aboveGround)/(landscape.height-groundY)
      );
      ctx.translate(0,groundY*(1-backgroundScale));
      ctx.scale(1,backgroundScale);
      drawLandscape(left,left+visible);
      ctx.restore();
      const firstCube = Math.max(1,Math.floor((left-startX)/spacing));
      const lastCube = Math.min(best,Math.ceil((left+visible-startX)/spacing)+1);
      for (let n=firstCube; n<=lastCube; n++) {
        const newCube = buildTime && n>round.previous;
        const offset = newCube ? (n-round.previous-1)/(best-round.previous)*buildMs*.52 : 0;
        const progress = newCube
          ? smooth(Math.min(1,Math.max(0,(elapsed-buildDelay-offset)/(buildMs*.48))))
          : 1;
        if (progress>0) drawCube(n,progress);
      }
      drawCharacter(x,y,sprite.pose,sprite.angle);
      return elapsed < buildTime+hopTime+(current ? finaleLength : 0);
    }
    function tick(now) {
      if (render(now)) animationId = requestAnimationFrame(tick);
    }
    function stop() {
      round = null;
      cancelAnimationFrame(animationId);
      canvas.hidden = true;
    }

    async function play(progress,onLand) {
      stop();
      if (!ctx) return false;
      const current = { ...progress, ends: new Set(progress.ends), onLand };
      round = current;
      try {
        assets ??= Promise.all(['flusslandschaft.webp','wuerfel.webp','wuerstchen.webp'].map(loadImage));
        [landscape,cube,sprites] = await assets;
      } catch {
        assets = undefined;
        if (round === current) stop();
        return false;
      }
      if (round !== current) return false;
      current.start = performance.now();
      if (document.hidden) current.pausedAt = current.start;
      canvas.hidden = false;
      resize();
      if (current.pausedAt == null) animationId = requestAnimationFrame(tick);
      return true;
    }

    document.addEventListener('visibilitychange',() => {
      if (round?.start == null) return;
      if (document.hidden) {
        round.pausedAt = performance.now();
        cancelAnimationFrame(animationId);
      } else if (round.pausedAt != null) {
        const now = performance.now();
        round.start += now-round.pausedAt;
        delete round.pausedAt;
        tick(now);
      }
    });
    if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize',resize);
    return {play,stop,resize};
  };
})();
