import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'


// ---------- Canvas / Renderer ----------
const canvas = document.querySelector('#scene')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
//desactivo sombrar en movil
if (window.innerWidth < 768) {
  renderer.shadowMap.enabled = false
}


// ---------- Scene / Camera ----------

const startCameraPos = new THREE.Vector3(7, 5, 10)
const startTarget = new THREE.Vector3(0, 1, 0)

const scene = new THREE.Scene()
scene.fog = new THREE.FogExp2(0x0b1d2a, 0.035)

scene.background = new THREE.Color(0x0b1d2a)


const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  200
)
camera.position.set(7, 5, 10)
if (window.innerWidth < 768) {
  camera.position.set(5, 4, 8)
}

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.target.set(0, 1, 0)
controls.minDistance = 4
controls.maxDistance = 22
controls.maxPolarAngle = Math.PI * 0.48



if (window.innerWidth < 768) {
  controls.minDistance = 6
  controls.maxDistance = 12
  controls.maxPolarAngle = Math.PI * 0.45
}

// ---------- Lights ----------
scene.add(new THREE.AmbientLight(0x6fa9ff, 0.4))

const moon = new THREE.DirectionalLight(0x9ecbff, 1.2)
moon.position.set(5, 12, 6)

moon.castShadow = true

// 👇 tamaño del mapa de sombras
moon.shadow.mapSize.width = 1024
moon.shadow.mapSize.height = 1024

// 👇 área que cubre la sombra (MUY IMPORTANTE)
moon.shadow.camera.left = -20
moon.shadow.camera.right = 20
moon.shadow.camera.top = 20
moon.shadow.camera.bottom = -20

scene.add(moon)



// ---------- Ground ----------
const textureLoader = new THREE.TextureLoader()
const grass = textureLoader.load('/textures/grass.png')

grass.wrapS = THREE.RepeatWrapping
grass.wrapT = THREE.RepeatWrapping
grass.repeat.set(40, 40)   // cuántas veces se repite

const groundMat = new THREE.MeshStandardMaterial({
  map: grass,
  roughness: 1,
  metalness: 0,
  color: 0x88aa88
})
const groundGeo = new THREE.PlaneGeometry(300, 300)
const ground = new THREE.Mesh(groundGeo, groundMat)
ground.rotation.x = -Math.PI / 2
ground.position.y = 0
ground.receiveShadow = true

scene.add(ground)

const fireflies = []

for (let i = 0; i < 40; i++) {
  const geo = new THREE.SphereGeometry(0.03, 6, 6)
  const mat = new THREE.MeshBasicMaterial({ color: 0xfff6a8 })

  const f = new THREE.Mesh(geo, mat)
  f.position.set(
    (Math.random() - 0.5) * 20,
    Math.random() * 3 + 0.5,
    (Math.random() - 0.5) * 20
  )

  scene.add(f)
  fireflies.push(f)
}


// ---------- LAGO ----------
let lake

const lakeGeo = new THREE.CircleGeometry(8, 128)

const lakeMat = new THREE.MeshStandardMaterial({
  color: 0x1a4f6b,
  roughness: 0.2,
  metalness: 0.8,
  transparent: true,
  opacity: 0.85
})



 lake = new THREE.Mesh(lakeGeo, lakeMat)
 lake.material.depthWrite = false

lake.rotation.x = -Math.PI / 2
lake.position.set(10.5, 0.2, -8)   // mueve el lago donde quieras
lake.receiveShadow = true


const pos = lake.geometry.attributes.position
const original = pos.array.slice()


scene.add(lake)


// ---------- Sky (simple gradient-like) ----------
scene.background = new THREE.Color(0x0b1020)


//estrellas
const starsGeo = new THREE.BufferGeometry()
const starCount = 800

const positions = new Float32Array(starCount * 3)

for (let i = 0; i < starCount * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 150
}

starsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

const starsMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.25,
  transparent: true,
    blending: THREE.AdditiveBlending,

  depthWrite: false
})


const stars = new THREE.Points(starsGeo, starsMat)
scene.add(stars)
createCabin(8, -20)


//luna
const moonGeo = new THREE.SphereGeometry(1.5, 32, 32)
const moonMat = new THREE.MeshBasicMaterial({ color: 0xe8f2ff })
const moonMesh = new THREE.Mesh(moonGeo, moonMat)
const moonLight = new THREE.DirectionalLight(0x9ecbff, 1.4)
moonLight.position.set(-10, 12, -8)
scene.add(moonLight)

moonMesh.position.set(-15, 12, -20)
scene.add(moonMesh)




//----------------------Texto---------
const fontLoader = new FontLoader()
let textMesh=null
let cabinProjects = null

fontLoader.load(
  'https://threejs.org/examples/fonts/helvetiker_regular.typeface.json',
  (font) => {

    const textGeo = new TextGeometry('BESHALOMS', {
      font: font,
      size: 12,
      height: 0.1,
      curveSegments: 8,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.2
    })

    textGeo.center()

    const textMat = new THREE.MeshStandardMaterial({
      color: 0xfff4a3,
      emissive: 0xffe07a,
      emissiveIntensity: 0.6
    })

    textMesh = new THREE.Mesh(textGeo, textMat)
    textMesh.scale.set(0.08, 0.08, 0.01)
     textMesh.position.set(-4, 3, 2)


   //  textMesh.rotation.y = Math.PI


    scene.add(textMesh)

    // 👇 UNA sola animación flotante
    function floatText() {
      textMesh.position.y = 6 + Math.sin(Date.now() * 0.001) * 0.2
      requestAnimationFrame(floatText)
    }

    floatText()

    }
)







// ---------- Helpers ----------
function makeTree({ x, z, label }) {
  
  const group = new THREE.Group()
  group.position.set(x, 0, z)
  group.userData.label = label

  // Tronco
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 1.6, 10),
    new THREE.MeshStandardMaterial({ color: 0x6a4326 })
  )
  trunk.position.y = 0.8
  group.add(trunk)

  // Copas en capas (esto los hace bonitos)
  const green = new THREE.MeshStandardMaterial({ color: 0x2f7d32 })

  const layer1 = new THREE.Mesh(
    new THREE.ConeGeometry(1.2, 1.6, 12),
    green

  )
  layer1.position.y = 2.1

  const layer2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.9, 1.4, 12),
    green
  )
  layer2.position.y = 3

  const layer3 = new THREE.Mesh(
    new THREE.ConeGeometry(0.6, 1.2, 12),
    green
  )
  layer3.position.y = 3.8

  group.add(layer1, layer2, layer3)

  // Hitbox invisible
  const hitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.2, 4.5, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  )
  hitbox.position.y = 2.2
  hitbox.userData = { ...group.userData }
  group.add(hitbox)
  hitbox.name = 'tree-hitbox'
trunk.castShadow = true
layer1.castShadow = true
layer2.castShadow = true
layer3.castShadow = true




  scene.add(group)
  return hitbox
}

//-----Piedras
function makeRock({ x, z, label }) {

  const group = new THREE.Group()
  group.position.set(x, 0, z)
  group.userData.label = label

  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.9, 0),
    new THREE.MeshStandardMaterial({
      color: 0x7a7a7a,
      roughness: 1
    })
  )

  rock.position.y = 0.6
  rock.castShadow = true
  group.add(rock)

  // hitbox invisible
  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 8, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  )
  hitbox.position.y = 0.8
  hitbox.userData = { ...group.userData }
  group.add(hitbox)

  scene.add(group) 
  return hitbox
}
//---------planta magica
function makeMagicPlant({ x, z, label }) {
  const group = new THREE.Group()
  group.position.set(x, 0, z)
  group.userData.label = label

  // tallo con forma más natural
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 1.2, 10),
    new THREE.MeshStandardMaterial({ color: 0x1f6b34, roughness: 1 })
  )
  stem.position.y = 0.6
  stem.castShadow = true
  group.add(stem)

  // hojas (3 hojas en cruz)
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x39b54a,
    roughness: 0.9
  })

  function leaf(y, ry) {
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 8), leafMat)
    l.position.y = y
    l.rotation.z = Math.PI * 0.5
    l.rotation.y = ry
    l.castShadow = true
    return l
  }

  group.add(leaf(0.55, 0))
  group.add(leaf(0.55, Math.PI * 0.66))
  group.add(leaf(0.55, Math.PI * 1.33))

  // flor / brote (más creíble que esfera)
  const bud = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.18, 0),
    new THREE.MeshStandardMaterial({
      color: 0x7cffc4,
      emissive: 0x2cffb2,
      emissiveIntensity: 0.9,
      roughness: 0.3
    })
  )
  bud.position.y = 1.25
  bud.castShadow = true
  group.add(bud)

  // hitbox invisible
  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 8, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  )
  hitbox.position.y = 0.9
  hitbox.userData = { ...group.userData }
  group.add(hitbox)

  // guardamos referencias para animar luego
  group.userData.bud = bud
  group.userData.stem = stem

  scene.add(group)
  return hitbox
}
//----------otra planta
function makeTechCrystal({ x, z, label }) {

  const group = new THREE.Group()
  group.position.set(x, 0, z)
  group.userData.label = label

  // base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.6, 0.15, 20),
    new THREE.MeshStandardMaterial({
      color: 0x0b1d2a,
      metalness: 1,
      roughness: 0.4
    })
  )
  base.position.y = 0.08
  base.castShadow = true
  group.add(base)

  // cristal (forma bonita y simple)
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.5, 0),
    new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.5,
      metalness: 0,
      roughness: 0.2
    })
  )
  crystal.position.y = 0.9
  crystal.castShadow = true
  group.add(crystal)

  // hitbox invisible
  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 10, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
  )
  hitbox.position.y = 0.9
  hitbox.userData = { ...group.userData }
  group.add(hitbox)

  // guardar para animación
  group.userData.crystal = crystal

  scene.add(group)
  return hitbox
}
// ---------- “Trees” as navigation ----------
const clickable = []
clickable.push(makeTechCrystal({ x: -5.5, z: -2.5, label: 'about' }))
clickable.push(makeTechCrystal({ x: 3.5, z: -2.0, label: 'projects' }))
clickable.push(makeTechCrystal({ x: -2.8, z: 3.2, label: 'skills' }))
clickable.push(makeTechCrystal({ x: 3.2, z: 3.6, label: 'contact' }))
clickable.push(makeTechCrystal({ x: 6, z: -1, label: 'java' }))
clickable.push(makeMagicPlant({ x: -6, z: 1, label: 'spring' }))
clickable.push(makeTechCrystal({ x: -8, z: 1, label: 'android' }))
clickable.push(makeTechCrystal({ x: -10, z: 1, label: 'php' }))
clickable.push(makeTechCrystal({ x: 10, z: 5, label: 'tarot' }))

// decorativos
makeRock({ x: 6, z: -1 })
makeTree({ x: -3.5, z: -2.5})
makeTree({ x: -4.8, z: 3.2})
makeTree({ x: 4.2, z: 3.6})
makeRock({ x: 3.9, z: -5 })
makeTree({ x: 1.2, z: 3.6})
makeTree({ x: 0.5, z: 1.6})
makeTree({ x:  5.5, z: -2.0})
makeTree({ x: -8, z: -3 })
makeTree({ x: -6, z: 2 })
makeTree({ x: 7, z: 5 })
makeRock({ x: -12, z: -1})
makeTree({ x: -10, z: 5})
makeTree({ x: -3, z: 10})
makeTree({ x: -2, z: 3.6})
makeTree({ x: 0.5, z: 8.6})
makeTree({ x: 1, z: 6.6})

function plantForest(amount = 40, radius = 35) {

  for (let i = 0; i < amount; i++) {

    const x = (Math.random() - 0.5) * radius
    const z = (Math.random() - 0.5) * radius
    const x1=x+1;
    const z2=z+1;

    // evitamos que salgan encima del centro
    if (Math.abs(x) < 4 && Math.abs(z) < 4) continue

   

    makeTree({ x, z })
    makeMagicPlant({  
        x: x + Math.random()*3 - 1,
        z: z + Math.random()*3 - 1
      })
  }
}

// crear bosque decorativo
plantForest(60, 60)


// ---------- UI Panel ----------
const panel = document.querySelector('#panel')
const panelTitle = document.querySelector('#panel-title')
const panelContent = document.querySelector('#panel-content')
const closeBtn = document.querySelector('#close')

const CONTENT = {
  about: {
    title: '🌲 Sobre mí',
    html: `
      <p>Soy <strong>Beshaloms</strong>. Este bosque representa mi crecimiento como desarrolladora.</p>
      <ul>
        <li>Me gusta estar aprendiendo constantemente.</li>
        <li>Los retos los resulevo por la constancia y disciplina que me caracterizan</li>
      </ul>
    `
  },
 projects: {
  title: '🪵 Proyectos',
  html: `
    <div class="card">
      <h3>Portfolio Three.js</h3>
      <p>Portfolio interactivo 3D desarrollado con Three.js.</p>
    </div>

    <div class="card">
      <h3>Proyectos Java DAM</h3>
      <p>Aplicaciones Java con arquitectura MVC y bases de datos.</p>
      <a href="TU_GITHUB" target="_blank">Ver en GitHub</a>
    </div>

    <div class="card">
      <h3>App Android (en desarrollo)</h3>
      <p>Aplicación móvil en proceso. Próximamente publicada.</p>
    </div>
  `
},

  skills: {
    title: '✨ Tecnologías',
    html: `
    <div class="card">
  <h3>💻 Habilidades técnicas</h3>

  <p><strong>Lenguajes y desarrollo:</strong><br>
  Java (POO, MVC, Maven), Kotlin, SQL, PHP, HTML, CSS, JavaScript </p>

  <p><strong>Desarrollo móvil:</strong><br>
  Android con Kotlin, Jetpack Compose, arquitectura de aplicaciones móviles</p>

  <p><strong>Backend y frameworks:</strong><br>
  Spring Boot, desarrollo de APIs y lógica de negocio</p>

  <p><strong>Desarrollo web:</strong><br>
  WordPress, Bootstrap, diseño responsive y maquetación web</p>

  <p><strong>Bases de datos:</strong><br>
  Oracle, SQL Developer, modelado relacional y consultas complejas</p>

  <p><strong>Tecnologías XML:</strong><br>
  XML, DTD, XSLT, XPath, validación y transformación de datos</p>

  <p><strong>Otros conocimientos:</strong><br>
  GitHub, Three.js, interfaces interactivas, fundamentos de seguridad informática</p>
</div>

     
    `
  },
  contact: {
    title: '🌙 Contacto',
    html: `
      <p>Puedes localizarme</p>
      <ul>
        <li>beshaloms@icloud.com</li>
        <li>https://github.com/Beshaloms</li>
      
      </ul>
    `
  },
  java: {
  title: '☕ Java',
  html: `<p>Lenguaje principal con el que desarrollo aplicaciones MVC, backend y lógica.</p>`
},
spring: {
  title: '🌿 Spring Boot',
  html: `<p>Framework backend para APIs y aplicaciones empresariales.</p>`
},
android: {
  title: '📱 Android - Jetpack Compose',
  html: `
    <p>Desarrollo de apps Android con <strong>Kotlin</strong> y <strong>Jetpack Compose</strong>.</p>
    <ul>
      <li>UI declarativa con Compose</li>
      <li>Navegación y gestión de estado</li>
      <li>Arquitectura (MVVM) y buenas prácticas</li>
    </ul>
  `
},
php: {
  title: '🐘 PHP',
  html: `
    <p>Desarrollo backend con <strong>PHP</strong> para aplicaciones web dinámicas.</p>
    <ul>
      <li>Creación de APIs y lógica de servidor</li>
      <li>Conexión a bases de datos (MySQL / MariaDB)</li>
      <li>Procesamiento de formularios y sesiones</li>
      <li>Uso en proyectos web y CMS como WordPress</li>
    </ul>
  `
},
  tarot:{
    title:'www.senderosdeltarot.com',
    html:`    <p>Web desarrollada en Java</p>`

}

function openPanel(key) {
  const data = CONTENT[key]
  if (!data) return
  panelTitle.textContent = data.title
  panelContent.innerHTML = data.html
  panel.classList.add('open')
}

function closePanel() {
  panel.classList.remove('open')
    // 👉 volver a la posición inicial
  camera.position.copy(startCameraPos)
  controls.target.copy(startTarget)
}

closeBtn.addEventListener('click', closePanel)

// ---------- Raycaster for click ----------
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()

function onPointerDown(e) {
  // Convert mouse coords to NDC
  const rect = renderer.domElement.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * 2 - 1
  const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
  pointer.set(x, y)

  raycaster.setFromCamera(pointer, camera)
  const hits = raycaster.intersectObjects(clickable, false)

  if (hits.length > 0) {
    const key = hits[0].object.userData.label

// 👉 si es el árbol de proyectos
if (key === 'projects') {

  // si ya existe, no la creamos otra vez
  if (!cabinProjects) {
    cabinProjects = createCabin(2, -4)
  }

  // mover cámara hacia la cabaña
  camera.position.set(2, 2, 1)
  controls.target.set(2, 1, -4)
    // 👇 ABRIR TAMBIÉN EL PANEL
  openPanel('projects')
}
else {
  openPanel(key)
}
if (key === 'contact') {

  // si ya existe, no la creamos otra vez
  if (!cabinProjects) {
    cabinProjects = createCabin(2, -4)
  }

  // mover cámara hacia la cabaña
  camera.position.set(2, 2, 1)
  controls.target.set(2, 1, -4)
    // 👇 ABRIR TAMBIÉN EL PANEL
  openPanel('contact')
}
else {
  openPanel(key)
}
// 👉 si es el árbol de contactos
if (key === 'about') {

  // si ya existe, no la creamos otra vez
  if (!cabinProjects) {
    cabinProjects = createCabin(2, -4)
  }

  // mover cámara hacia la cabaña
  camera.position.set(2, 2, 1)
  controls.target.set(2, 1, -4)
    // 👇 ABRIR TAMBIÉN EL PANEL
  openPanel('about')
}
else {
  openPanel(key)
}
// 👉 si es el árbol de contactos
if (key === 'skills') {

  // si ya existe, no la creamos otra vez
  if (!cabinProjects) {
    cabinProjects = createCabin(2, -4)
  }

  // mover cámara hacia la cabaña
  camera.position.set(2, 2, 1)
  controls.target.set(2, 1, -4)
    // 👇 ABRIR TAMBIÉN EL PANEL
  openPanel('skills')
}
else {
  openPanel(key)
}

  }
}

renderer.domElement.addEventListener('pointerdown', onPointerDown)

// ---------- Resize ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})
//----------------cabaña-----------------
function createCabin(x, z) {

  const cabin = new THREE.Group()

  // 🧱 base (paredes)
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 1.6, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f })
  )
  base.position.y = 0.8
  base.castShadow = true
  cabin.add(base)

  // 🏠 tejado
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.2, 1.4, 4),
    new THREE.MeshStandardMaterial({ color: 0x3a2415 })
  )
  roof.position.y = 2
  roof.rotation.y = Math.PI / 4
  roof.castShadow = true
  cabin.add(roof)

  // 🚪 puerta
  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 1),
    new THREE.MeshStandardMaterial({ color: 0x2a1a0f })
  )
  door.position.set(0, 0.5, 1.26)
  cabin.add(door)

  cabin.position.set(x, 0, z)

  scene.add(cabin)

  return cabin
}










// ---------- Loop ----------
const clock = new THREE.Clock()
function tick() {
  const t = clock.getElapsedTime()

  // Un pelín de vida (suave): “respira” el mundo
  // (sin marear)
  scene.fog.near = 12 + Math.sin(t * 0.3) * 0.2
  scene.fog.density = 0.06 + Math.sin(t * 0.2) * 0.003

  // Animación de luciérnagas
  fireflies.forEach((f, i) => {
    f.position.y += Math.sin(t * 2 + i) * 0.002
  })
  //animacion cielo
  stars.rotation.y += 0.0002

  //mirando a camara las letras
 if (textMesh) {
  textMesh.lookAt(camera.position)
}
//animacion planta
scene.traverse((o)=>{
  if(o.userData?.crystal){
    o.userData.crystal.rotation.y += 0.01
    o.userData.crystal.position.y = 0.9 + Math.sin(clock.elapsedTime*2)*0.05
  }
})


//lago
if (lake) {
  const pos = lake.geometry.attributes.position

  for (let i = 0; i < pos.count; i++) {
    const ix = i * 3
    const x = original[ix]
    const y = original[ix + 1]
    const z = original[ix + 2]

    pos.array[ix + 2] =
      z + Math.sin(t * 2 + x * 0.5 + y * 0.5) * 0.15
  }

  pos.needsUpdate = true
}


  controls.update()
  renderer.render(scene, camera)
  requestAnimationFrame(tick)
}
tick()


