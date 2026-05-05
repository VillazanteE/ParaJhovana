const intro = document.getElementById("intro");
const startBtn = document.getElementById("start-btn");
const universe = document.getElementById("universe");
const audio = document.getElementById("audio");

let isPlaying = false;

startBtn.addEventListener("click", async () => {
    intro.style.opacity = "0";
    setTimeout(() => {
        intro.style.display = "none";
        universe.style.opacity = "1";
        universe.style.pointerEvents = "auto";
    }, 2000);
    
    try {
        await audio.play();
        isPlaying = true;
    } catch (err) {
        console.log("Audio play failed", err);
    }
});

const canvas = document.getElementById("c"),
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(innerWidth, innerHeight);

const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 5000);

const isMobile = window.innerWidth < 768;
let targetDist = isMobile ? 650 : 350, currentDist = targetDist, rotX = 0.2, rotY = 0;

const loader = new THREE.TextureLoader();
const nebulaTex = loader.load("https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/cube/space/px.jpg");
scene.background = new THREE.Color(0x0a001a); 
scene.fog = new THREE.FogExp2(0x0a001a, 0.001);

(function (e = 12000, t = 4500) {
    const n = new THREE.BufferGeometry(),
        a = new Float32Array(3 * e),
        colors = new Float32Array(3 * e);
        
    const colorOptions = [new THREE.Color(0xff99ff), new THREE.Color(0x99ccff), new THREE.Color(0xffffff), new THREE.Color(0xffd1dc)];

    for (let i = 0; i < e; i++) {
        const r = t * (0.1 + 0.9 * Math.pow(Math.random(), 1.5)),
            theta = Math.random() * Math.PI * 2,
            phi = Math.acos(2 * Math.random() - 1);
        a[3 * i + 0] = r * Math.sin(phi) * Math.cos(theta);
        a[3 * i + 1] = r * Math.cos(phi);
        a[3 * i + 2] = r * Math.sin(phi) * Math.sin(theta);
        
        const c = colorOptions[Math.floor(Math.random() * colorOptions.length)];
        colors[3 * i + 0] = c.r;
        colors[3 * i + 1] = c.g;
        colors[3 * i + 2] = c.b;
    }
    n.setAttribute("position", new THREE.BufferAttribute(a, 3));
    n.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    
    const starMaterial = new THREE.PointsMaterial({ 
        size: 2.5, 
        vertexColors: true, 
        transparent: true, 
        opacity: 0.9, 
        depthWrite: false,
        blending: THREE.AdditiveBlending 
    });
    scene.add(new THREE.Points(n, starMaterial));
})();

function makePlanetTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#d8c090");
    grad.addColorStop(0.2, "#e6d5b8");
    grad.addColorStop(0.4, "#a88e6a");
    grad.addColorStop(0.5, "#d4c4a8");
    grad.addColorStop(0.7, "#8a7356");
    grad.addColorStop(0.9, "#b3a38f");
    grad.addColorStop(1, "#c2b280");
    
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    
    for(let i=0; i<3000; i++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random()*0.15})`;
        ctx.fillRect(Math.random()*512, Math.random()*256, 2, 1);
    }
    return new THREE.CanvasTexture(canvas);
}

const coreMat = new THREE.MeshStandardMaterial({ 
    map: makePlanetTexture(), 
    roughness: 0.7, 
    metalness: 0.1 
});
const core = new THREE.Mesh(new THREE.SphereGeometry(45, 64, 64), coreMat);
core.rotation.z = 0.2;

const dirLight = new THREE.DirectionalLight(0xffeedd, 1.5);
dirLight.position.set(200, 100, 200);
scene.add(dirLight);

const ambientLight = new THREE.AmbientLight(0x333355);
scene.add(ambientLight);

const extraPlanets = new THREE.Group();
scene.add(extraPlanets);
const planetColors = [0x4488ff, 0xff8844, 0x88ff44, 0xcc44ff, 0xff4488, 0x55ccff];
for(let i=0; i<6; i++) {
    const size = 8 + Math.random() * 15;
    const pMat = new THREE.MeshStandardMaterial({
        color: planetColors[i % planetColors.length],
        roughness: 0.6,
        metalness: 0.3
    });
    const pMesh = new THREE.Mesh(new THREE.SphereGeometry(size, 32, 32), pMat);
    
    const radius = 250 + Math.random() * 500;
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * 0.8; 
    
    pMesh.position.set(
        radius * Math.cos(phi) * Math.cos(theta),
        radius * Math.sin(phi),
        radius * Math.cos(phi) * Math.sin(theta)
    );
    
    pMesh.userData = {
        speed: (Math.random() * 0.003 + 0.001) * (Math.random() > 0.5 ? 1 : -1),
        theta: theta,
        radius: radius,
        phi: phi
    };
    extraPlanets.add(pMesh);
}

function makeCenterTextTexture(e) {
    const t = document.createElement("canvas");
    t.width = 512;
    t.height = 512;
    const n = t.getContext("2d");
    n.clearRect(0, 0, t.width, t.height);
    n.font = "bold 80px 'Segoe UI', Arial";
    n.textAlign = "center";
    n.textBaseline = "middle";
    n.fillStyle = "#ffccff";
    n.shadowColor = "#ff3399";
    n.shadowBlur = 40;
    n.fillText(e, t.width / 2, t.height / 2);
    return new THREE.CanvasTexture(t);
}
scene.add(core);

const centerTex = makeCenterTextTexture("Jhovana ✨"),
    centerMat = new THREE.SpriteMaterial({ map: centerTex, transparent: true }),
    centerSprite = new THREE.Sprite(centerMat);

function makeGlow(e = 768, t = "255,50,150", n = "150,0,255") {
    const a = document.createElement("canvas");
    a.width = a.height = e;
    const r = a.getContext("2d"),
        i = r.createRadialGradient(e / 2, e / 2, 0.05 * e, e / 2, e / 2, 0.5 * e);
    i.addColorStop(0, "rgba(" + t + ",0.9)");
    i.addColorStop(0.5, "rgba(" + n + ",0.5)");
    i.addColorStop(1, "rgba(0,0,0,0)");
    r.fillStyle = i;
    r.fillRect(0, 0, e, e);
    return new THREE.CanvasTexture(a);
}

centerSprite.scale.set(70, 70, 1);
centerSprite.position.set(0, 0, 0);
centerSprite.renderOrder = 999;
scene.add(centerSprite);

const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));

function ringTexture(e = 1024) {
    const t = document.createElement("canvas");
    t.width = t.height = e;
    const n = t.getContext("2d");
    n.translate(e / 2, e / 2);
    const innerRadius = 0.35 * e,
          outerRadius = 0.49 * e;
    const i = n.createRadialGradient(0, 0, innerRadius, 0, 0, outerRadius);
    
    i.addColorStop(0, "rgba(0, 0, 0, 0)");
    i.addColorStop(0.1, "rgba(230, 210, 190, 0.95)"); 
    i.addColorStop(0.3, "rgba(180, 160, 140, 0.4)"); 
    i.addColorStop(0.5, "rgba(240, 230, 210, 0.85)"); 
    i.addColorStop(0.7, "rgba(100, 80, 70, 0.5)");
    i.addColorStop(0.9, "rgba(200, 190, 170, 0.7)");
    i.addColorStop(1, "rgba(0, 0, 0, 0)");
    
    n.fillStyle = i;
    n.beginPath();
    n.arc(0, 0, outerRadius, 0, 2 * Math.PI);
    n.arc(0, 0, innerRadius, 0, 2 * Math.PI, true);
    n.closePath();
    n.fill();
    return new THREE.CanvasTexture(t);
}

glow.scale.set(650, 650, 1);
scene.add(glow);

const ring1 = new THREE.Mesh(
    new THREE.RingGeometry(65, 125, 128), 
    new THREE.MeshBasicMaterial({ map: ringTexture(), transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
);
const ring2 = new THREE.Mesh(
    new THREE.RingGeometry(130, 160, 128), 
    new THREE.MeshBasicMaterial({ map: ringTexture(), transparent: true, side: THREE.DoubleSide, opacity: 0.5, blending: THREE.AdditiveBlending })
);

// Tilt rings to look more like Saturn
ring1.rotation.x = ring2.rotation.x = Math.PI / 2 - 0.2;
ring1.rotation.y = ring2.rotation.y = 0.1;
scene.add(ring1);
scene.add(ring2);

const WORDS = [],
    baseWords = ["✨ Eres magia","🌟 Deslumbrante","💎 Eres arte","🦋 Cautivadora","🌸 Fascinante","👑 Única","🌠 Inigualable","💫 Tienes ese algo","🔥 Increíble","🎶 Tu sonrisa","🌹 Maravillosa","🌈 Magnífica","💡 Me inspiras","🍒 Simplemente tú","🎇 Atrapas miradas","🌺 Demasiado linda","💜 Impresionante","✨ Me encantas","⭐ Ese brillo tuyo","🌷 Inteligente y bella","🎀 Qué estilo","🍀 Me dejas sin palabras","🪞 Pura belleza","🌞 Iluminas todo","🥰 Me fascinas","💖 Bella","🪐 Irresistible","🌊 Tienes luz propia","🌻 Radiante","🕊️ Dulce y genial","🌟 Auténtica", "Mirada profunda", "Tan especial", "Simpatía pura", "Atractiva", "Fuerza y ternura", "Inolvidable", "Hechizante", "Acaparas mi atención", "Ese no sé qué", "Sutil y perfecta", "Me robas suspiros", "Una en un millón", "Misteriosa", "Inteligencia pura", "Gracia natural", "Tu voz me encanta", "Absolutamente bella", "Carisma infinito", "Tu vibra es genial", "Destacas siempre", "Espléndida", "Me atrapas", "Belleza magnética", "Tú y solo tú", "Preciosa", "Me dejas loco", "Todo un misterio", "Sublime", "Perfección", "Me tienes pensando"];

for (let e = 0; e < 6; e++) WORDS.push(...baseWords);

function makeTextTexture(e, t) {
    const n = document.createElement("canvas");
    n.width = 512;
    n.height = 128;
    const a = n.getContext("2d");
    a.clearRect(0, 0, n.width, n.height);
    a.font = "bold 45px 'Segoe UI', Arial";
    a.textAlign = "center";
    a.textBaseline = "middle";
    a.fillStyle = "#ffffff";
    a.shadowColor = t;
    a.shadowBlur = 20;
    a.fillText(e, n.width / 2, n.height / 2);
    return new THREE.CanvasTexture(n);
}

const COLORS = ["#ff66ff", "#66ccff", "#ffd36b", "#ff9966", "#8df59a", "#ffa0f8", "#c6a7ff", "#ff4444", "#44ff99", "#99ccff"],
    textGroup = new THREE.Group();
scene.add(textGroup);

for (let e = 0; e < WORDS.length; e++) {
    const t = makeTextTexture(WORDS[e], COLORS[e % COLORS.length]),
        n = new THREE.SpriteMaterial({ map: t, transparent: true }),
        a = new THREE.Sprite(n);
    a.scale.set(60, 15, 1);
    const r = Math.acos(2 * Math.random() - 1),
        i = Math.random() * Math.PI * 2,
        o = 180 + 150 * Math.random();
    a.position.set(o * Math.sin(r) * Math.cos(i), o * Math.cos(r), o * Math.sin(r) * Math.sin(i));
    a.userData = { phi: r, theta: i, radius: o, speed: 0.001 + 0.001 * Math.random() };
    textGroup.add(a);
}

let dragging = false, lastX = 0, lastY = 0;

function onDown(e) {
    dragging = true;
    const t = e.touches ? e.touches[0] : e;
    lastX = t.clientX;
    lastY = t.clientY;
}

function onMove(e) {
    if (!dragging) return;
    const t = e.touches ? e.touches[0] : e,
        n = (t.clientX - lastX) / innerWidth,
        a = (t.clientY - lastY) / innerHeight;
    rotY -= 3 * n;
    rotX = Math.max(-1.2, Math.min(1.2, rotX - 2.2 * a));
    lastX = t.clientX;
    lastY = t.clientY;
}

function onUp() { dragging = false; }

addEventListener("mousedown", onDown);
addEventListener("mousemove", onMove);
addEventListener("mouseup", onUp);
addEventListener("touchstart", onDown, { passive: true });
addEventListener("touchmove", onMove, { passive: true });
addEventListener("touchend", onUp, { passive: true });

addEventListener("wheel", (e) => {
    targetDist += 0.25 * e.deltaY;
    targetDist = Math.max(160, Math.min(800, targetDist));
}, { passive: true });

let pinch = 0;
addEventListener("touchmove", (e) => {
    if (e.touches && 2 === e.touches.length) {
        e.preventDefault();
        const t = e.touches[0].clientX - e.touches[1].clientX,
            n = e.touches[0].clientY - e.touches[1].clientY,
            a = Math.hypot(t, n);
        if (pinch) {
            targetDist += 0.5 * (pinch - a);
            targetDist = Math.max(160, Math.min(800, targetDist));
        }
        pinch = a;
    }
}, { passive: false });

addEventListener("touchend", () => { pinch = 0; }, { passive: true });

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

let tParam = 0;
function tick() {
    requestAnimationFrame(tick);
    tParam += 0.01;
    ring1.rotation.z += 0.002;
    ring2.rotation.z -= 0.0015;
    glow.scale.set(600 * (1 + 0.03 * Math.sin(0.4 * tParam)), 600 * (1 + 0.03 * Math.sin(0.4 * tParam)), 1);
    const e = 1 + 0.05 * Math.sin(3 * tParam);
    core.scale.set(e, e, e);
    core.rotation.y += 0.005;
    
    extraPlanets.children.forEach(p => {
        p.userData.theta += p.userData.speed;
        p.position.x = p.userData.radius * Math.cos(p.userData.phi) * Math.cos(p.userData.theta);
        p.position.z = p.userData.radius * Math.cos(p.userData.phi) * Math.sin(p.userData.theta);
        p.rotation.y += 0.02;
    });
    
    textGroup.children.forEach((sprite) => {
        sprite.material.opacity = 0.8 + 0.2 * Math.sin(2 * tParam);
        sprite.userData.theta += sprite.userData.speed;
        sprite.position.x = sprite.userData.radius * Math.sin(sprite.userData.phi) * Math.cos(sprite.userData.theta);
        sprite.position.z = sprite.userData.radius * Math.sin(sprite.userData.phi) * Math.sin(sprite.userData.theta);
        sprite.position.y += Math.sin(tParam * 2 + sprite.userData.theta) * 0.2;
    });
    
    currentDist += 0.06 * (targetDist - currentDist);
    const n = Math.cos(rotX),
        a = Math.sin(rotX),
        r = Math.cos(rotY),
        i = Math.sin(rotY);
    camera.position.set(currentDist * i * n, currentDist * a, currentDist * r * n);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
}
tick();