import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

// ─── Setup ──────────────────────────────────────────────────────────
const canvas = document.getElementById('headset-3d-canvas');
if (canvas) {
    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0.1, 2.8);
    camera.lookAt(0, 0, 0);

    // ─── Lighting (premium studio setup) ───────────────────────────
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Key light — warm, from upper-right
    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.6);
    keyLight.position.set(3, 4, 2);
    scene.add(keyLight);

    // Fill light — cool, from left
    const fillLight = new THREE.DirectionalLight(0xc8d8ff, 0.8);
    fillLight.position.set(-3, 1, 2);
    scene.add(fillLight);

    // Rim light — from behind
    const rimLight = new THREE.DirectionalLight(0xffffff, 1.2);
    rimLight.position.set(0, 2, -3);
    scene.add(rimLight);

    // Bottom fill
    const bottomLight = new THREE.DirectionalLight(0x8899cc, 0.3);
    bottomLight.position.set(0, -3, 1);
    scene.add(bottomLight);

    // ─── Load Textures ─────────────────────────────────────────────
    const textureLoader = new THREE.TextureLoader();
    const basePath = '3D headset assets/';

    const diffuseMap = textureLoader.load(basePath + 'texture_diffuse.png');
    const normalMap = textureLoader.load(basePath + 'texture_normal.png');
    const roughnessMap = textureLoader.load(basePath + 'texture_roughness.png');
    const metallicMap = textureLoader.load(basePath + 'texture_metallic.png');

    // Ensure correct color space
    diffuseMap.colorSpace = THREE.SRGBColorSpace;

    // ─── Load OBJ ──────────────────────────────────────────────────
    const objLoader = new OBJLoader();
    let headset = null;

    objLoader.load(
        basePath + 'base.obj',
        (object) => {
            // Apply PBR material to all meshes
            const material = new THREE.MeshStandardMaterial({
                map: diffuseMap,
                normalMap: normalMap,
                normalScale: new THREE.Vector2(1.0, 1.0),
                roughnessMap: roughnessMap,
                roughness: 0.6,
                metalnessMap: metallicMap,
                metalness: 0.4,
                envMapIntensity: 0.8,
            });

            object.traverse((child) => {
                if (child.isMesh) {
                    child.material = material;
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            // Center and scale the model
            const box = new THREE.Box3().setFromObject(object);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 1.6 / maxDim;

            object.scale.setScalar(scale);
            object.position.sub(center.multiplyScalar(scale));

            headset = object;
            scene.add(headset);
        },
        (xhr) => {
            // Loading progress — could add a loader UI here
        },
        (error) => {
            console.error('Error loading 3D model:', error);
        }
    );

    // ─── Environment Map (simple gradient for reflections) ─────────
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    
    // Create a subtle dark gradient environment
    const envGeo = new THREE.SphereGeometry(5, 32, 32);
    const envMat = new THREE.MeshBasicMaterial({
        color: 0x111122,
        side: THREE.BackSide
    });
    envScene.add(new THREE.Mesh(envGeo, envMat));
    
    // Add some colored points for subtle reflections
    const pointGeo = new THREE.SphereGeometry(0.3, 8, 8);
    const bluePoint = new THREE.Mesh(
        pointGeo,
        new THREE.MeshBasicMaterial({ color: 0x2997FF })
    );
    bluePoint.position.set(2, 1, -3);
    envScene.add(bluePoint);
    
    const whitePoint = new THREE.Mesh(
        pointGeo,
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    whitePoint.position.set(-2, 2, -2);
    envScene.add(whitePoint);
    
    const envMap = pmremGenerator.fromScene(envScene).texture;
    scene.environment = envMap;
    pmremGenerator.dispose();

    // ─── Scroll-Driven Rotation ────────────────────────────────────
    const section = document.getElementById('technology');
    let currentRotationX = 0;
    let targetRotationX = 0;
    let currentRotationY = 0;
    let targetRotationY = 0;

    function updateScrollRotation() {
        if (!section || !headset) return;

        const rect = section.getBoundingClientRect();
        const sectionHeight = rect.height - window.innerHeight;
        const scrolled = -rect.top;
        const progress = Math.max(0, Math.min(1, scrolled / sectionHeight));

        // Smooth X rotation (tilt forward/back) — full range
        targetRotationX = progress * Math.PI * 0.6 - Math.PI * 0.15;
        
        // Gentle Y rotation (slow spin) for added depth
        targetRotationY = progress * Math.PI * 0.4 - Math.PI * 0.2;
    }

    // ─── Resize Handler ────────────────────────────────────────────
    function onResize() {
        const wrapper = canvas.parentElement;
        const width = wrapper.clientWidth;
        const height = wrapper.clientHeight;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }

    window.addEventListener('resize', onResize);
    onResize();

    // ─── Animation Loop ────────────────────────────────────────────
    function animate() {
        requestAnimationFrame(animate);

        updateScrollRotation();

        // Smooth interpolation (lerp) for buttery motion
        const lerpFactor = 0.06;
        currentRotationX += (targetRotationX - currentRotationX) * lerpFactor;
        currentRotationY += (targetRotationY - currentRotationY) * lerpFactor;

        if (headset) {
            headset.rotation.x = currentRotationX;
            headset.rotation.y = currentRotationY;
        }

        renderer.render(scene, camera);
    }

    animate();
}
