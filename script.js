
/* =================================
   1. PAGE LOADER
================================= */

const loader = document.getElementById("loader");

function hideLoader() {
    if (!loader || loader.dataset.hidden === "true") return;

    loader.dataset.hidden = "true";
    loader.style.opacity = "0";
    loader.style.transition = "opacity 0.5s ease";

    setTimeout(() => {
        loader.style.display = "none";
    }, 500);
}

if (document.readyState === "complete") {
    hideLoader();
} else {
    window.addEventListener("load", hideLoader);
}

// Safety fallback: loader should never stay forever.
setTimeout(hideLoader, 4000);


/* =================================
   2. THREE.JS SETUP
================================= */

const sceneContainer = document.querySelector("#scene");

if (sceneContainer && typeof THREE !== "undefined") {

    try {

        const scene = new THREE.Scene();

        const width = sceneContainer.clientWidth || 500;
        const height = sceneContainer.clientHeight || 500;

        const camera = new THREE.PerspectiveCamera(
            45,
            width / height,
            0.1,
            100
        );

        camera.position.z = 6;


        /* RENDERER */

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );

        renderer.setSize(width, height);

        renderer.outputEncoding = THREE.sRGBEncoding;

        sceneContainer.appendChild(renderer.domElement);


        /* =================================
           3. MAIN 3D OBJECT
        ================================= */

      const geometry = new THREE.SphereGeometry(1.45, 96, 96);

const material = new THREE.ShaderMaterial({
    uniforms: {
        uTime: { value: 0 }
    },

    vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;

        void main() {
            vUv = uv;
            vNormal = normalize(normalMatrix * normal);

            gl_Position = projectionMatrix *
                modelViewMatrix * vec4(position, 1.0);
        }
    `,

    fragmentShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vNormal;

void main(){
            vec2 uv = vUv;

            float wave = sin(
                uv.x * 15.0 + uv.y * 12.0 +
                sin(uv.y * 10.0) * 2.0
            );

            float wave2 = sin(
                uv.y * 22.0 - uv.x * 9.0 + wave
            );

            vec3 color = vec3(0.96, 0.96, 1.0);

            color = mix(color, vec3(0.25, 0.95, 0.88),
                smoothstep(-0.2, 0.8, wave) * 0.65);

            color = mix(color, vec3(1.0, 0.35, 0.85),
                smoothstep(0.2, 0.9, wave2) * 0.65);

            color = mix(color, vec3(0.65, 0.35, 0.95),
                smoothstep(0.5, 1.0, wave) * 0.4);

            float fresnel = pow(
                1.0 - abs(normalize(vNormal).z), 2.0
            );

            color = mix(color, vec3(1.0), fresnel * 0.65);

            gl_FragColor = vec4(color, 1.0);
        }
    `
});

const sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);
       /* =================================
   4. 3D RINGS
================================= */

// MAIN ORBITAL RING
const ringGeometry = new THREE.TorusGeometry(
    2,
    0.012,
    24,
    200
);

const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xc5d8ff,
    metalness: 0.95,
    roughness: 0.18,
    emissive: 0x263b70,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.9
});

const ring = new THREE.Mesh(
    ringGeometry,
    ringMaterial
);

ring.rotation.x = 1.1;
ring.rotation.y = 0.3;

scene.add(ring);


// SECOND ORBITAL RING
const secondRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.007, 20, 200),

    new THREE.MeshStandardMaterial({
        color: 0x9ebcff,
        metalness: 0.9,
        roughness: 0.22,
        emissive: 0x172b60,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.55
    })
);

secondRing.rotation.x = 1.5;
secondRing.rotation.y = 0.7;

scene.add(secondRing);

        /* =================================
           5. LIGHTING
        ================================= */

        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            1.1
        );

        scene.add(ambientLight);


        const mainLight = new THREE.DirectionalLight(
            0xffffff,
            3
        );

        mainLight.position.set(3, 4, 5);

        scene.add(mainLight);


        const blueLight = new THREE.PointLight(
            0x809aff,
            35,
            15
        );

        blueLight.position.set(-4, -2, 3);

        scene.add(blueLight);


        const whiteLight = new THREE.PointLight(
            0xffffff,
            25,
            15
        );

        whiteLight.position.set(2, -3, 4);

        scene.add(whiteLight);


        /* =================================
           6. MOUSE INTERACTION
        ================================= */

        let targetRotationX = 0;
        let targetRotationY = 0;

        sceneContainer.addEventListener("pointermove", (event) => {

            const rect = sceneContainer.getBoundingClientRect();

            const mouseX =
                (event.clientX - rect.left) / rect.width - 0.5;

            const mouseY =
                (event.clientY - rect.top) / rect.height - 0.5;

            targetRotationY = mouseX * 0.7;
            targetRotationX = mouseY * 0.4;

        });

        sceneContainer.addEventListener("pointerleave", () => {
            targetRotationX = 0;
            targetRotationY = 0;
        });

/* =================================
   7. ANIMATION
================================= */

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Smooth sphere rotation
    const baseRotationY = elapsed * 0.22;
    const baseRotationX = Math.sin(elapsed * 0.5) * 0.06;

    sphere.rotation.y +=
        (baseRotationY + targetRotationY - sphere.rotation.y) * 0.025;

    sphere.rotation.x +=
        (baseRotationX + targetRotationX - sphere.rotation.x) * 0.025;

    // Smooth orbital movement
    ring.rotation.z = elapsed * 0.20;
    secondRing.rotation.z = -elapsed * 0.14;

    // Natural floating
    sphere.position.y = Math.sin(elapsed * 1.1) * 0.07;

    // Render
    renderer.render(scene, camera);
}

animate();


        /* =================================
           8. RESPONSIVE RESIZE
        ================================= */

        function resizeScene() {

            const newWidth = sceneContainer.clientWidth;
            const newHeight = sceneContainer.clientHeight;

            if (!newWidth || !newHeight) return;

            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();

            renderer.setSize(newWidth, newHeight);

            renderer.setPixelRatio(
                Math.min(window.devicePixelRatio, 2)
            );
        }

        window.addEventListener("resize", resizeScene);

    } catch (error) {
        console.error("Three.js could not initialize:", error);
    }

}


/* =================================
   9. SCROLL REVEAL ANIMATION
================================= */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(

        (entries, observer) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("active");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.08,
            rootMargin: "0px 0px -30px 0px"
        }

    );

    revealElements.forEach((element) => {
        revealObserver.observe(element);
    });

} else {

    revealElements.forEach((element) => {
        element.classList.add("active");
    });

}


/* =================================
   10. SMOOTH NAVIGATION
================================= */

document.querySelectorAll('a[href^="#"]').forEach((link) => {

    link.addEventListener("click", (event) => {

        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (target) {

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }

    });

});
// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");
            menuToggle.textContent = "☰";
        });
    });
}
