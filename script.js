
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ================================================
// ROOMIX 3D ENGINE
// ================================================

const viewport = document.getElementById("viewport");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#101827");
scene.fog = new THREE.Fog("#101827", 25, 55);

const camera = new THREE.PerspectiveCamera(
  45,
  viewport.clientWidth / viewport.clientHeight,
  0.1,
  100
);
camera.position.set(11, 9, 13);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(viewport.clientWidth, viewport.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1, 0);
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 4;
controls.maxDistance = 30;

// ================================================
// LIGHTING
// ================================================

scene.add(new THREE.HemisphereLight(0xd8e7ff, 0x65513d, 2.1));

const sun = new THREE.DirectionalLight(0xffe7ce, 3.2);
sun.position.set(-8, 13, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -15;
sun.shadow.camera.right = 15;
sun.shadow.camera.top = 15;
sun.shadow.camera.bottom = -15;
sun.shadow.bias = -0.0002;
scene.add(sun);

const fill = new THREE.PointLight(0x789cff, 25, 30);
fill.position.set(5, 6, 4);
scene.add(fill);

// ================================================
// TEXTURE GENERATOR
// ================================================

const textureCache = {};

function createTexture(type) {
  if (textureCache[type]) return textureCache[type];

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext("2d");
  const w = 1024;
  const h = 1024;

  if (type === "wood") {
    ctx.fillStyle = "#a77b53";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 250; i++) {
      const y = Math.random() * h;
      ctx.beginPath();
      ctx.moveTo(0, y);

      for (let x = 0; x <= w; x += 20) {
        ctx.lineTo(
          x,
          y + Math.sin(x * 0.012 + i) * 5 + Math.random() * 3
        );
      }

      ctx.strokeStyle = i % 3 === 0
        ? "rgba(45,23,10,.28)"
        : "rgba(255,210,155,.18)";
      ctx.lineWidth = Math.random() * 4 + 1;
      ctx.stroke();
    }
  }

  if (type === "marble") {
    ctx.fillStyle = "#e9e4dc";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 110; i++) {
      ctx.beginPath();
      let x = Math.random() * w;
      let y = Math.random() * h;
      ctx.moveTo(x, y);

      for (let j = 0; j < 15; j++) {
        x += Math.random() * 65 - 30;
        y += Math.random() * 70 - 30;
        ctx.lineTo(x, y);
      }

      ctx.strokeStyle = i % 3 === 0
        ? "rgba(130,110,95,.38)"
        : "rgba(120,135,150,.2)";
      ctx.lineWidth = Math.random() * 2.5 + .5;
      ctx.stroke();
    }
  }

  if (type === "concrete" || type === "stone") {
    ctx.fillStyle = type === "stone" ? "#817c73" : "#96999b";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 55000; i++) {
      const shade = Math.floor(Math.random() * 100 + 90);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * .2})`;
      const size = Math.random() * 4 + 1;
      ctx.fillRect(Math.random() * w, Math.random() * h, size, size);
    }

    if (type === "stone") {
      for (let i = 0; i < 80; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 70, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(30,25,20,.06)";
        ctx.fill();
      }
    }
  }

  if (type === "tile") {
    ctx.fillStyle = "#d8d1c7";
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 256) {
      for (let x = 0; x < w; x += 256) {
        ctx.fillStyle = "#eee8df";
        ctx.fillRect(x + 4, y + 4, 248, 248);
        ctx.strokeStyle = "rgba(100,90,80,.25)";
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 3, y + 3, 250, 250);
      }
    }
  }

  if (type === "fabric") {
    ctx.fillStyle = "#777d89";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < w; i += 4) {
      ctx.fillStyle = "rgba(255,255,255,.09)";
      ctx.fillRect(i, 0, 2, h);
      ctx.fillStyle = "rgba(0,0,0,.1)";
      ctx.fillRect(0, i, w, 2);
    }
  }

  if (type === "metal") {
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, "#606c7a");
    gradient.addColorStop(.45, "#d9e0e7");
    gradient.addColorStop(.55, "#8895a4");
    gradient.addColorStop(1, "#e1e6ec");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = "rgba(255,255,255,.04)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  textureCache[type] = texture;
  return texture;
}

function material(type = "plain", color = "#ffffff") {
  if (type === "plain") {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: .65
    });
  }

  return new THREE.MeshStandardMaterial({
    color,
    map: createTexture(type),
    bumpMap: createTexture(type),
    bumpScale: type === "fabric" ? .025 : .045,
    roughness: type === "marble" ? .25 : .75,
    metalness: type === "metal" ? .75 : .02
  });
}

const wood = material("wood");
const darkWood = material("wood", "#59402f");
const fabric = material("fabric", "#9299a8");
const white = material("plain", "#e8e4dc");
const black = material("plain", "#222a36");
const metal = material("metal");
const chrome = new THREE.MeshStandardMaterial({
  color: "#c3d0dd",
  metalness: .85,
  roughness: .2
});
const glass = new THREE.MeshPhysicalMaterial({
  color: "#80c9e8",
  transparent: true,
  opacity: .38,
  roughness: .08,
  metalness: .1
});

// ================================================
// ROOM
// ================================================

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 10),
  material("wood")
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallMat = material("concrete", "#e1ded7");

function wall(width, height, depth, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    wallMat.clone()
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
}

wall(12, 3.2, .18, 0, 1.6, -5);
wall(.18, 3.2, 10, -6, 1.6, 0);

const grid = new THREE.GridHelper(20, 40, 0x7185a5, 0x34445d);
grid.position.y = .015;
scene.add(grid);

// ================================================
// OBJECT MANAGEMENT
// ================================================

const objects = [];
let selected = null;
let selectionBox = null;
let spawnNumber = 0;
let dragging = false;
let pointerDown = false;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function box(parent, x, y, z, sx, sy, sz, mat) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    mat
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, x, y, z, top, bottom, height, mat) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(top, bottom, height, 32),
    mat
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function sphere(parent, x, y, z, radius, mat) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 16),
    mat
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function newGroup(type, name, icon) {
  const group = new THREE.Group();
  group.userData.type = type;
  group.userData.name = name;
  group.userData.icon = icon;
  group.userData.movable = true;

  group.position.set(
    (spawnNumber % 4 - 1.5) * 1.3,
    0,
    1 + Math.floor(spawnNumber / 4) * .7
  );

  spawnNumber++;
  scene.add(group);
  objects.push(group);

  return group;
}

function legs(group, width, depth, height, mat) {
  for (const x of [-width / 2 + .1, width / 2 - .1]) {
    for (const z of [-depth / 2 + .1, depth / 2 - .1]) {
      box(group, x, height / 2, z, .1, height, .1, mat);
    }
  }
}

function finish(group) {
  group.traverse(child => {
    if (child.isMesh) child.userData.root = group;
  });

  select(group);
  updateCount();
  return group;
}

// ================================================
// FURNITURE AND INTERIOR OBJECTS
// ================================================

const definitions = {
  sofa: ["დივანი", "🛋️"],
  armchair: ["სავარძელი", "🪑"],
  coffeeTable: ["ჟურნალის მაგიდა", "▤"],
  tv: ["ტელევიზორი", "📺"],
  fireplace: ["ბუხარი", "🔥"],
  bookshelf: ["წიგნების თარო", "📚"],
  bed: ["საწოლი", "🛏️"],
  nightstand: ["ტუმბო", "🗄️"],
  wardrobe: ["გარდერობი", "🚪"],
  dresser: ["კომოდი", "▤"],
  kitchenIsland: ["სამზარეულოს კუნძული", "▰"],
  fridge: ["მაცივარი", "🧊"],
  stove: ["ქურა", "♨️"],
  sink: ["ნიჟარა", "🚰"],
  kitchenCabinet: ["სამზარეულოს კარადა", "▥"],
  diningTable: ["სასადილო მაგიდა", "🍽️"],
  bathtub: ["აბაზანა", "🛁"],
  toilet: ["უნიტაზი", "🚽"],
  bathSink: ["ხელსაბანი", "🚰"],
  shower: ["შხაპი", "🚿"],
  desk: ["სამუშაო მაგიდა", "💻"],
  officeChair: ["საოფისე სკამი", "🪑"],
  plant: ["მცენარე", "🪴"],
  floorLamp: ["იატაკის სანათი", "💡"],
  rug: ["ხალიჩა", "▧"],
  painting: ["ნახატი", "🖼️"],
  ceilingLight: ["ჭერის სანათი", "✨"],
  mirror: ["სარკე", "◫"],
  partition: ["შიდა კედელი", "▰"],
  door: ["კარი", "🚪"],
  window: ["ფანჯარა", "▦"],
  stairs: ["კიბე", "▥"]
};

function createItem(type) {
  const [name, icon] = definitions[type] || ["ობიექტი", "◇"];
  const g = newGroup(type, name, icon);

  // Living room
  if (type === "sofa") {
    box(g, 0, .48, 0, 2.5, .5, 1, fabric);
    box(g, 0, .98, -.4, 2.5, .9, .2, fabric);
    box(g, -1.15, .72, 0, .2, .65, 1, fabric);
    box(g, 1.15, .72, 0, .2, .65, 1, fabric);
    legs(g, 2.2, .8, .22, darkWood);
    box(g, -.65, .79, .05, .65, .28, .65, white);
    box(g, .65, .79, .05, .65, .28, .65, white);
  }

  if (type === "armchair") {
    box(g, 0, .55, 0, 1, .25, 1, fabric);
    box(g, 0, 1.02, -.38, 1, .85, .22, fabric);
    box(g, -.48, .78, 0, .15, .6, 1, fabric);
    box(g, .48, .78, 0, .15, .6, 1, fabric);
    legs(g, .85, .85, .4, darkWood);
  }

  if (type === "coffeeTable" || type === "diningTable" || type === "desk") {
    const width = type === "diningTable" ? 2.2 : type === "desk" ? 1.8 : 1.4;
    const depth = type === "diningTable" ? 1.2 : .85;
    box(g, 0, .8, 0, width, .13, depth, wood);
    legs(g, width, depth, .75, darkWood);

    if (type === "desk") {
      box(g, 0, .91, -.2, .8, .04, .45, black);
      box(g, 0, 1.25, -.3, .75, .5, .05, black);
    }
  }

  if (type === "tv") {
    box(g, 0, 1.35, 0, 1.8, 1.05, .12, black);
    box(g, 0, 1.35, .07, 1.65, .9, .015,
      new THREE.MeshStandardMaterial({
        color: "#102442",
        emissive: "#153a68",
        emissiveIntensity: .7,
        roughness: .1
      })
    );
    box(g, 0, .58, 0, 1.3, .15, .45, wood);
    box(g, 0, .88, 0, .12, .5, .12, chrome);
  }

  if (type === "fireplace") {
    box(g, 0, .95, 0, 2, 1.9, .55, material("stone"));
    box(g, 0, .75, .29, 1.25, .9, .06, black);
    box(g, 0, .24, .34, .75, .12, .03,
      new THREE.MeshStandardMaterial({
        color: "#ff8b36",
        emissive: "#ff4d08",
        emissiveIntensity: 1.4
      })
    );
    box(g, 0, 1.95, 0, 2.2, .15, .7, material("marble"));
  }

  if (type === "bookshelf") {
    box(g, 0, 1.2, 0, 1.7, 2.4, .25, darkWood);
    for (const y of [.35, .95, 1.55, 2.15]) {
      box(g, 0, y, .2, 1.65, .07, .55, wood);
      for (let i = 0; i < 4; i++) {
        box(g, -.55 + i * .35, y + .2, .3, .17, .32, .18,
          [material("plain", "#547b9c"), material("plain", "#a66b55"), material("plain", "#d1b47a")][i % 3]
        );
      }
    }
  }

  // Bedroom
  if (type === "bed") {
    box(g, 0, .28, 0, 2.3, .35, 2.8, darkWood);
    box(g, 0, .52, .1, 2.2, .25, 2.65, white);
    box(g, 0, .95, -1.28, 2.3, .9, .16, wood);
    box(g, -.55, .72, -.8, .7, .18, .55, fabric);
    box(g, .55, .72, -.8, .7, .18, .55, fabric);
    box(g, 0, .67, .5, 2.1, .12, 1.2, material("fabric", "#6c7c9d"));
  }

  if (type === "nightstand" || type === "dresser") {
    const w = type === "dresser" ? 1.5 : .65;
    box(g, 0, .55, 0, w, 1.1, .65, wood);
    box(g, 0, 1.12, 0, w + .08, .08, .72, material("marble"));
    for (const y of [.35, .7]) {
      box(g, 0, y, .34, w - .12, .28, .035, white);
      sphere(g, 0, y, .4, .035, chrome);
    }
  }

  if (type === "wardrobe") {
    box(g, 0, 1.35, 0, 1.8, 2.7, .7, darkWood);
    box(g, -.45, 1.35, .37, .85, 2.55, .035, wood);
    box(g, .45, 1.35, .37, .85, 2.55, .035, wood);
    sphere(g, -.08, 1.35, .43, .035, chrome);
    sphere(g, .08, 1.35, .43, .035, chrome);
  }

  // Kitchen
  if (type === "kitchenIsland" || type === "kitchenCabinet") {
    const width = type === "kitchenIsland" ? 2.3 : 1.6;
    box(g, 0, .48, 0, width, .95, .75, material("plain", "#d7d2ca"));
    box(g, 0, 1, 0, width + .1, .12, .85, material("marble"));
    for (let x = -width / 2 + .3; x < width / 2; x += .55) {
      box(g, x, .52, .39, .42, .72, .025, white);
      sphere(g, x, .55, .43, .025, chrome);
    }
  }

  if (type === "fridge") {
    box(g, 0, 1.2, 0, .95, 2.4, .85, metal);
    box(g, 0, 1.25, .44, .88, 1.35, .025, white);
    box(g, 0, .45, .44, .88, .65, .025, white);
    box(g, .36, 1.25, .48, .035, .65, .035, chrome);
    box(g, .36, .45, .48, .035, .4, .035, chrome);
  }

  if (type === "stove") {
    box(g, 0, .5, 0, 1.2, 1, .75, white);
    box(g, 0, 1.03, 0, 1.25, .08, .8, black);
    for (const x of [-.35, .35]) {
      for (const z of [-.22, .22]) {
        cylinder(g, x, 1.09, z, .14, .14, .035, chrome);
      }
    }
  }

  if (type === "sink") {
    box(g, 0, .45, 0, 1.2, .9, .75, wood);
    box(g, 0, .93, 0, 1.25, .08, .8, material("marble"));
    box(g, 0, 1, 0, .65, .04, .4, chrome);
    cylinder(g, .28, 1.18, -.1, .025, .025, .35, chrome);
  }

  // Bathroom
  if (type === "bathtub") {
    box(g, 0, .3, 0, 2.2, .55, 1.1, white);
    box(g, 0, .6, 0, 2.05, .12, .95, material("plain", "#d8e9ee"));
    box(g, 0, .67, 0, 1.7, .04, .7, glass);
  }

  if (type === "toilet") {
    box(g, 0, .35, -.12, .55, .65, .65, white);
    sphere(g, 0, .35, .22, .32, white);
    box(g, 0, .85, -.35, .58, .65, .18, white);
  }

  if (type === "bathSink") {
    box(g, 0, .45, 0, 1.1, .9, .6, wood);
    sphere(g, 0, 1, 0, .45, white);
    cylinder(g, .25, 1.2, -.1, .025, .025, .35, chrome);
  }

  if (type === "shower") {
    box(g, 0, .06, 0, 1.2, .12, 1.2, material("tile"));
    for (const x of [-.58, .58]) {
      box(g, x, 1.2, 0, .035, 2.3, 1.2, glass);
    }
    box(g, 0, 2.35, 0, 1.2, .04, 1.2, chrome);
    cylinder(g, 0, 2.15, 0, .18, .18, .08, chrome);
  }

  // Office
  if (type === "officeChair") {
    box(g, 0, .62, 0, .75, .17, .75, black);
    box(g, 0, 1.15, -.3, .72, .9, .15, fabric);
    cylinder(g, 0, .3, 0, .07, .07, .5, chrome);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      box(g, Math.cos(a) * .32, .08, Math.sin(a) * .32, .55, .07, .08, black);
    }
  }

  // Decoration
  if (type === "plant") {
    cylinder(g, 0, .25, 0, .3, .22, .5, material("plain", "#b8754e"));
    const green = material("plain", "#398b52");

    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9;
      const leaf = sphere(g, Math.cos(a) * .2, .8 + (i % 3) * .12, Math.sin(a) * .2, .16, green);
      leaf.scale.set(.65, 2.2, .5);
      leaf.rotation.z = Math.cos(a) * .45;
    }
    sphere(g, 0, 1.2, 0, .18, green);
  }

  if (type === "floorLamp") {
    cylinder(g, 0, .08, 0, .32, .32, .15, chrome);
    cylinder(g, 0, .9, 0, .04, .04, 1.6, metal);
    cylinder(g, 0, 1.8, 0, .32, .12, .4, white);
    const light = new THREE.PointLight(0xffd9a0, 9, 6);
    light.position.set(0, 1.65, 0);
    g.add(light);
  }

  if (type === "rug") {
    box(g, 0, .025, 0, 3, .05, 2.2, material("fabric", "#777f9b"));
    box(g, 0, .053, 0, 2.8, .008, 2, material("plain", "#c2a98c"));
  }

  if (type === "painting") {
    box(g, 0, 1.5, 0, 1.3, 1, .08, darkWood);
    box(g, 0, 1.5, .05, 1.12, .82, .02, material("plain", "#527da8"));
    sphere(g, -.25, 1.65, .09, .18, material("plain", "#e5b66c"));
    box(g, .1, 1.25, .09, .65, .25, .03, material("plain", "#3c826e"));
  }

  if (type === "ceilingLight") {
    cylinder(g, 0, 2.8, 0, .06, .06, .3, chrome);
    cylinder(g, 0, 2.6, 0, .4, .15, .35, white);
    const light = new THREE.PointLight(0xffe2b6, 12, 8);
    light.position.set(0, 2.35, 0);
    g.add(light);
  }

  if (type === "mirror") {
    box(g, 0, 1.4, 0, 1.1, 1.6, .08, darkWood);
    box(g, 0, 1.4, .05, .95, 1.45, .02,
      new THREE.MeshStandardMaterial({
        color: "#9ec4d8",
        metalness: .85,
        roughness: .12
      })
    );
  }

  // Construction
  if (type === "partition") {
    box(g, 0, 1.5, 0, 3.5, 3, .16, material("concrete"));
  }

  if (type === "door") {
    box(g, 0, 1.1, 0, 1.05, 2.2, .14, wood);
    sphere(g, .38, 1.1, .09, .045, chrome);
  }

  if (type === "window") {
    box(g, 0, 1.4, 0, 1.8, 1.5, .1, white);
    box(g, 0, 1.4, .06, 1.62, 1.32, .025, glass);
    box(g, 0, 1.4, .1, .045, 1.35, .05, white);
    box(g, 0, 1.4, .1, 1.65, .045, .05, white);
  }

  if (type === "stairs") {
    for (let i = 0; i < 7; i++) {
      box(g, 0, .13 + i * .22, .85 - i * .3, 1.8, .25, .38, material("wood"));
    }
  }

  return finish(g);
}

// ================================================
// SELECTION AND INSPECTOR
// ================================================

function select(object) {
  selected = object;

  if (selectionBox) {
    scene.remove(selectionBox);
    selectionBox = null;
  }

  if (!object) {
    document.getElementById("selectionTag").textContent = "ობიექტი არ არის არჩეული";
    document.getElementById("selectedName").textContent = "არაფერი არჩეულია";
    document.getElementById("selectedInfo").textContent = "აირჩიე ობიექტი სამუშაო სივრცეში";
    document.getElementById("selectedIcon").textContent = "◇";
    return;
  }

  selectionBox = new THREE.BoxHelper(object, 0x75a0ff);
  scene.add(selectionBox);

  document.getElementById("selectionTag").textContent = "არჩეულია: " + object.userData.name;
  document.getElementById("selectedName").textContent = object.userData.name;
  document.getElementById("selectedInfo").textContent = "3D ობიექტი · ROOMIX";
  document.getElementById("selectedIcon").textContent = object.userData.icon;

  updateInspector();
}

function updateInspector() {
  if (!selected) return;

  const p = selected.position;
  const s = selected.scale;

  document.getElementById("posX").value = p.x.toFixed(2);
  document.getElementById("posY").value = p.y.toFixed(2);
  document.getElementById("posZ").value = p.z.toFixed(2);

  document.getElementById("scaleX").value = s.x.toFixed(2);
  document.getElementById("scaleY").value = s.y.toFixed(2);
  document.getElementById("scaleZ").value = s.z.toFixed(2);
}

function updateCount() {
  document.getElementById("objectCount").textContent =
    "ობიექტები: " + objects.length;
}

// ================================================
// POINTER: SELECT AND DRAG
// ================================================

function setPointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
}

renderer.domElement.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;

  setPointer(event);
  const hits = raycaster.intersectObjects(objects, true);

  if (hits.length) {
    const root = hits[0].object.userData.root;

    if (root) {
      select(root);
      pointerDown = true;
      dragging = false;
      controls.enabled = false;

      dragPlane.constant = -root.position.y;
      renderer.domElement.setPointerCapture(event.pointerId);
    }
  } else {
    select(null);
  }
});

renderer.domElement.addEventListener("pointermove", event => {
  if (!pointerDown || !selected) return;

  setPointer(event);
  const point = new THREE.Vector3();

  if (raycaster.ray.intersectPlane(dragPlane, point)) {
    dragging = true;
    selected.position.x = THREE.MathUtils.clamp(point.x, -5.3, 5.3);
    selected.position.z = THREE.MathUtils.clamp(point.z, -4.3, 4.3);

    if (selectionBox) selectionBox.update();
    updateInspector();
  }
});

function stopDrag() {
  pointerDown = false;
  dragging = false;
  controls.enabled = true;
}

window.addEventListener("pointerup", stopDrag);
window.addEventListener("pointercancel", stopDrag);

// ================================================
// LIBRARY FILTERS AND SEARCH
// ================================================

document.querySelectorAll(".asset").forEach(button => {
  button.addEventListener("click", () => {
    createItem(button.dataset.item);
  });
});

let activeCategory = "all";

function filterAssets() {
  const search = document.getElementById("search").value.toLowerCase();

  document.querySelectorAll(".asset").forEach(asset => {
    const categoryMatch =
      activeCategory === "all" ||
      asset.dataset.category === activeCategory;

    const searchMatch = asset.textContent.toLowerCase().includes(search);

    asset.style.display = categoryMatch && searchMatch ? "flex" : "none";
  });
}

document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.category;
    filterAssets();
  });
});

document.getElementById("search").addEventListener("input", filterAssets);

// ================================================
// OBJECT SETTINGS
// ================================================

const positionFields = {
  posX: "x",
  posY: "y",
  posZ: "z"
};

Object.entries(positionFields).forEach(([id, axis]) => {
  document.getElementById(id).addEventListener("change", event => {
    if (!selected) return;
    selected.position[axis] = Number(event.target.value);
    if (selectionBox) selectionBox.update();
  });
});

const scaleFields = {
  scaleX: "x",
  scaleY: "y",
  scaleZ: "z"
};

Object.entries(scaleFields).forEach(([id, axis]) => {
  document.getElementById(id).addEventListener("change", event => {
    if (!selected) return;
    selected.scale[axis] = Math.max(.1, Number(event.target.value));
    if (selectionBox) selectionBox.update();
  });
});

document.getElementById("textureType").addEventListener("change", event => {
  if (!selected) return;

  selected.traverse(child => {
    if (!child.isMesh) return;
    child.material = material(event.target.value);
  });
});

document.getElementById("objectColor").addEventListener("input", event => {
  if (!selected) return;

  selected.traverse(child => {
    if (!child.isMesh) return;

    const mats = Array.isArray(child.material)
      ? child.material
      : [child.material];

    mats.forEach(mat => {
      if (mat.color) mat.color.set(event.target.value);
    });
  });
});

document.getElementById("rotateBtn").addEventListener("click", () => {
  if (!selected) return;
  selected.rotation.y += Math.PI / 2;
  if (selectionBox) selectionBox.update();
});

document.getElementById("duplicateBtn").addEventListener("click", () => {
  if (!selected) return;

  const copy = createItem(selected.userData.type);
  copy.position.copy(selected.position);
  copy.position.x += .9;
  copy.position.z += .5;
  copy.rotation.copy(selected.rotation);
  copy.scale.copy(selected.scale);
  select(copy);
});

document.getElementById("deleteBtn").addEventListener("click", () => {
  if (!selected) return;

  scene.remove(selected);
  const index = objects.indexOf(selected);
  if (index >= 0) objects.splice(index, 1);

  select(null);
  updateCount();
});

// ================================================
// CAMERA
// ================================================

function cameraView(x, y, z) {
  camera.position.set(x, y, z);
  controls.target.set(0, 1, 0);
  controls.update();
}

document.getElementById("resetCamera").addEventListener("click", () => {
  cameraView(11, 9, 13);
});

document.getElementById("view3d").addEventListener("click", () => {
  cameraView(11, 9, 13);
  document.getElementById("view3d").classList.add("active");
  document.getElementById("viewTop").classList.remove("active");
});

document.getElementById("viewTop").addEventListener("click", () => {
  cameraView(0, 19, .01);
  document.getElementById("viewTop").classList.add("active");
  document.getElementById("view3d").classList.remove("active");
});

let gridOn = true;

document.getElementById("toggleGrid").addEventListener("click", event => {
  gridOn = !gridOn;
  grid.visible = gridOn;
  event.currentTarget.classList.toggle("active", gridOn);
});

// ================================================
// SAVE / LOAD
// ================================================

function saveProject() {
  const data = objects.map(object => ({
    type: object.userData.type,
    position: object.position.toArray(),
    rotation: object.rotation.toArray(),
    scale: object.scale.toArray()
  }));

  localStorage.setItem("roomix-project-v2", JSON.stringify(data));

  const btn = document.getElementById("saveBtn");
  btn.textContent = "შენახულია ✓";
  setTimeout(() => btn.textContent = "შენახვა", 1600);
}

function loadProject() {
  const saved = localStorage.getItem("roomix-project-v2");
  if (!saved) return;

  try {
    const data = JSON.parse(saved);

    data.forEach(item => {
      if (!definitions[item.type]) return;

      const object = createItem(item.type);
      object.position.fromArray(item.position);
      object.rotation.fromArray(item.rotation);
      object.scale.fromArray(item.scale);
    });

    select(null);
  } catch (error) {
    console.warn("პროექტის ჩატვირთვა ვერ მოხერხდა:", error);
  }
}

document.getElementById("saveBtn").addEventListener("click", saveProject);

document.getElementById("undoBtn").addEventListener("click", () => {
  if (!objects.length) return;

  const last = objects.pop();
  scene.remove(last);
  select(null);
  updateCount();
});


// ================================================
// RESIZE AND RENDER
// ================================================

window.addEventListener("resize", () => {
  const width = viewport.clientWidth;
  const height = viewport.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
});

function animate() {
  requestAnimationFrame(animate);

  controls.update();

  if (selectionBox && selected) {
    selectionBox.update();
  }

  renderer.render(scene, camera);
}

// ================================================
// START
// ================================================

loadProject();
updateCount();

document.getElementById("loading").classList.add("hidden");

animate();
