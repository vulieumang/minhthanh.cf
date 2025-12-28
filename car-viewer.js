/**
 * 3D Model Car Viewer
 * Interactive 3D car model viewer with rotation controls
 */

class CarViewer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.car = null;
        this.isRotating = true;

        this.init();
    }

    init() {
        // Setup renderer
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setClearColor(0xfff5f8, 1);
        this.container.appendChild(this.renderer.domElement);

        // Setup camera
        this.camera.position.set(5, 3, 5);
        this.camera.lookAt(0, 0, 0);

        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 5);
        this.scene.add(directionalLight);

        const pinkLight = new THREE.PointLight(0xff69b4, 0.5, 100);
        pinkLight.position.set(-5, 5, -5);
        this.scene.add(pinkLight);

        // Create a simple car model
        this.createCar();

        // Add platform
        const platformGeometry = new THREE.CylinderGeometry(3, 3, 0.2, 32);
        const platformMaterial = new THREE.MeshStandardMaterial({
            color: 0xff69b4,
            metalness: 0.5,
            roughness: 0.5
        });
        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.position.y = -1;
        this.scene.add(platform);

        // Mouse controls
        this.setupControls();

        // Start animation
        this.animate();
    }

    createCar() {
        const carGroup = new THREE.Group();

        // Car body
        const bodyGeometry = new THREE.BoxGeometry(2, 0.8, 1);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0xff1493,
            metalness: 0.8,
            roughness: 0.2
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.4;
        carGroup.add(body);

        // Car cabin
        const cabinGeometry = new THREE.BoxGeometry(1.2, 0.6, 0.9);
        const cabin = new THREE.Mesh(cabinGeometry, bodyMaterial);
        cabin.position.set(-0.2, 0.9, 0);
        carGroup.add(cabin);

        // Wheels
        const wheelGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
        const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });

        const wheelPositions = [
            [0.7, 0, 0.6],
            [0.7, 0, -0.6],
            [-0.7, 0, 0.6],
            [-0.7, 0, -0.6]
        ];

        wheelPositions.forEach(pos => {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(...pos);
            carGroup.add(wheel);
        });

        // Spoiler
        const spoilerGeometry = new THREE.BoxGeometry(0.1, 0.4, 1);
        const spoiler = new THREE.Mesh(spoilerGeometry, bodyMaterial);
        spoiler.position.set(-1.1, 0.8, 0);
        carGroup.add(spoiler);

        this.car = carGroup;
        this.scene.add(carGroup);
    }

    setupControls() {
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };

        this.renderer.domElement.addEventListener('mousedown', (e) => {
            isDragging = true;
            this.isRotating = false;
        });

        this.renderer.domElement.addEventListener('mousemove', (e) => {
            if (isDragging && this.car) {
                const deltaMove = {
                    x: e.offsetX - previousMousePosition.x,
                    y: e.offsetY - previousMousePosition.y
                };

                this.car.rotation.y += deltaMove.x * 0.01;
                this.car.rotation.x += deltaMove.y * 0.01;
            }

            previousMousePosition = {
                x: e.offsetX,
                y: e.offsetY
            };
        });

        this.renderer.domElement.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Touch controls for mobile
        this.renderer.domElement.addEventListener('touchstart', () => {
            this.isRotating = false;
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.car && this.isRotating) {
            this.car.rotation.y += 0.01;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('car-viewer-container')) {
        new CarViewer('car-viewer-container');
    }
});
