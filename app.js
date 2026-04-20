gsap.registerPlugin(ScrollTrigger);

// --- Lenis Premium Smooth Scroll ---
// On mobile, native smooth scrolling is generally better, but lenis handles touch well.
const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
    smoothWheel: true,
    smoothTouch: false, // leave native touch on mobile 
    wheelMultiplier: 0.8
});
function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// --- Mouse Effects ONLY for Desktop ---
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');
let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2, followerX = mouseX, followerY = mouseY;

// Detect coarse pointers so we don't calculate mouse effects on mobile
const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (navigator.msMaxTouchPoints > 0);

if (!isTouchDevice) {
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX; mouseY = e.clientY;
        gsap.to(cursor, { x: mouseX - 3, y: mouseY - 3, duration: 0.15, ease: "power2.out" });
    });

    gsap.ticker.add(() => {
        followerX += (mouseX - followerX) * 0.12; 
        followerY += (mouseY - followerY) * 0.12;
        gsap.set(follower, { x: followerX - 22, y: followerY - 22 });
    });

    const magnetics = document.querySelectorAll('.magnetic');
    magnetics.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            follower.classList.add('cursor-hover');
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            gsap.to(btn, { x: x * 0.35, y: y * 0.35, duration: 0.8, ease: "power3.out" });
        });
        btn.addEventListener('mouseleave', () => {
            follower.classList.remove('cursor-hover');
            gsap.to(btn, { x: 0, y: 0, duration: 1, ease: "power3.out" });
        });
    });

    const cardsHover = document.querySelectorAll('.magnetic-card, .portfolio-image-wrapper');
    cardsHover.forEach(card => {
        card.addEventListener('mouseenter', () => follower.classList.add('cursor-hover'));
        card.addEventListener('mouseleave', () => follower.classList.remove('cursor-hover'));
    });
}

// --- Text Splitting ---
function setupSplits() {
    const splitTexts = document.querySelectorAll('.split-text, .split-text-scroll');
    splitTexts.forEach(textEl => {
        const text = textEl.innerText;
        textEl.innerHTML = ''; 
        const words = text.split(' ');
        words.forEach((word, index) => {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'word';
            const wordInner = document.createElement('span');
            wordInner.className = 'word-inner';
            for(let i=0; i<word.length; i++) {
                const charSpan = document.createElement('span');
                charSpan.className = 'char';
                const charInner = document.createElement('span');
                charInner.className = 'char-inner';
                charInner.innerText = word[i];
                charSpan.appendChild(charInner);
                wordInner.appendChild(charSpan);
            }
            wordSpan.appendChild(wordInner);
            textEl.appendChild(wordSpan);
            if(index < words.length - 1) textEl.appendChild(document.createTextNode(' '));
        });
    });
}
setupSplits();

// --- PRELOADER ---
const tlLoad = gsap.timeline();
tlLoad.to('.svg-path', { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" })
.to('.loader-text', { opacity: 1, duration: 0.8, ease: "power2.out" }, "-=0.8")
.to('.preloader', { yPercent: -100, duration: 1.4, ease: "expo.inOut" }, "+=0.3")
.from('.hero .char-inner', { yPercent: 120, stagger: 0.015, duration: 1.6, ease: "power4.out" }, "-=0.8")
.from('.animate-start', { y: 30, opacity: 0, stagger: 0.15, duration: 1.4, ease: "power3.out" }, "-=1.2");

// Global standard scroll triggers
const scrollTitles = document.querySelectorAll('.split-text-scroll');
scrollTitles.forEach(title => {
    gsap.from(title.querySelectorAll('.char-inner'), {
        scrollTrigger: { trigger: title, start: "top 95%", toggleActions: "play none none reverse" },
        yPercent: 120, stagger: 0.012, duration: 1.6, ease: "power4.out", rotationZ: 5, transformOrigin: "0% 50%" 
    });
});

gsap.utils.toArray('.para-anim').forEach(el => {
    gsap.from(el, { scrollTrigger: { trigger: el, start: "top 95%" }, y: 30, opacity: 0, duration: 1.4, ease: "power3.out" });
});

const serviceCards = document.querySelectorAll('.magnetic-card');
serviceCards.forEach((card, index) => {
    gsap.fromTo(card, { y: 60, opacity: 0 }, {
        scrollTrigger: { trigger: ".services-grid", start: "top 90%" },
        y: 0, opacity: 1, duration: 1.4, delay: isTouchDevice ? 0 : (index % 3) * 0.1, ease: "power3.out"
    });
    
    if(!isTouchDevice) {
        card.addEventListener('mouseenter', () => gsap.to(card.querySelector('.draw-icon'), { strokeDashoffset: 0, duration: 1.2, ease: "power2.out" }));
        card.addEventListener('mouseleave', () => gsap.to(card.querySelector('.draw-icon'), { strokeDashoffset: 100, duration: 0.8, ease: "power2.inOut" }));
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const tiltX = (e.clientY - rect.top - rect.height/2) / 30; 
            const tiltY = (rect.width/2 - (e.clientX - rect.left)) / 30;
            card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        card.addEventListener('mouseleave', () => card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`);
    } else {
        // Just trigger SVG draw on scroll for mobile
        gsap.to(card.querySelector('.draw-icon'), {
            scrollTrigger: { trigger: card, start: "top 70%" },
            strokeDashoffset: 0, duration: 1.5, ease: "power2.out"
        });
    }
});


// --- MATCH MEDIA FOR COMPLEX PINNING ---
let mm = gsap.matchMedia();

mm.add("(min-width: 901px)", () => {
    // DESKTOP: Complex Horizontal Pinning & Skews
    let proxy = { skew: 0 },
    skewSetter = gsap.quickSetter(".item-skew", "skewX", "deg"), 
    clamp = gsap.utils.clamp(-12, 12); 

    ScrollTrigger.create({
        onUpdate: (self) => {
            let skew = clamp(self.getVelocity() / -150);
            if (Math.abs(skew) > Math.abs(proxy.skew)) {
                proxy.skew = skew;
                gsap.to(proxy, {skew: 0, duration: 1.2, ease: "power3", overwrite: true, onUpdate: () => skewSetter(proxy.skew)});
            }
        }
    });

    const horizontalSection = document.querySelector('.horizontal-container');
    if(horizontalSection) {
        let scrollTween = gsap.to(horizontalSection, {
            xPercent: -66.666, ease: "none",
            scrollTrigger: { trigger: ".horizontal-pin-section", pin: true, scrub: 1.2, end: "+=4000" }
        });
        
        document.querySelectorAll('.reveal-mask').forEach(mask => {
            gsap.to(mask, {
                scaleX: 0, ease: "expo.out",
                scrollTrigger: { trigger: mask.parentNode.parentNode, containerAnimation: scrollTween, start: "left center", duration: 2.5 }
            });
        });

        document.querySelectorAll('.parallax-img').forEach(img => {
            gsap.to(img, {
                xPercent: 15, ease: "none",
                scrollTrigger: { trigger: img.parentNode.parentNode, containerAnimation: scrollTween, start: "left right", end: "right left", scrub: true }
            });
        });
    }

    // DESKTOP: Vertical Pinned Process
    const processLeft = document.querySelector('.process-left');
    if(processLeft) {
        ScrollTrigger.create({ trigger: ".pinned-process", start: "top 15%", end: "bottom 85%", pin: ".process-left", pinSpacing: false });
        gsap.utils.toArray('.pin-card').forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: { trigger: card, start: "top 75%", end: "top 35%", scrub: 1.5 },
                opacity: 0, y: 150, scale: 0.9, rotationX: 10, ease: "power2.out"
            });
        });
    }
});

mm.add("(max-width: 900px)", () => {
    // MOBILE: Vertical Stacking Transforms
    
    // Mask reveal for mobile (standard vertical trigger)
    document.querySelectorAll('.reveal-mask').forEach(mask => {
        gsap.to(mask, {
            scaleX: 0, ease: "expo.out", duration: 1.5,
            scrollTrigger: { trigger: mask.parentNode, start: "top 80%" }
        });
    });

    // Simple Parallax for Mobile
    document.querySelectorAll('.parallax-img').forEach(img => {
        gsap.to(img, {
            yPercent: 10, ease: "none",
            scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true }
        });
    });

    // Fade up process cards
    gsap.utils.toArray('.pin-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: { trigger: card, start: "top 85%" },
            opacity: 0, y: 60, duration: 1.2, ease: "power3.out"
        });
    });
});


// --- Dynamic Nav ---
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
});

// --- Three.js Soft Cinematic Orbs ---
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const ambientLight = new THREE.AmbientLight(0xffffff, 2.5); scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.2); dirLight.position.set(5, 5, 5); scene.add(dirLight);

const geometry = new THREE.SphereGeometry(1, 48, 48); // Optimized for mobile performance
const pastelColors = [0xFFD1DC, 0xC1E1DC, 0xE2D4F0];
const spheres = [];

// Less spheres on mobile
const sphereCount = isTouchDevice ? 4 : 8;

for(let i=0; i<sphereCount; i++) {
    const material = new THREE.MeshPhysicalMaterial({
        color: pastelColors[Math.floor(Math.random() * pastelColors.length)],
        roughness: 0.1, transmission: 0.6, thickness: 1.5, opacity: 0.5, transparent: true
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 6 - 5);
    sphere.scale.setScalar(Math.random() * 3 + 2); 
    scene.add(sphere);
    spheres.push({
        mesh: sphere,
        speedX: (Math.random() - 0.5) * 0.002, speedY: (Math.random() - 0.5) * 0.002, originY: sphere.position.y
    });
}
camera.position.z = 5;

let targetX = 0, targetY = 0, smoothTargetX = 0, smoothTargetY = 0; 
if(!isTouchDevice) {
    document.addEventListener('mousemove', (e) => { targetX = (e.clientX / window.innerWidth) - 0.5; targetY = (e.clientY / window.innerHeight) - 0.5; });
}
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); });

function tick() {
    spheres.forEach(s => {
        s.mesh.position.x += s.speedX; s.mesh.position.y += s.speedY;
        s.mesh.rotation.y += 0.005; s.mesh.rotation.x += 0.002;
        if(s.mesh.position.x > 12 || s.mesh.position.x < -12) s.speedX *= -1;
        if(s.mesh.position.y > s.originY + 4 || s.mesh.position.y < s.originY - 4) s.speedY *= -1;
    });
    
    if(!isTouchDevice) {
        smoothTargetX += (targetX - smoothTargetX) * 0.03; smoothTargetY += (targetY - smoothTargetY) * 0.03;
        camera.position.x += (smoothTargetX * 2 - camera.position.x) * 0.05;
        camera.position.y += (-smoothTargetY * 2 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
}
tick();
