// static/js/game.js

// --- SCENE SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('3d-container').appendChild(renderer.domElement);

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 10, 7.5);
scene.add(directionalLight);

// --- ROCKET MODEL (using basic shapes) ---
const rocketGroup = new THREE.Group();

// Body
const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 4, 32);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
const rocketBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
rocketGroup.add(rocketBody);

// Nose Cone
const coneGeometry = new THREE.ConeGeometry(0.5, 1, 32);
const coneMaterial = new THREE.MeshStandardMaterial({ color: 0xff4500 });
const noseCone = new THREE.Mesh(coneGeometry, coneMaterial);
noseCone.position.y = 2.5; // Position on top of the body
rocketGroup.add(noseCone);

// Fin 1
const finGeometry = new THREE.BoxGeometry(0.1, 1, 1.5);
const finMaterial = new THREE.MeshStandardMaterial({ color: 0xff4500 });
const fin1 = new THREE.Mesh(finGeometry, finMaterial);
fin1.position.set(0.6, -1.5, 0);
rocketGroup.add(fin1);

// Fin 2
const fin2 = fin1.clone();
fin2.rotation.y = Math.PI / 2;
rocketGroup.add(fin2);

// Fin 3 & 4
const fin3 = fin1.clone();
fin3.rotation.y = Math.PI;
rocketGroup.add(fin3);
const fin4 = fin1.clone();
fin4.rotation.y = -Math.PI / 2;
rocketGroup.add(fin4);

scene.add(rocketGroup);
rocketGroup.rotation.z = -Math.PI / 16; // Tilt it slightly
rocketGroup.rotation.y = Math.PI / 4;

camera.position.z = 8;
camera.position.y = 2;
camera.lookAt(rocketGroup.position);

// --- GAME LOGIC ---
let solarCharge = 0;
let fuelPressure = 0;
let safetyChecks = 0;
let gameActive = true;

// Get references to HTML elements
const solarBar = document.getElementById('solar-bar');
const solarValue = document.getElementById('solar-value');
const pressureBar = document.getElementById('pressure-bar');
const pressureValue = document.getElementById('pressure-value');
const safetyBar = document.getElementById('safety-bar');
const safetyValue = document.getElementById('safety-value');
const instructions = document.getElementById('instructions');
const launchStatus = document.getElementById('launch-status');

function updateGauges() {
    if (!gameActive) return;

    // Make the values fluctuate randomly for a challenge
    solarCharge += (Math.random() - 0.45) * 5;
    fuelPressure += (Math.random() - 0.45) * 5;
    safetyChecks += (Math.random() - 0.45) * 5;

    // Clamp values between 0 and 100
    solarCharge = Math.max(0, Math.min(100, solarCharge));
    fuelPressure = Math.max(0, Math.min(100, fuelPressure));
    safetyChecks = Math.max(0, Math.min(100, safetyChecks));

    // Update the UI
    solarBar.style.width = solarCharge + '%';
    solarValue.innerText = Math.round(solarCharge) + '%';
    pressureBar.style.width = fuelPressure + '%';
    pressureValue.innerText = Math.round(fuelPressure) + '%';
    safetyBar.style.width = safetyChecks + '%';
    safetyValue.innerText = Math.round(safetyChecks) + '%';
}

// --- MAIN ANIMATION LOOP ---
function animate() {
    requestAnimationFrame(animate);

    // Slowly rotate the rocket for a dynamic view
    if (gameActive) {
        rocketGroup.rotation.x += 0.001;
        rocketGroup.rotation.y += 0.002;
    }
    
    updateGauges();
    renderer.render(scene, camera);
}

// --- USER INPUT ---
window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' && gameActive) {
        event.preventDefault();
        gameActive = false; // Stop the game on first press
        
        // Check if all systems are at 100%
        const success = Math.round(solarCharge) === 100 && 
                        Math.round(fuelPressure) === 100 && 
                        Math.round(safetyChecks) === 100;

        instructions.classList.add('hidden');
        launchStatus.classList.remove('hidden');

        if (success) {
            console.log("LAUNCH SUCCESSFUL!");
            launchStatus.innerText = "LAUNCH SUCCESSFUL! TARGET: MOON";
            launchStatus.className = 'success';
            // Simple launch animation
            let launchInterval = setInterval(() => {
                rocketGroup.position.y += 0.1;
                rocketGroup.position.x -= 0.01;
                if(rocketGroup.position.y > 20) clearInterval(launchInterval);
            }, 16);
        } else {
            console.log("LAUNCH FAILED!");
            launchStatus.innerText = "LAUNCH FAILED! ROCKET EXPLODED!";
            launchStatus.className = 'failure';
            // Simple explosion effect
            rocketGroup.traverse((child) => {
                if (child.isMesh) {
                    child.material.color.set(0xff0000); // Turn red
                    child.material.emissive.set(0xff0000); // Make it glow red
                }
            });
        }
    }
});

// Start the animation loop
animate();

// Handle window resizing
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});