import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const obstacles = [];

function registerObstacle(x, z, radius = 0.8) {
    obstacles.push({ x, z, radius });
}
const objectTitle = document.getElementById("objectTitle");
const objectDescription = document.getElementById("objectDescription");

const doorButton = document.getElementById("doorButton");
const lightUpButton = document.getElementById("lightUpButton");
const lightDownButton = document.getElementById("lightDownButton");

const musicToggleButton = document.getElementById("musicToggleButton");
const musicVolumeUpButton = document.getElementById("musicVolumeUpButton");
const musicVolumeDownButton = document.getElementById("musicVolumeDownButton");

const lightValue = document.getElementById("lightValue");
const musicValue = document.getElementById("musicValue");

const bgMusic = document.getElementById("bgMusic");
bgMusic.volume = 0.25;
musicValue.textContent = bgMusic.volume.toFixed(2);

objectTitle.textContent = "Sanal Müze";
objectDescription.textContent = "Müze içinde gezebilir, eserlere tıklayarak bilgi alabilir ve sağ taraftaki özel tasarım odasını keşfedebilirsiniz.";

/*SAHNE / KAMERA / RENDERER KODLARININ OLDUGU BOLUM*/
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfc8cf);
scene.fog = new THREE.Fog(0xbfc8cf, 28, 95);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1200
);
camera.position.set(0, 1.7, 10); /*Kameranın pozisyonu*/
camera.rotation.order = "YXZ"; /*Kamera döndürülürken hangi eksenin önce hesaplanacağını belirler*/

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);

/*ODA OLCU KODLARININ OLDUĞU BÖLÜM*/
const mainRoom = {
    width: 28,
    depth: 28,
    height: 7
};

const specialRoom = {
    width: 14,
    depth: 14,
    height: 6.4,
    centerX: 21,
    centerZ: 0
};

const halfW = mainRoom.width / 2;
const halfD = mainRoom.depth / 2;

/*GENEL DIZILER*/
const clickableObjects = [];
const mainLights = [];
const accentLights = [];

/*YARDIMCI FONKSİYONLAR*/
function createCanvasTexture(width, height, drawFunction) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    drawFunction(ctx, width, height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
}

function createTextLabel(text, width = 1.8, height = 0.42, fontSize = 42) {
    const texture = createCanvasTexture(1024, 256, (ctx, w, h) => {
        ctx.fillStyle = "rgba(20,20,22,0.88)";
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(214,180,112,0.85)";
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, w - 16, h - 16);

        ctx.fillStyle = "#f4e4c5";
        ctx.font = `bold ${fontSize}px Segoe UI`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, w / 2, h / 2);
    });

    const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        material
    );

    return mesh;
}

function registerInteractive(object, title, description) {
    object.traverse((child) => {
        if (child.isMesh) {
            child.userData = { title, description };
            clickableObjects.push(child);
        }
    });
}

function createWall(x, y, z, width, height, depth, material) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    scene.add(mesh);
    return mesh;
}

function createTrimBox(x, y, z, width, height, depth, material) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
}

/*TEKSTÜRLER*/
function createMarbleTexture() {
    const texture = createCanvasTexture(1024, 1024, (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#f7f7f4");
        grad.addColorStop(0.5, "#e7e5df");
        grad.addColorStop(1, "#d4d0c8");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 120; i++) {
            ctx.strokeStyle = `rgba(160,160,165,${0.08 + Math.random() * 0.12})`;
            ctx.lineWidth = 1 + Math.random() * 2;
            ctx.beginPath();
            let startX = Math.random() * w;
            let startY = Math.random() * h;
            ctx.moveTo(startX, startY);

            for (let j = 0; j < 6; j++) {
                startX += (Math.random() - 0.5) * 220;
                startY += (Math.random() - 0.5) * 220;
                ctx.lineTo(startX, startY);
            }
            ctx.stroke();
        }

    });

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 5);
    return texture;
}

function createParquetTexture() {
    const texture = createCanvasTexture(1024, 1024, (ctx, w, h) => {
        ctx.fillStyle = "#7a573a";
        ctx.fillRect(0, 0, w, h);

        const plankW = 84;
        const plankH = 168;

        for (let y = 0; y < h; y += plankH) {
            for (let x = 0; x < w; x += plankW) {
                const hue = 26 + Math.random() * 8;
                const light = 34 + Math.random() * 12;
                ctx.fillStyle = `hsl(${hue}, 35%, ${light}%)`;
                ctx.fillRect(x, y, plankW, plankH);

                ctx.strokeStyle = "rgba(40,20,10,0.24)";
                ctx.lineWidth = 2;
                ctx.strokeRect(x, y, plankW, plankH);

                for (let i = 0; i < 4; i++) {
                    ctx.strokeStyle = "rgba(255,255,255,0.05)";
                    ctx.beginPath();
                    ctx.moveTo(x + Math.random() * plankW, y + Math.random() * plankH);
                    ctx.lineTo(x + Math.random() * plankW, y + Math.random() * plankH);
                    ctx.stroke();
                }
            }
        }
    });

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    return texture;
}

function createWallpaperTexture() {
    const texture = createCanvasTexture(1024, 1024, (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#f5efe6");
        grad.addColorStop(1, "#e8dfcf");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        for (let y = 0; y < h; y += 150) {
            for (let x = 0; x < w; x += 150) {
                ctx.strokeStyle = "rgba(172, 136, 86, 0.18)";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(x + 75, y + 75, 34, 0, Math.PI * 2);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(x + 75, y + 35);
                ctx.lineTo(x + 75, y + 115);
                ctx.moveTo(x + 35, y + 75);
                ctx.lineTo(x + 115, y + 75);
                ctx.stroke();
            }
        }
    });

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 2);
    return texture;
}

function createCeilingTexture() {
    const texture = createCanvasTexture(1024, 1024, (ctx, w, h) => {
        ctx.fillStyle = "#f5f0e7";
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(190, 157, 105, 0.35)";
        ctx.lineWidth = 18;
        ctx.strokeRect(48, 48, w - 96, h - 96);

        ctx.lineWidth = 8;
        ctx.strokeRect(140, 140, w - 280, h - 280);

        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const x = w / 2 + Math.cos(angle) * 210;
            const y = h / 2 + Math.sin(angle) * 210;
            ctx.beginPath();
            ctx.arc(x, y, 34, 0, Math.PI * 2);
            ctx.stroke();
        }
    });

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    return texture;
}

function createStoneTexture() {
    const texture = createCanvasTexture(1024, 1024, (ctx, w, h) => {
        ctx.fillStyle = "#b8ac97";
        ctx.fillRect(0, 0, w, h);

        const blockW = 170;
        const blockH = 120;

        for (let y = 0; y < h; y += blockH) {
            for (let x = 0; x < w; x += blockW) {
                const shade = 170 + Math.floor(Math.random() * 24);
                ctx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 18})`;
                ctx.fillRect(x, y, blockW, blockH);

                ctx.strokeStyle = "rgba(90, 75, 60, 0.28)";
                ctx.lineWidth = 4;
                ctx.strokeRect(x, y, blockW, blockH);
            }
        }
    });

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 2);
    return texture;
}

function createPaintingTexture(theme) {
    return createCanvasTexture(1024, 768, (ctx, w, h) => {
        if (theme === "twilight") {
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            sky.addColorStop(0, "#293b63");
            sky.addColorStop(0.45, "#516e9c");
            sky.addColorStop(0.8, "#d6c8aa");
            sky.addColorStop(1, "#1c2740");
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            for (let i = 0; i < 22; i++) {
                ctx.fillStyle = "rgba(255, 235, 180, 0.9)";
                ctx.beginPath();
                ctx.arc(Math.random() * w, Math.random() * h * 0.55, 2 + Math.random() * 5, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.fillStyle = "#22324b";
            ctx.beginPath();
            ctx.moveTo(0, h * 0.72);
            ctx.lineTo(w * 0.18, h * 0.55);
            ctx.lineTo(w * 0.35, h * 0.67);
            ctx.lineTo(w * 0.54, h * 0.50);
            ctx.lineTo(w * 0.77, h * 0.70);
            ctx.lineTo(w, h * 0.60);
            ctx.lineTo(w, h);
            ctx.lineTo(0, h);
            ctx.closePath();
            ctx.fill();
        }

        else if (theme === "portrait") {
            const bg = ctx.createLinearGradient(0, 0, w, h);
            bg.addColorStop(0, "#070707");
            bg.addColorStop(1, "#2b2220");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = "#d9bea5";
            ctx.beginPath();
            ctx.arc(w * 0.5, h * 0.30, 80, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#271c18";
            ctx.beginPath();
            ctx.arc(w * 0.5, h * 0.23, 95, Math.PI, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#c9b39b";
            ctx.fillRect(w * 0.46, h * 0.38, w * 0.08, h * 0.09);

            ctx.fillStyle = "#aa1313";
            ctx.beginPath();
            ctx.moveTo(w * 0.35, h * 0.75);
            ctx.lineTo(w * 0.65, h * 0.75);
            ctx.lineTo(w * 0.58, h * 0.46);
            ctx.lineTo(w * 0.42, h * 0.46);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#0c0909";
            ctx.fillRect(w * 0.46, h * 0.29, 10, 10);
            ctx.fillRect(w * 0.53, h * 0.29, 10, 10);
        }

  
        else if (theme === "portrait2") {
  // arka plan (derinlik hissi)
  const bg = ctx.createRadialGradient(
    w * 0.5, h * 0.5, 50,
    w * 0.5, h * 0.5, 600
  );
  bg.addColorStop(0, "#1a1a2e");
  bg.addColorStop(1, "#000000");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // merkez ışık (bakış hissi)
  for (let i = 0; i < 20; i++) {
    ctx.strokeStyle = `rgba(120,180,255,${0.08 + i * 0.02})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w/2, h/2, 40 + i * 15, 0, Math.PI * 2);
    ctx.stroke();
  }

  // çizgisel enerji akışı
  for (let i = 0; i < 25; i++) {
    ctx.strokeStyle = `hsla(${200 + Math.random()*60}, 70%, 60%, 0.3)`;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(w/2, h/2);

    ctx.quadraticCurveTo(
      Math.random() * w,
      Math.random() * h,
      Math.random() * w,
      Math.random() * h
    );

    ctx.stroke();
  }

  // merkez parlama (göz etkisi)
  ctx.fillStyle = "rgba(180,220,255,0.9)";
  ctx.beginPath();
  ctx.arc(w/2, h/2, 25, 0, Math.PI * 2);
  ctx.fill();

  // iç parıltı
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(w/2, h/2, 8, 0, Math.PI * 2);
  ctx.fill();
}

        else if (theme === "garden") {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, "#d4e7f2");
            bg.addColorStop(0.45, "#f0f7f2");
            bg.addColorStop(1, "#81a78a");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = "#5b839e";
            ctx.fillRect(0, h * 0.58, w, h * 0.42);

            for (let i = 0; i < 28; i++) {
                ctx.strokeStyle = "rgba(255,255,255,0.34)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, h * 0.60 + i * 8);
                ctx.quadraticCurveTo(w * 0.25, h * 0.58 + i * 8, w * 0.5, h * 0.61 + i * 8);
                ctx.quadraticCurveTo(w * 0.75, h * 0.64 + i * 8, w, h * 0.60 + i * 8);
                ctx.stroke();
            }

            for (let i = 0; i < 6; i++) {
                ctx.fillStyle = ["#d76a6a", "#f0c75b", "#ef94b6", "#d36e3a"][i % 4];
                const cx = 140 + i * 130;
                const cy = 180 + (i % 2) * 30;
                for (let j = 0; j < 8; j++) {
                    const a = (Math.PI * 2 / 8) * j;
                    ctx.beginPath();
                    ctx.arc(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 14, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.fillStyle = "#775514";
                ctx.beginPath();
                ctx.arc(cx, cy, 12, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        else if (theme === "ruins") {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, "#d7bea2");
            bg.addColorStop(1, "#8a6b53");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = "#705746";
            for (let i = 0; i < 6; i++) {
                ctx.fillRect(120 + i * 110, 260 + Math.sin(i) * 20, 45, 210);
            }

            ctx.fillStyle = "#564236";
            ctx.beginPath();
            ctx.moveTo(80, 520);
            ctx.lineTo(360, 270);
            ctx.lineTo(700, 510);
            ctx.lineTo(930, 330);
            ctx.lineTo(1024, 768);
            ctx.lineTo(0, 768);
            ctx.closePath();
            ctx.fill();
        }

        else if (theme === "architecture") {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, "#bed6eb");
            bg.addColorStop(1, "#e9d7b9");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = "#ccb188";
            ctx.fillRect(0, h * 0.64, w, h * 0.36);

            ctx.fillStyle = "#d9c7a1";
            ctx.fillRect(w * 0.22, h * 0.28, w * 0.56, h * 0.42);

            ctx.fillStyle = "#bea277";
            for (let i = 0; i < 5; i++) {
                ctx.fillRect(w * 0.28 + i * 80, h * 0.34, 36, h * 0.36);
            }

            ctx.fillStyle = "#b49163";
            ctx.beginPath();
            ctx.moveTo(w * 0.18, h * 0.28);
            ctx.lineTo(w * 0.5, h * 0.10);
            ctx.lineTo(w * 0.82, h * 0.28);
            ctx.closePath();
            ctx.fill();
        }

        else if (theme === "abstract") {
            const bg = ctx.createLinearGradient(0, 0, w, h);
            bg.addColorStop(0, "#45304f");
            bg.addColorStop(1, "#d0ae67");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            for (let i = 0; i < 14; i++) {
                ctx.fillStyle = `hsla(${Math.random() * 360},60%,60%,0.6)`;
                ctx.fillRect(
                    Math.random() * w,
                    Math.random() * h,
                    90 + Math.random() * 120,
                    60 + Math.random() * 120
                );
            }
        }

        else {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, "#95bdd4");
            bg.addColorStop(1, "#f1e2b8");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);
        }
    });
}

/*MALZEMELER*/
const marbleTexture = createMarbleTexture();
const parquetTexture = createParquetTexture();
const wallpaperTexture = createWallpaperTexture();
const ceilingTexture = createCeilingTexture();
const stoneTexture = createStoneTexture();

const marbleFloorMaterial = new THREE.MeshStandardMaterial({
    map: marbleTexture,
    roughness: 0.22,
    metalness: 0.05
});

const parquetFloorMaterial = new THREE.MeshStandardMaterial({
    map: parquetTexture,
    roughness: 0.55,
    metalness: 0.04
});

const wallMaterial = new THREE.MeshStandardMaterial({
    map: wallpaperTexture,
    roughness: 0.94,
    metalness: 0.02,
    transparent: false,
    opacity: 1
});

const ceilingMaterial = new THREE.MeshStandardMaterial({
    map: ceilingTexture,
    color: 0xffffff,
    roughness: 0.95
});

const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x6b4c38,
    roughness: 0.68,
    metalness: 0.08
});

const darkWoodMaterial = new THREE.MeshStandardMaterial({
    color: 0x3b271d,
    roughness: 0.74,
    metalness: 0.08
});

const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xcaa15a,
    metalness: 0.72,
    roughness: 0.30
});

const stoneMaterial = new THREE.MeshStandardMaterial({
    map: stoneTexture,
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.02
});

const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.15,
    roughness: 0.05,
    transmission: 0.55,
    thickness: 0.03
});

/*IŞIKLAR*/
const ambientLight = new THREE.AmbientLight(0xfff6e8, 0.45);
scene.add(ambientLight);

let currentLightLevel = 1.4;

function addGalleryLight(x, y, z) {
    const light = new THREE.PointLight(0xffefcf, 1.0, 34, 2);
    light.position.set(x, y, z);
    light.castShadow = true;
    light.shadow.mapSize.width = 1024;
    light.shadow.mapSize.height = 1024;
    scene.add(light);
    mainLights.push(light);

    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.10, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffdf95 })
    );
    bulb.position.copy(light.position);
    scene.add(bulb);
}

function addAccentSpot(position, rotationY, targetObject) {
    const spot = new THREE.SpotLight(0xfff4de, 1.0, 18, Math.PI / 5, 0.42, 1.3);
    const offset = new THREE.Vector3(0, 2.35, 1.7);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY);

    spot.position.copy(position).add(offset);
    spot.castShadow = false;
    spot.target = targetObject;
    scene.add(spot);
    accentLights.push(spot);
}

function updateLights() {
    ambientLight.intensity = 0.20 + currentLightLevel * 0.18;

    mainLights.forEach((light, index) => {
        light.intensity = index === 0 ? currentLightLevel * 1.55 : currentLightLevel * 1.05;
    });

    accentLights.forEach((light) => {
        light.intensity = currentLightLevel * 0.75;
    });

    lightValue.textContent = currentLightLevel.toFixed(1);
}

/*DEKORATİF FONKSİYONLAR*/
function createColumn(x, z, height = mainRoom.height) {
    const group = new THREE.Group();

    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.62, 0.35, 28),
        stoneMaterial
    );
    base.position.y = 0.175;
    group.add(base);

    const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.31, 0.34, height - 0.85, 32),
        stoneMaterial
    );
    shaft.position.y = (height - 0.85) / 2 + 0.35;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    for (let i = 0; i < 6; i++) {
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.34, 0.015, 10, 24),
            new THREE.MeshStandardMaterial({ color: 0xdfd8cc, roughness: 0.8 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.8 + i * 0.85;
        group.add(ring);
    }

    const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.64, 0.54, 0.32, 28),
        stoneMaterial
    );
    cap.position.y = height - 0.18;
    group.add(cap);

    group.position.set(x, 0, z);
    scene.add(group);

    registerObstacle(x, z, 0.9);
}

function createChandelier(x, y, z, scale = 1) {
    const group = new THREE.Group();

    const chain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.9 * scale, 10),
        goldMaterial
    );
    chain.position.y = -0.45 * scale;
    group.add(chain);

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.75 * scale, 0.05 * scale, 14, 38),
        goldMaterial
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.95 * scale;
    group.add(ring);

    const innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.38 * scale, 0.035 * scale, 14, 30),
        goldMaterial
    );
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = -0.95 * scale;
    group.add(innerRing);

    for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 / 6) * i;
        const arm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.58 * scale, 8),
            goldMaterial
        );
        arm.rotation.z = Math.PI / 2;
        arm.rotation.y = angle;
        arm.position.set(Math.cos(angle) * 0.45 * scale, -0.95 * scale, Math.sin(angle) * 0.45 * scale);
        group.add(arm);

        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.08 * scale, 12, 12),
            new THREE.MeshBasicMaterial({ color: 0xffe6a7 })
        );
        bulb.position.set(Math.cos(angle) * 0.72 * scale, -0.95 * scale, Math.sin(angle) * 0.72 * scale);
        group.add(bulb);
    }

    group.position.set(x, y, z);
    scene.add(group);

    addGalleryLight(x, y - 1.1 * scale, z);
}

function createArchEntrance() {
 /*   createTrimBox(0, mainRoom.height / 2, halfD - 0.08, mainRoom.width, mainRoom.height + 0.15, 0.10, new THREE.MeshStandardMaterial({
        color: 0xceb68b,
        roughness: 0.82
    }));*/

    const sideLeft = new THREE.Mesh(
        new THREE.BoxGeometry(0.40, 3.6, 0.40),
        stoneMaterial
    );
    sideLeft.position.set(-1.75, 1.8, halfD - 0.02);
    scene.add(sideLeft);

    const sideRight = sideLeft.clone();
    sideRight.position.x = 1.75;
    scene.add(sideRight);

    const arch = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.18, 16, 40, Math.PI),
        new THREE.MeshStandardMaterial({
            color: 0xd9c19a,
            roughness: 0.8
        })
    );
    arch.position.set(0, 3.6, halfD - 0.02);
    scene.add(arch);

    const innerArch = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.08, 12, 40, Math.PI),
        goldMaterial
    );
    innerArch.position.set(0, 3.58, halfD - 0.01);
    scene.add(innerArch);
}

function createInteriorArch() {
    const leftPillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 3.4, 0.45),
        stoneMaterial
    );
    leftPillar.position.set(halfW - 0.02, 1.7, -2.1);
    scene.add(leftPillar);

    const rightPillar = leftPillar.clone();
    rightPillar.position.z = 2.1;
    scene.add(rightPillar);

    const arch = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.16, 16, 40, Math.PI),
        new THREE.MeshStandardMaterial({
            color: 0xd7c19a,
            roughness: 0.8
        })
    );
    arch.rotation.y = Math.PI / 2;
    arch.position.set(halfW - 0.01, 3.4, 0);
    scene.add(arch);
}

function createExteriorArea() {

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(58, 28),
        new THREE.MeshStandardMaterial({
            color: 0xb39d7f,
            roughness: 0.98
        })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.01, 26);
    ground.receiveShadow = true;
    scene.add(ground);

    const path = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 25),
        marbleFloorMaterial
    );
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.01, 18.5);
    path.receiveShadow = true;
    scene.add(path);

    /*DIŞ DUVARLAR*/

    // Arka duvar
    createWall(
        0,
        2.4,
        31,
        56,
        4.8,
        0.7,
        stoneMaterial
    );

    // Sol duvar
createWall(-14.12, 2.4, 24, 0.25, 4.8, 20, wallMaterial);

    // Sağ duvar
createWall(14.12, 2.4, 24, 0.25, 4.8, 20, wallMaterial);

    /*SANAL MÜZE YAZISI*/

    const museumLabel = createTextLabel(
        "SANAL MÜZE",
        5,
        0.8,
        90
    );

    museumLabel.position.set(
        0,
        6.2,
        halfD + 0.35
    );

    scene.add(museumLabel);
}

/*İÇ ODA KODLARI*/
function createMainRoom() {
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(mainRoom.width, mainRoom.depth),
        marbleFloorMaterial
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(mainRoom.width, mainRoom.depth),
        ceilingMaterial
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = mainRoom.height;
    scene.add(ceiling);

    createWall(0, mainRoom.height / 2, -halfD, mainRoom.width, mainRoom.height, 0.25, wallMaterial);
    createWall(-halfW, mainRoom.height / 2, 0, 0.25, mainRoom.height, mainRoom.depth, wallMaterial);

    const openingZ = 4.2;
    const sideDepth = (mainRoom.depth - openingZ) / 2;
    createWall(halfW, mainRoom.height / 2, -(openingZ / 2 + sideDepth / 2), 0.25, mainRoom.height, sideDepth, wallMaterial);
    createWall(halfW, mainRoom.height / 2, (openingZ / 2 + sideDepth / 2), 0.25, mainRoom.height, sideDepth, wallMaterial);
    createWall(halfW, 5.3, 0, 0.25, 1.7, openingZ, wallMaterial);

    const frontDoorGap = 3.2;
    const sideFrontWidth = (mainRoom.width - frontDoorGap) / 2;

    createWall(-(frontDoorGap / 2 + sideFrontWidth / 2), mainRoom.height / 2, halfD, sideFrontWidth, mainRoom.height, 0.25, wallMaterial);
    createWall((frontDoorGap / 2 + sideFrontWidth / 2), mainRoom.height / 2, halfD, sideFrontWidth, mainRoom.height, 0.25, wallMaterial);
    createWall(0, 6.8, halfD, frontDoorGap, 3.2, 0.25, wallMaterial);

    createTrimBox(0, 0.18, -halfD + 0.12, mainRoom.width, 0.36, 0.24, darkWoodMaterial);
    createTrimBox(0, 0.18, halfD - 0.12, mainRoom.width, 0.36, 0.24, darkWoodMaterial);
    createTrimBox(-halfW + 0.12, 0.18, 0, 0.24, 0.36, mainRoom.depth, darkWoodMaterial);
    createTrimBox(halfW - 0.12, 0.18, 0, 0.24, 0.36, mainRoom.depth, darkWoodMaterial);

    createTrimBox(0, mainRoom.height - 0.18, -halfD + 0.12, mainRoom.width, 0.28, 0.22, woodMaterial);
    createTrimBox(0, mainRoom.height - 0.18, halfD - 0.12, mainRoom.width, 0.28, 0.22, woodMaterial);
    createTrimBox(-halfW + 0.12, mainRoom.height - 0.18, 0, 0.22, 0.28, mainRoom.depth, woodMaterial);
    createTrimBox(halfW - 0.12, mainRoom.height - 0.18, 0, 0.22, 0.28, mainRoom.depth, woodMaterial);

    const columnPositions = [
        [-11.5, -11.5],
        [11.5, -11.5],
        [-11.5, 11.5],
        [11.5, 11.5],
        [-11.5, 0],
        [11.5, 0]
    ];
    columnPositions.forEach(([x, z]) => createColumn(x, z, mainRoom.height));

    createArchEntrance();
    createInteriorArch();

    createChandelier(0, mainRoom.height - 0.15, 0, 1.05);
    createChandelier(-7.5, mainRoom.height - 0.2, -6, 0.8);
    createChandelier(7.5, mainRoom.height - 0.2, 6, 0.8);
}

function createSpecialRoom() {
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(specialRoom.width, specialRoom.depth),
        parquetFloorMaterial
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(specialRoom.centerX, 0, specialRoom.centerZ);
    floor.receiveShadow = true;
    scene.add(floor);

    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(specialRoom.width, specialRoom.depth),
        ceilingMaterial
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(specialRoom.centerX, specialRoom.height, specialRoom.centerZ);
    scene.add(ceiling);

    createWall(specialRoom.centerX, specialRoom.height / 2, -specialRoom.depth / 2, specialRoom.width, specialRoom.height, 0.25, wallMaterial);
    createWall(specialRoom.centerX, specialRoom.height / 2, specialRoom.depth / 2, specialRoom.width, specialRoom.height, 0.25, wallMaterial);
    createWall(specialRoom.centerX + specialRoom.width / 2, specialRoom.height / 2, specialRoom.centerZ, 0.25, specialRoom.height, specialRoom.depth, wallMaterial);

    createTrimBox(specialRoom.centerX, 0.18, -specialRoom.depth / 2 + 0.12, specialRoom.width, 0.36, 0.24, darkWoodMaterial);
    createTrimBox(specialRoom.centerX, 0.18, specialRoom.depth / 2 - 0.12, specialRoom.width, 0.36, 0.24, darkWoodMaterial);
    createTrimBox(specialRoom.centerX + specialRoom.width / 2 - 0.12, 0.18, 0, 0.24, 0.36, specialRoom.depth, darkWoodMaterial);

    createChandelier(specialRoom.centerX, specialRoom.height - 0.15, specialRoom.centerZ, 0.75);
    addGalleryLight(specialRoom.centerX - 3.5, 5.1, -3.2);
    addGalleryLight(specialRoom.centerX + 3.5, 5.1, 3.2);
}

/*KAPI*/
let doorOpen = false;
let doorTargetRotation = 0;

const doorWidth = 3.0;
const doorHeight = 3.6;

const doorPivot = new THREE.Object3D();
doorPivot.position.set(-doorWidth / 2, 0, halfD - 0.12);

const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(doorWidth, doorHeight, 0.12),
    darkWoodMaterial
);
doorMesh.position.set(doorWidth / 2, doorHeight / 2, 0);
doorMesh.castShadow = true;
doorMesh.receiveShadow = true;
doorPivot.add(doorMesh);

const doorHandle = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 16, 16),
    goldMaterial
);
doorHandle.position.set(doorWidth - 0.35, doorHeight / 2, 0.08);
doorPivot.add(doorHandle);

scene.add(doorPivot);

/*TABLOLAR*/
function createPainting({ title, description, theme, width, height, position, rotationY = 0 }) {
    const group = new THREE.Group();
    group.position.copy(position);
    group.rotation.y = rotationY;

    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.45, height + 0.45, 0.18),
        goldMaterial
    );
    frame.castShadow = true;
    group.add(frame);

    const innerFrame = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.18, height + 0.18, 0.12),
        new THREE.MeshStandardMaterial({
            color: 0xede2d3,
            roughness: 0.85
        })
    );
    innerFrame.position.z = 0.02;
    group.add(innerFrame);

    const artTexture = createPaintingTexture(theme);
    const art = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.05),
        new THREE.MeshStandardMaterial({
            map: artTexture,
            roughness: 0.6
        })
    );
    art.position.z = 0.08;
    art.castShadow = true;
    group.add(art);

    const label = createTextLabel(title, 1.8, 0.36, 38);
    label.position.set(0, -(height / 2) - 0.42, 0.12);
    group.add(label);

    scene.add(group);
    registerInteractive(group, title, description);
    addAccentSpot(position, rotationY, group);
}

/*TARİHİ ESERLER*/
function createPedestal() {
    const pedestalGroup = new THREE.Group();

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.25, 1.8),
        stoneMaterial
    );
    base.position.y = 0.125;
    pedestalGroup.add(base);

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 0.8, 1.45),
        new THREE.MeshStandardMaterial({
            color: 0xe0ddd7,
            roughness: 0.95
        })
    );
    body.position.y = 0.65;
    body.castShadow = true;
    body.receiveShadow = true;
    pedestalGroup.add(body);

    const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 0.12, 1.65),
        stoneMaterial
    );
    top.position.y = 1.11;
    pedestalGroup.add(top);

    return pedestalGroup;
}

function createGlassCase() {
    const group = new THREE.Group();

    const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 1.9, 1.3),
        glassMaterial
    );
    box.position.y = 2.08;
    group.add(box);

    const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.3, 1.9, 1.3)),
        new THREE.LineBasicMaterial({
            color: 0xbec7ce,
            transparent: true,
            opacity: 0.55
        })
    );
    edges.position.copy(box.position);
    group.add(edges);

    return group;
}

function buildArtifact(type) {
    const group = new THREE.Group();

    if (type === "amphora") {
        const points = [
            new THREE.Vector2(0.00, 0.00),
            new THREE.Vector2(0.38, 0.08),
            new THREE.Vector2(0.58, 0.45),
            new THREE.Vector2(0.50, 0.95),
            new THREE.Vector2(0.34, 1.25),
            new THREE.Vector2(0.28, 1.52),
            new THREE.Vector2(0.35, 1.72)
        ];

        const body = new THREE.Mesh(
            new THREE.LatheGeometry(points, 48),
            new THREE.MeshStandardMaterial({
                color: 0xad6a35,
                roughness: 0.72
            })
        );
        body.castShadow = true;
        group.add(body);

        const rim = new THREE.Mesh(
            new THREE.TorusGeometry(0.34, 0.05, 12, 30),
            new THREE.MeshStandardMaterial({
                color: 0x9f5a28,
                roughness: 0.65
            })
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 1.73;
        group.add(rim);

        const handleLeft = new THREE.Mesh(
            new THREE.TorusGeometry(0.22, 0.04, 10, 24, Math.PI),
            new THREE.MeshStandardMaterial({
                color: 0x9c5b2b,
                roughness: 0.7
            })
        );
        handleLeft.rotation.z = Math.PI / 2;
        handleLeft.position.set(-0.47, 1.10, 0);
        group.add(handleLeft);

        const handleRight = handleLeft.clone();
        handleRight.position.x = 0.47;
        group.add(handleRight);

        group.scale.set(0.52, 0.52, 0.52);
    }

    else if (type === "bust") {
        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.40, 0.22, 24),
            stoneMaterial
        );
        base.position.y = 0.11;
        group.add(base);

        const torso = new THREE.Mesh(
            new THREE.CylinderGeometry(0.30, 0.42, 0.9, 24),
            stoneMaterial
        );
        torso.position.y = 0.68;
        torso.castShadow = true;
        group.add(torso);

        const neck = new THREE.Mesh(
            new THREE.CylinderGeometry(0.10, 0.12, 0.18, 18),
            stoneMaterial
        );
        neck.position.y = 1.18;
        group.add(neck);

        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.28, 24, 24),
            stoneMaterial
        );
        head.position.y = 1.50;
        head.castShadow = true;
        group.add(head);

        const shoulder = new THREE.Mesh(
            new THREE.BoxGeometry(0.78, 0.16, 0.38),
            stoneMaterial
        );
        shoulder.position.y = 0.92;
        group.add(shoulder);
    }

    else if (type === "urn") {
        const points = [
            new THREE.Vector2(0.00, 0.00),
            new THREE.Vector2(0.30, 0.07),
            new THREE.Vector2(0.58, 0.28),
            new THREE.Vector2(0.52, 0.70),
            new THREE.Vector2(0.36, 1.02),
            new THREE.Vector2(0.42, 1.18),
            new THREE.Vector2(0.25, 1.35)
        ];

        const body = new THREE.Mesh(
            new THREE.LatheGeometry(points, 48),
            new THREE.MeshStandardMaterial({
                color: 0x7d5b48,
                roughness: 0.78
            })
        );
        body.castShadow = true;
        group.add(body);

        const lid = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 20, 20),
            new THREE.MeshStandardMaterial({
                color: 0x92725d,
                roughness: 0.7
            })
        );
        lid.position.y = 1.48;
        lid.scale.y = 0.6;
        group.add(lid);

        group.scale.set(0.58, 0.58, 0.58);
    }

    else if (type === "tablet") {
        const tablet = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 1.25, 0.18),
            new THREE.MeshStandardMaterial({
                color: 0xb89a72,
                roughness: 0.92
            })
        );
        tablet.rotation.z = -0.08;
        tablet.position.y = 0.65;
        tablet.castShadow = true;
        group.add(tablet);

        for (let i = 0; i < 6; i++) {
            const line = new THREE.Mesh(
                new THREE.BoxGeometry(0.55, 0.03, 0.02),
                new THREE.MeshStandardMaterial({
                    color: 0x7b6347,
                    roughness: 0.9
                })
            );
            line.position.set(0, 0.35 + i * 0.12, 0.10);
            line.rotation.z = -0.08;
            group.add(line);
        }
    }

    else if (type === "obelisk") {
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 0.20, 0.75),
            new THREE.MeshStandardMaterial({
                color: 0xc7b084,
                roughness: 0.9
            })
        );
        base.position.y = 0.10;
        group.add(base);

        const shaft = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.28, 1.85, 4),
            new THREE.MeshStandardMaterial({
                color: 0xd3be9b,
                roughness: 0.9
            })
        );
        shaft.rotation.y = Math.PI / 4;
        shaft.position.y = 1.10;
        shaft.castShadow = true;
        group.add(shaft);

        const tip = new THREE.Mesh(
            new THREE.ConeGeometry(0.18, 0.35, 4),
            new THREE.MeshStandardMaterial({
                color: 0xcfb488,
                roughness: 0.86
            })
        );
        tip.rotation.y = Math.PI / 4;
        tip.position.y = 2.20;
        group.add(tip);
    }

    else if (type === "bowl") {
        const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.12, 0.45, 20),
            goldMaterial
        );
        stem.position.y = 0.25;
        group.add(stem);

        const cup = new THREE.Mesh(
            new THREE.CylinderGeometry(0.38, 0.25, 0.32, 24, 1, true),
            goldMaterial
        );
        cup.position.y = 0.60;
        cup.castShadow = true;
        group.add(cup);

        const rim = new THREE.Mesh(
            new THREE.TorusGeometry(0.38, 0.03, 12, 24),
            goldMaterial
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.75;
        group.add(rim);

        const foot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.20, 0.28, 0.08, 20),
            goldMaterial
        );
        foot.position.y = 0.02;
        group.add(foot);
    }

    else if (type === "relic") {
        const core = new THREE.Mesh(
            new THREE.SphereGeometry(0.30, 24, 24),
            new THREE.MeshStandardMaterial({
                color: 0x7a8ea7,
                roughness: 0.55,
                metalness: 0.15
            })
        );
        core.position.y = 0.42;
        core.scale.y = 0.7;
        core.castShadow = true;
        group.add(core);

        const ring1 = new THREE.Mesh(
            new THREE.TorusGeometry(0.45, 0.04, 12, 30),
            goldMaterial
        );
        ring1.rotation.x = Math.PI / 2;
        ring1.position.y = 0.42;
        group.add(ring1);

        const ring2 = ring1.clone();
        ring2.rotation.y = Math.PI / 2;
        group.add(ring2);

        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.18, 0.15, 18),
            darkWoodMaterial
        );
        base.position.y = 0.05;
        group.add(base);
    }

    else if (type === "crystal") {
        const crystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.55, 0),
            new THREE.MeshPhysicalMaterial({
                color: 0x8ee1ff,
                transparent: true,
                opacity: 0.8,
                transmission: 0.6,
                roughness: 0.08,
                metalness: 0.0
            })
        );
        crystal.position.y = 0.75;
        crystal.scale.y = 1.5;
        crystal.castShadow = true;
        group.add(crystal);

        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(0.20, 0.26, 0.16, 18),
            goldMaterial
        );
        base.position.y = 0.08;
        group.add(base);
    }

    else if (type === "orb") {
        const core = new THREE.Mesh(
            new THREE.SphereGeometry(0.40, 28, 28),
            new THREE.MeshStandardMaterial({
                color: 0x6e4dd4,
                emissive: 0x3d2388,
                emissiveIntensity: 0.8,
                roughness: 0.35,
                metalness: 0.15
            })
        );
        core.position.y = 0.7;
        core.castShadow = true;
        group.add(core);

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.58, 0.03, 14, 30),
            goldMaterial
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.7;
        group.add(ring);

        const ring2 = ring.clone();
        ring2.rotation.y = Math.PI / 2;
        group.add(ring2);
    }

    else if (type === "lotus") {
        const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.07, 0.55, 10),
            goldMaterial
        );
        stem.position.y = 0.28;
        group.add(stem);

        for (let i = 0; i < 10; i++) {
            const petal = new THREE.Mesh(
                new THREE.SphereGeometry(0.22, 14, 14),
                new THREE.MeshStandardMaterial({
                    color: 0xd576b7,
                    roughness: 0.45,
                    metalness: 0.05
                })
            );
            petal.scale.set(0.55, 1.4, 0.3);
            petal.position.y = 0.78;
            petal.rotation.z = Math.PI / 2.5;
            petal.rotation.y = (Math.PI * 2 / 10) * i;
            petal.position.x = Math.cos((Math.PI * 2 / 10) * i) * 0.24;
            petal.position.z = Math.sin((Math.PI * 2 / 10) * i) * 0.24;
            group.add(petal);
        }

        const center = new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 18, 18),
            goldMaterial
        );
        center.position.y = 0.78;
        group.add(center);
    }

    else if (type === "helix") {
        for (let i = 0; i < 8; i++) {
            const sphere = new THREE.Mesh(
                new THREE.SphereGeometry(0.10, 16, 16),
                new THREE.MeshStandardMaterial({
                    color: i % 2 === 0 ? 0x7cc6ff : 0xffb6cf,
                    roughness: 0.4
                })
            );
            const angle = i * 0.78;
            sphere.position.set(Math.cos(angle) * 0.24, 0.25 + i * 0.20, Math.sin(angle) * 0.24);
            group.add(sphere);
        }

        const rod = new THREE.Mesh(
            new THREE.CylinderGeometry(0.04, 0.04, 1.9, 12),
            goldMaterial
        );
        rod.position.y = 0.92;
        group.add(rod);
    }

    return group;
}

function createArtifactDisplay({ title, description, type, x, z, glass = false }) {
    const display = new THREE.Group();
    display.position.set(x, 0, z);

    const pedestal = createPedestal();
    display.add(pedestal);

    const artifact = buildArtifact(type);
    artifact.position.y = 1.18;
    display.add(artifact);

    if (glass) {
        display.add(createGlassCase());
    }

    const frontLabel = createTextLabel(title, 1.25, 0.26, 28);
    frontLabel.position.set(0, 0.55, 0.84);
    display.add(frontLabel);

    scene.add(display);
    registerInteractive(display, title, description);

    registerObstacle(x, z, glass ? 1.4 : 1.2);
    
}

/*SAHNE*/
createMainRoom();
createSpecialRoom();
createExteriorArea();

/*TABLOLAR*/
createPainting({
    title: "Gece Işıkları",
    description: "Gece gökyüzünün ritmini ve ışığın hareketini betimleyen temsili bir peyzaj çalışmasıdır. Renk geçişleri ve derinlik algısı ile ziyaretçiye huzurlu ama etkileyici bir atmosfer sunar.",
    theme: "twilight",
    width: 3.2,
    height: 2.0,
    position: new THREE.Vector3(-8, 3.1, -13.7),
    rotationY: 0
});

createPainting({
    title: "Sessiz Portre",
    description: "Klasik portre estetiğini sade bir kompozisyonla yorumlayan bu eser, ifadeye ve bakışa odaklanır. Müzedeki portre temalı çalışmalar arasında merkez konumda yer alır.",
    theme: "portrait",
    width: 2.5,
    height: 3.2,
    position: new THREE.Vector3(0, 3.1, -13.7),
    rotationY: 0
});

createPainting({
    title: "Su Bahçesi",
    description: "Yumuşak renkler ve su yüzeyindeki ışık hareketleriyle tasarlanan bu temsili eser, doğanın dingin yönünü vurgulamak amacıyla sergilenmektedir.",
    theme: "garden",
    width: 3.0,
    height: 2.0,
    position: new THREE.Vector3(8, 3.1, -13.7),
    rotationY: 0
});

createPainting({
    title: "Kayıp Şehir",
    description: "Eski yapı kalıntıları ve dramatik biçimlerle oluşturulmuş bu kompozisyon, geçmiş uygarlıkların izlerini çağrıştıran atmosferik bir çalışmadır.",
    theme: "ruins",
    width: 3.0,
    height: 2.0,
    position: new THREE.Vector3(-13.7, 3.1, -7),
    rotationY: Math.PI / 2
});

createPainting({
    title: "Taş Avlu",
    description: "Mimari ögeler ve tarihî doku hissi taşıyan bu çalışma, klasik yapı estetiğini müze atmosferiyle bütünleştirmek amacıyla seçilmiştir.",
    theme: "architecture",
    width: 3.2,
    height: 2.0,
    position: new THREE.Vector3(-13.7, 3.1, 5.5),
    rotationY: Math.PI / 2
});

createPainting({
    title: "Derin Bakış",
    description: "Yoğun renk kontrastları ve belirgin ışık vurgularıyla oluşturulan bu eser, izleyicinin dikkatini merkeze çekerek derinlik ve odak hissi yaratır. Soyut ile figüratif arasında kalan bu çalışma, güçlü bir görsel etki bırakmayı amaçlar.",
    theme: "portrait2",
    width: 2.5,
    height: 3.1,
    position: new THREE.Vector3(13.7, 3.1, -7),
    rotationY: -Math.PI / 2
});

createPainting({
    title: "Zihin Katmanları",
    description: "Soyut biçimler ve farklı renk alanlarıyla oluşturulan bu çalışma, izleyicide serbest çağrışımlar uyandırmayı amaçlayan modern bir kompozisyondur.",
    theme: "abstract",
    width: 3.0,
    height: 2.0,
    position: new THREE.Vector3(13.7, 3.1, 5.5),
    rotationY: -Math.PI / 2
});

/*TARİHİ ESERLER*/
createArtifactDisplay({
    title: "Antik Amphora",
    description: "Amphora, antik dönemlerde sıvı ya da tahıl saklamak için kullanılan iki kulplu seramik kap türüdür. Bu örnek, günlük yaşam kültürünü temsil eden klasik bir sergileme nesnesidir.",
    type: "amphora",
    x: -8,
    z: -3.5,
    glass: false
});

createArtifactDisplay({
    title: "Mermer Büst",
    description: "Klasik heykel geleneğini temsil eden bu büst, yüz ve omuz formunu sade ama anıtsal bir yorumla sunmaktadır.",
    type: "bust",
    x: 0,
    z: -1.5,
    glass: false
});

createArtifactDisplay({
    title: "Kutsal Urn",
    description: "Urn biçimli bu eser, tarihî saklama kaplarından esinlenilerek hazırlanmış olup tören kültürünü çağrıştıran bir obje niteliğindedir.",
    type: "urn",
    x: 8,
    z: -3.5,
    glass: false
});

createArtifactDisplay({
    title: "Yazıtlı Tablet",
    description: "Eski dönemlerde bilgi kaydı ve metin aktarımı amacıyla kullanılan taş tabletlerden ilham alınarak oluşturulmuş temsili bir eserdir.",
    type: "tablet",
    x: -8,
    z: 6,
    glass: true
});

createArtifactDisplay({
    title: "Taş Dikilitaş",
    description: "Dikilitaşlar tarih boyunca anıtsal ve sembolik yapı öğeleri olarak kullanılmıştır. Bu örnek, o mirası modern bir sunumla yansıtır.",
    type: "obelisk",
    x: 0,
    z: 8,
    glass: false
});

createArtifactDisplay({
    title: "Altın Kase",
    description: "Parlak yüzeyi ve dengeli formuyla dikkat çeken bu obje, tören ve sunum kültürünü temsil eden estetik bir sergileme parçasıdır.",
    type: "bowl",
    x: 8,
    z: 6,
    glass: true
});

createArtifactDisplay({
    title: "Astral Kalıntı",
    description: "Mistik formu ve halka yapısıyla dikkat çeken bu nesne, geçmiş ile hayal gücünü bir araya getiren dekoratif bir tasarım olarak sergilenmektedir.",
    type: "relic",
    x: -4.2,
    z: 1.8,
    glass: true
});

createArtifactDisplay({
    title: "Seramik Kap",
    description: "Daha sade formuyla öne çıkan bu seramik eser, koleksiyonun tamamlayıcı ve dengeli parçalarından biri olarak müzede yer almaktadır.",
    type: "urn",
    x: 4.2,
    z: 1.8,
    glass: true
});

/*ÖZEL ODA - EŞSİZ TASARIMLAR*/
createArtifactDisplay({
    title: "Kristal Zaman",
    description: "Işığı farklı açılarda yansıtan bu özel tasarım kristal form, çağdaş sergileme anlayışıyla hazırlanmış eşsiz bir sanat nesnesidir.",
    type: "crystal",
    x: 18,
    z: -3.4,
    glass: true
});

createArtifactDisplay({
    title: "Enerji Küresi",
    description: "Dairesel halkalarla çevrelenen bu merkez küre, denge, hareket ve odak kavramlarını temsil eden özgün bir tasarım eseridir.",
    type: "orb",
    x: 24,
    z: -3.4,
    glass: false
});

createArtifactDisplay({
    title: "Mekanik Lotus",
    description: "Doğal form ile zarif metalik detayları bir araya getiren bu çalışma, özel oda için hazırlanan özgün dekoratif tasarımlardan biridir.",
    type: "lotus",
    x: 18,
    z: 3.4,
    glass: true
});

createArtifactDisplay({
    title: "Işık Sarmalı",
    description: "Yükselen spiral düzeniyle dikkat çeken bu eser, biçimsel tekrar ve ritim hissi oluşturan modern bir sanat objesidir.",
    type: "helix",
    x: 24,
    z: 3.4,
    glass: false
});

/*IŞIKLARI BAŞLAT*/
updateLights();

/* --------------------------------------------------
   MÜZİK KONTROLLERİ
-------------------------------------------------- */
musicToggleButton.addEventListener("click", async () => {
    try {
        if (bgMusic.paused) {
            await bgMusic.play();
            musicToggleButton.textContent = "Müziği Durdur";
        } else {
            bgMusic.pause();
            musicToggleButton.textContent = "Müziği Başlat";
        }
    } catch (error) {
        alert("Müzik başlatılamadı. Proje klasörüne 'museum-music.mp3' dosyasını ekleyin.");
    }
});

musicVolumeUpButton.addEventListener("click", () => {
    bgMusic.volume = Math.min(1, bgMusic.volume + 0.05);
    musicValue.textContent = bgMusic.volume.toFixed(2);
});

musicVolumeDownButton.addEventListener("click", () => {
    bgMusic.volume = Math.max(0, bgMusic.volume - 0.05);
    musicValue.textContent = bgMusic.volume.toFixed(2);
});

/*KAPI / IŞIK BUTONLARI*/
doorButton.addEventListener("click", () => {
    doorOpen = !doorOpen;
    doorTargetRotation = doorOpen ? -Math.PI / 2 : 0;
});

lightUpButton.addEventListener("click", () => {
    currentLightLevel = Math.min(3.0, currentLightLevel + 0.2);
    updateLights();
});

lightDownButton.addEventListener("click", () => {
    currentLightLevel = Math.max(0.2, currentLightLevel - 0.2);
    updateLights();
});

/*TIKLAMA SİSTEMİ*/
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener("click", (event) => {
    if (
        event.target.closest("#controls") ||
        event.target.closest("#infoPanel")
    ) {
        return;
    }

    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(clickableObjects, false);

    if (intersects.length > 0) {
        const selected = intersects[0].object;
        objectTitle.textContent = selected.userData.title;
        objectDescription.textContent = selected.userData.description;
    }
});

/*KAMERA HAREKETİ*/
const keys = {};
let isMouseDown = false;
let previousMouseX = 0;
let previousMouseY = 0;

let yaw = 0;
let pitch = 0;

window.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

renderer.domElement.addEventListener("mousedown", (event) => {
    if (event.button === 0) {
        isMouseDown = true;
        previousMouseX = event.clientX;
        previousMouseY = event.clientY;
    }
});

window.addEventListener("mouseup", () => {
    isMouseDown = false;
});

window.addEventListener("mousemove", (event) => {
    if (!isMouseDown) return;

    const deltaX = event.clientX - previousMouseX;
    const deltaY = event.clientY - previousMouseY;

    yaw -= deltaX * 0.004;
    pitch -= deltaY * 0.003;

    pitch = THREE.MathUtils.clamp(pitch, -0.45, 0.35);

    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

    previousMouseX = event.clientX;
    previousMouseY = event.clientY;
});

function checkCollision(newPos) {
  const margin = 0.6;

  // 🚪 KAPI GEÇİŞ ALANI (GENİŞ)
const inDoorZone =
        newPos.z > 12.5 &&
        newPos.z < 18 &&
        newPos.x > -2.5 &&
        newPos.x < 2.5;

    // Kapı bölgesindeyse
    if (inDoorZone) {
        // Kapı kapalıysa geçiş yok
        if (!doorOpen) {
            return true;
        }

        // Kapı açıksa geçiş serbest
        return false;
    }

    // 🏛 ANA ODA SINIR
    if (
        newPos.x < -13.5 + margin ||
        newPos.x > 28 - margin ||
        newPos.z < -13.5 + margin ||
        newPos.z > 40
    ) {
        return true;
    }

    // 🧱 Objeler
    for (let o of obstacles) {
        const dist = Math.hypot(newPos.x - o.x, newPos.z - o.z);
        if (dist < o.radius) return true;
    }

  return false;
}

function moveCamera() {
    const speed = 0.09;

    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const moveDirection = new THREE.Vector3();

    if (keys["w"]) moveDirection.add(forward);
    if (keys["s"]) moveDirection.sub(forward);
    if (keys["a"]) moveDirection.sub(right);
    if (keys["d"]) moveDirection.add(right);

    if (moveDirection.lengthSq() > 0) {
        moveDirection.normalize().multiplyScalar(speed);
        const newPos = camera.position.clone().add(moveDirection);

if (!checkCollision(newPos)) {
    camera.position.copy(newPos);
}
    }

    if (keys["e"]) camera.position.y += speed * 0.6;
    if (keys["q"]) camera.position.y -= speed * 0.6;

    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -18, 28);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -12.5, 50);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.4, 3.0);
}

/* --------------------------------------------------
   RESPONSIVE
-------------------------------------------------- */
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

/*ANİMASYON*/
function animate() {
    requestAnimationFrame(animate);

    moveCamera();
    doorPivot.rotation.y += (doorTargetRotation - doorPivot.rotation.y) * 0.08;

    renderer.render(scene, camera);
}

animate();