import * as THREE from 'three';
import { OrbitControls } from 'OrbitControls';
import { GLTFLoader } from 'gltf';

// Créer une scène, une caméra et un renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.2, 1000);
camera.position.set(6, 1.8, 8);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x87CEEB); // Fond bleu clair
document.body.appendChild(renderer.domElement);

// Lumière ambiante
const ambientLight = new THREE.AmbientLight(0xffffff, 0.3); 
scene.add(ambientLight);
// Lumière directionnelle
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5); 
directionalLight.position.set(0, 5, 5);
scene.add(directionalLight);

// Contrôle par la souris
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false;
controls.maxPolarAngle = Math.PI / 2;

// Ajouter un panneau de basket
const boardGeometry = new THREE.PlaneGeometry(2, 1.25);
const boardMaterial = new THREE.MeshBasicMaterial({ color: 0xFF99CC });
const board = new THREE.Mesh(boardGeometry, boardMaterial);
board.position.set(0, 2.5, -1);
scene.add(board);

// Ajouter un cerceau
const rimGeometry = new THREE.TorusGeometry(0.45, 0.02, 16, 100);
const rimMaterial = new THREE.MeshBasicMaterial({ color: 0xff4500 });
const rim = new THREE.Mesh(rimGeometry, rimMaterial);
rim.position.set(0, 2.45, -0.45);
rim.rotation.x = Math.PI / 2;
scene.add(rim);

// Ajouter un filet au cerceau
const netGeometry = new THREE.CylinderGeometry(0.45, 0.30, 0.8, 30, 15, true);
const netMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true });
const net = new THREE.Mesh(netGeometry, netMaterial);
net.position.set(0, 2.05, -0.45);
scene.add(net);

// Charger et ajouter le ballon de basket
const loader = new GLTFLoader();
let ball; // Pour garder le ballon
let ballVelocity = new THREE.Vector3(0, 0, 0);
let mixer; 
const gravity = -0.005; 
const bounceFactor = 0.7; 
const floorY = -1.5; 

loader.load('./models/basketball.glb', (gltf) => {
    ball = gltf.scene;

    // Utiliser MeshStandardMaterial pour le ballon
    ball.traverse((child) => {
        if (child.isMesh) {
            child.material = new THREE.MeshStandardMaterial({
                color: 0xFF9900,
                roughness: 0.5,
            });
        }
    });

    ball.scale.set(0.4, 0.4, 0.4);
    ball.position.set(0, 2.5, -0.55);
    scene.add(ball);
    mixer = new THREE.AnimationMixer(ball);
    gltf.animations.forEach((clip) => {
        mixer.clipAction(clip).play(); // Jouer les animations
    });
}, undefined, (error) => {
    console.error('Erreur de chargement du ballon de basket :', error);
});

// Charger et ajouter le sol du terrain de basket
loader.load('./models/basketball_stadium.glb', (gltf) => {
    const stadium = gltf.scene;

    stadium.scale.set(1, 1, 1);
    stadium.position.set(0, floorY, 4.5);
    stadium.rotation.y = Math.PI / 2;

    scene.add(stadium);
}, undefined, (error) => {
    console.error('Erreur de chargement du stade :', error);
});

function animate() {
    requestAnimationFrame(animate);

    // Mettre à jour la position du ballon
    if (ball) {
        ballVelocity.y += gravity; 
        ball.position.add(ballVelocity); 

        // Vérifier la collision avec le sol
        if (ball.position.y <= floorY - 0.65) { 
            ball.position.y = floorY - 0.65; 
            ballVelocity.y *= -bounceFactor; // Inverser la vitesse pour simuler le rebond
            ballVelocity.y = Math.max(ballVelocity.y, 0); // Empêcher le ballon de rebondir s'il s'est arrêté
        }

        // Ajouter une animation de mouvement au ballon
        if (ball.position.z > -1) {
            ball.position.z += 0.01; 
        }
    }
    if (mixer) {
        mixer.update(0.01); // Mettre à jour l'animation du mixer
    }
    controls.update();
    renderer.render(scene, camera);
}

// Gérer le redimensionnement de la fenêtre
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
