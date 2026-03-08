// ========== UTILS ==========
const NEON = '#00ffe1';
const RED = '#ff1e1e';
const DIM = 'rgba(0,255,225,0.15)';
let totalScore = 0;
let sessions = 0;

function pad(n, len=3) { return String(Math.floor(n)).padStart(len,'0'); }
function updateGlobal(pts) {
  totalScore += pts;
  document.getElementById('total-score').textContent = pad(totalScore, 6);
}

// ========== SNAKE ==========
let snakeGame = null;
function startSnake() {
  document.getElementById('snake-overlay').classList.add('hidden');
  sessions++;
  document.getElementById('sessions').textContent = pad(sessions);
  if (snakeGame) cancelAnimationFrame(snakeGame.raf);
  const c = document.getElementById('snake-canvas');
  const ctx = c.getContext('2d');
  const SZ = 16, COLS = 20, ROWS = 20;
  let snake = [{x:10, y:10}];
  let dir = {x:1, y:0}, ndir = {x:1, y:0};
  let food = randomFood();
  let score = 0, hiScore = parseInt(document.getElementById('snake-hi').textContent)||0;
  let last = 0, speed = 120;

  function randomFood() {
    return { x: Math.floor(Math.random()*COLS), y: Math.floor(Math.random()*ROWS) };
  }

  function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0,0,320,320);
    // grid
    ctx.strokeStyle = DIM;
    ctx.lineWidth = 0.3;
    for(let i=0;i<=COLS;i++){ctx.beginPath();ctx.moveTo(i*SZ,0);ctx.lineTo(i*SZ,320);ctx.stroke();}
    for(let j=0;j<=ROWS;j++){ctx.beginPath();ctx.moveTo(0,j*SZ);ctx.lineTo(320,j*SZ);ctx.stroke();}
    // food
    ctx.shadowBlur = 12; ctx.shadowColor = RED;
    ctx.fillStyle = RED;
    ctx.fillRect(food.x*SZ+2, food.y*SZ+2, SZ-4, SZ-4);
    ctx.shadowBlur = 0;
    // snake
    snake.forEach((seg, i) => {
      const alpha = 0.4 + 0.6*(i/snake.length);
      ctx.shadowBlur = i===snake.length-1?16:0;
      ctx.shadowColor = NEON;
      ctx.fillStyle = i===snake.length-1 ? NEON : `rgba(0,255,225,${alpha})`;
      ctx.fillRect(seg.x*SZ+1, seg.y*SZ+1, SZ-2, SZ-2);
    });
    ctx.shadowBlur=0;
  }

  function loop(ts) {
    if(ts - last > speed) {
      last = ts;
      dir = {...ndir};
      const head = { x: snake[snake.length-1].x + dir.x, y: snake[snake.length-1].y + dir.y };
      if(head.x<0||head.x>=COLS||head.y<0||head.y>=ROWS||snake.some(s=>s.x===head.x&&s.y===head.y)) {
        // dead
        if(score>hiScore){hiScore=score;document.getElementById('snake-hi').textContent=pad(hiScore);}
        updateGlobal(score);
        document.getElementById('snake-go-text').textContent = 'GAME OVER';
        document.getElementById('snake-final').textContent = `SCORE: ${pad(score)}`;
        document.getElementById('snake-overlay').classList.remove('hidden');
        return;
      }
      snake.push(head);
      if(head.x===food.x&&head.y===food.y){score++;speed=Math.max(60,speed-2);food=randomFood();}
      else snake.shift();
      document.getElementById('snake-score').textContent = pad(score);
    }
    draw();
    snakeGame.raf = requestAnimationFrame(loop);
  }

  document.onkeydown = e => {
    if(['ArrowUp','w','W'].includes(e.key)&&dir.y!==1) ndir={x:0,y:-1};
    if(['ArrowDown','s','S'].includes(e.key)&&dir.y!==-1) ndir={x:0,y:1};
    if(['ArrowLeft','a','A'].includes(e.key)&&dir.x!==1) ndir={x:-1,y:0};
    if(['ArrowRight','d','D'].includes(e.key)&&dir.x!==-1) ndir={x:1,y:0};
  };

  snakeGame = { raf: requestAnimationFrame(loop) };
}

// ========== DODGE ==========
let dodgeGame = null;
function startDodge() {
  document.getElementById('dodge-overlay').classList.add('hidden');
  sessions++;
  document.getElementById('sessions').textContent = pad(sessions);
  if (dodgeGame) { cancelAnimationFrame(dodgeGame.raf); }

  const c = document.getElementById('dodge-canvas');
  const ctx = c.getContext('2d');
  const W=320, H=320;
  let mx=W/2, my=H/2;
  let bullets = [];
  let start = null, alive = true;
  let hiScore = parseFloat(document.getElementById('dodge-hi').textContent)||0;
  let spawnRate = 60, spawnCounter = 0, frame = 0;

  c.onmousemove = e => { const r=c.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; };
  c.ontouchmove = e => { e.preventDefault(); const r=c.getBoundingClientRect(); mx=e.touches[0].clientX-r.left; my=e.touches[0].clientY-r.top; };

  function spawnBullet() {
    const side = Math.floor(Math.random()*4);
    let x, y, vx, vy, speed = 1.5 + frame/3000;
    if(side===0){x=Math.random()*W;y=0;} else if(side===1){x=W;y=Math.random()*H;}
    else if(side===2){x=Math.random()*W;y=H;} else {x=0;y=Math.random()*H;}
    const angle = Math.atan2(my-y,mx-x);
    vx=Math.cos(angle)*speed; vy=Math.sin(angle)*speed;
    bullets.push({x,y,vx,vy});
  }

  function draw(elapsed) {
    ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
    // grid
    ctx.strokeStyle=DIM; ctx.lineWidth=0.3;
    for(let i=0;i<=20;i++){ctx.beginPath();ctx.moveTo(i*16,0);ctx.lineTo(i*16,H);ctx.stroke();}
    for(let j=0;j<=20;j++){ctx.beginPath();ctx.moveTo(0,j*16);ctx.lineTo(W,j*16);ctx.stroke();}
    // player
    ctx.shadowBlur=16; ctx.shadowColor=NEON;
    ctx.strokeStyle=NEON; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(mx,my,8,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx-4,my); ctx.lineTo(mx+4,my); ctx.moveTo(mx,my-4); ctx.lineTo(mx,my+4); ctx.stroke();
    ctx.shadowBlur=0;
    // bullets
    bullets.forEach(b=>{
      ctx.shadowBlur=8; ctx.shadowColor=RED;
      ctx.fillStyle=RED;
      ctx.beginPath(); ctx.arc(b.x,b.y,5,0,Math.PI*2); ctx.fill();
    });
    ctx.shadowBlur=0;
    // timer
    ctx.fillStyle=NEON; ctx.font='12px "Share Tech Mono"';
    ctx.fillText(`${elapsed.toFixed(1)}s`,8,20);
  }

  function loop(ts) {
    if(!start) start=ts;
    const elapsed=(ts-start)/1000;
    frame++;
    if(spawnCounter++>=spawnRate){ spawnBullet(); spawnCounter=0; spawnRate=Math.max(15,60-frame/60); }
    bullets.forEach(b=>{ b.x+=b.vx; b.y+=b.vy; });
    bullets=bullets.filter(b=>b.x>-20&&b.x<W+20&&b.y>-20&&b.y<H+20);
    // collision
    for(let b of bullets){
      if(Math.hypot(b.x-mx,b.y-my)<13){
        alive=false;
        if(elapsed>hiScore){hiScore=elapsed;document.getElementById('dodge-hi').textContent=elapsed.toFixed(1)+'s';}
        updateGlobal(Math.floor(elapsed*10));
        document.getElementById('dodge-score').textContent=elapsed.toFixed(1)+'s';
        document.getElementById('dodge-go-text').textContent='GAME OVER';
        document.getElementById('dodge-final').textContent=`SURVIVED: ${elapsed.toFixed(1)}s`;
        document.getElementById('dodge-overlay').classList.remove('hidden');
        return;
      }
    }
    document.getElementById('dodge-score').textContent=elapsed.toFixed(1)+'s';
    draw(elapsed);
    dodgeGame.raf = requestAnimationFrame(loop);
  }
  dodgeGame = { raf: requestAnimationFrame(loop) };
}

// ========== BREAKOUT ==========
let breakGame = null;
function startBreak() {
  document.getElementById('break-overlay').classList.add('hidden');
  sessions++;
  document.getElementById('sessions').textContent = pad(sessions);
  if(breakGame) cancelAnimationFrame(breakGame.raf);

  const c = document.getElementById('break-canvas');
  const ctx = c.getContext('2d');
  const W=320,H=320;
  let paddleX=W/2-30, paddleW=60, paddleH=8;
  let ball={x:W/2,y:H-40,vx:2.5,vy:-2.5,r:6};
  let score=0, hiScore=parseInt(document.getElementById('break-hi').textContent)||0;
  let lives=3;

  // bricks
  const ROWS=5, COLS=8, BW=34, BH=12, PADX=8, PADY=40;
  let bricks=[];
  const colors=['#ff1e1e','#ff6b1e','#ffde1e','rgba(0,255,225,0.8)','rgba(0,255,225,0.5)'];
  for(let r=0;r<ROWS;r++) for(let c2=0;c2<COLS;c2++) bricks.push({x:PADX+c2*(BW+4),y:PADY+r*(BH+4),alive:true,row:r});

  c.onmousemove = e=>{ const r=c.getBoundingClientRect(); paddleX=Math.min(W-paddleW,Math.max(0,e.clientX-r.left-paddleW/2)); };
  c.ontouchmove = e=>{ e.preventDefault(); const r=c.getBoundingClientRect(); paddleX=Math.min(W-paddleW,Math.max(0,e.touches[0].clientX-r.left-paddleW/2)); };
  document.onkeydown = e=>{
    if(e.key==='ArrowLeft') paddleX=Math.max(0,paddleX-20);
    if(e.key==='ArrowRight') paddleX=Math.min(W-paddleW,paddleX+20);
  };

  function draw() {
    ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=DIM; ctx.lineWidth=0.3;
    for(let i=0;i<=20;i++){ctx.beginPath();ctx.moveTo(i*16,0);ctx.lineTo(i*16,H);ctx.stroke();}
    for(let j=0;j<=20;j++){ctx.beginPath();ctx.moveTo(0,j*16);ctx.lineTo(W,j*16);ctx.stroke();}
    // bricks
    bricks.filter(b=>b.alive).forEach(b=>{
      ctx.shadowBlur=6; ctx.shadowColor=colors[b.row];
      ctx.fillStyle=colors[b.row];
      ctx.fillRect(b.x,b.y,BW,BH);
    });
    ctx.shadowBlur=0;
    // paddle
    ctx.shadowBlur=12; ctx.shadowColor=NEON;
    ctx.fillStyle=NEON;
    ctx.fillRect(paddleX,H-20,paddleW,paddleH);
    ctx.shadowBlur=0;
    // ball
    ctx.shadowBlur=14; ctx.shadowColor=RED;
    ctx.fillStyle=RED;
    ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0;
    // lives
    for(let i=0;i<lives;i++){
      ctx.fillStyle=RED; ctx.shadowBlur=6; ctx.shadowColor=RED;
      ctx.beginPath(); ctx.arc(8+i*16,12,4,0,Math.PI*2); ctx.fill();
    }
    ctx.shadowBlur=0;
  }

  function loop() {
    ball.x+=ball.vx; ball.y+=ball.vy;
    if(ball.x-ball.r<=0||ball.x+ball.r>=W) ball.vx*=-1;
    if(ball.y-ball.r<=0) ball.vy*=-1;
    if(ball.y+ball.r>=H){
      lives--;
      if(lives<=0){
        if(score>hiScore){hiScore=score;document.getElementById('break-hi').textContent=pad(hiScore);}
        updateGlobal(score);
        document.getElementById('break-go-text').textContent='GAME OVER';
        document.getElementById('break-final').textContent=`SCORE: ${pad(score)}`;
        document.getElementById('break-overlay').classList.remove('hidden');
        return;
      }
      ball={x:W/2,y:H-40,vx:2.5*(Math.random()>.5?1:-1),vy:-2.5,r:6};
    }
    // paddle
    if(ball.y+ball.r>=H-20&&ball.y+ball.r<=H-20+paddleH&&ball.x>=paddleX&&ball.x<=paddleX+paddleW){
      ball.vy=-(Math.abs(ball.vy));
      ball.vx=((ball.x-paddleX-paddleW/2)/paddleW)*6;
    }
    // bricks
    bricks.filter(b=>b.alive).forEach(b=>{
      if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+BW&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+BH){
        b.alive=false; ball.vy*=-1; score+=10;
        document.getElementById('break-score').textContent=pad(score);
      }
    });
    // win
    if(bricks.every(b=>!b.alive)){
      updateGlobal(score+500);
      document.getElementById('break-go-text').textContent='YOU WIN';
      document.getElementById('break-final').textContent=`SCORE: ${pad(score+500)}`;
      document.getElementById('break-overlay').classList.remove('hidden');
      return;
    }
    draw();
    breakGame.raf = requestAnimationFrame(loop);
  }
  breakGame = { raf: requestAnimationFrame(loop) };
}

// Blink status
setInterval(()=>{
  const s = document.getElementById('status');
  s.style.opacity = s.style.opacity==='0.3'?'1':'0.3';
},800);