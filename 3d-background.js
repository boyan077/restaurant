
// 3D Ember Particle System
// Uses Three.js to create a rising ember effect for the hero section

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    // SCENE SETUP
    const scene = new THREE.Scene();
    // Add some fog for depth - dark color matches the site theme
    scene.fog = new THREE.FogExp2(0x121212, 0.002);

    // CAMERA SETUP
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 1, 1000);
    camera.position.z = 20; // Move camera back
    camera.position.y = 10;
    camera.lookAt(0, 0, 0);

    // RENDERER SETUP
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // PARTICLES (EMBERS)
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 700;

    const posArray = new Float32Array(particleCount * 3); // x, y, z
    const scaleArray = new Float32Array(particleCount);   // size
    const speedArray = new Float32Array(particleCount);   // rising speed
    const offsetArray = new Float32Array(particleCount);  // horizontal movement offset

    for (let i = 0; i < particleCount; i++) {
        // Spread particles
        posArray[i * 3] = (Math.random() - 0.5) * 50;     // x
        posArray[i * 3 + 1] = (Math.random() - 0.5) * 50 - 10; // y (start lower)
        posArray[i * 3 + 2] = (Math.random() - 0.5) * 40; // z

        scaleArray[i] = Math.random();
        speedArray[i] = Math.random() * 0.05 + 0.01;
        offsetArray[i] = Math.random() * 100;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particleGeometry.setAttribute('aScale', new THREE.BufferAttribute(scaleArray, 1));

    // Custom Shader Material for Embers
    const particleMaterial = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
            time: { value: 0 },
            color: { value: new THREE.Color(0xffaa33) } // Orange/Gold
        },
        vertexShader: `
            uniform float time;
            attribute float aScale;
            varying float vAlpha;
            
            void main() {
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = (10.0 * aScale) * (30.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
                
                // Simple distance fade
                vAlpha = 1.0 - (10.0 / -mvPosition.z); 
                if (vAlpha < 0.0) vAlpha = 0.0;
            }
        `,
        fragmentShader: `
            uniform vec3 color;
            varying float vAlpha;
            
            void main() {
                // Circular particle
                float r = distance(gl_PointCoord, vec2(0.5, 0.5));
                if (r > 0.5) discard;
                
                // Glow effect in center
                float glow = 1.0 - (r * 2.0);
                glow = pow(glow, 1.5); 
                
                gl_FragColor = vec4(color, vAlpha * glow);
            }
        `,
        blending: THREE.AdditiveBlending,
        depthTest: false
    });

    // Create Point Cloud
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // ANIMATION LOOP
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const time = clock.getElapsedTime();
        particleMaterial.uniforms.time.value = time;

        // Animate positions directly for performance
        const positions = particleGeometry.attributes.position.array;

        for (let i = 0; i < particleCount; i++) {
            // Rise up (Y axis)
            positions[i * 3 + 1] += speedArray[i];

            // Meander horizontally
            positions[i * 3] += Math.sin(time * 0.5 + offsetArray[i]) * 0.02;

            // Reset if too high
            if (positions[i * 3 + 1] > 20) {
                positions[i * 3 + 1] = -20;
                positions[i * 3] = (Math.random() - 0.5) * 50;
            }
        }

        particleGeometry.attributes.position.needsUpdate = true;

        // Gentle rotation of the whole system
        particles.rotation.y = time * 0.05;

        renderer.render(scene, camera);
    }

    animate();

    // HANDLE RESIZE
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });

    // MOUSE INTERACTION (Parallax)
    let mouseX = 0;
    let mouseY = 0;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth) - 0.5;
        mouseY = (event.clientY / window.innerHeight) - 0.5;

        // Tween camera position slightly
        camera.position.x += (mouseX * 5 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 5 + 10 - camera.position.y) * 0.05;
        camera.lookAt(0, 0, 0);
    });
});
