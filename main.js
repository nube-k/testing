// ======================
// Main JavaScript
// ======================

// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  
  hamburger.addEventListener('click', function() {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
  });
  
  // Close mobile menu when clicking on a link
  const mobileLinks = document.querySelectorAll('.mobile-menu a');
  mobileLinks.forEach(link => {
    link.addEventListener('click', function() {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
    });
  });
});

// ======================
// 3D Viewer Script
// ======================

// Scene setup
const scene = new THREE.Scene();
// Background is handled by CSS

// Camera
const container = document.getElementById("viewer-container");
const camera = new THREE.PerspectiveCamera(
    75,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);
camera.position.set(0, 1, 3);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// ===== Grid & Axis Helpers =====
const gridHelper = new THREE.GridHelper(10, 10);
scene.add(gridHelper);

const axesHelper = new THREE.AxesHelper(5);
scene.add(axesHelper);
document.getElementById('toggleGrid').addEventListener('click', () => {
  gridHelper.visible = !gridHelper.visible;
});

document.getElementById('toggleAxis').addEventListener('click', () => {
  axesHelper.visible = !axesHelper.visible;
});


// Orbit Controls
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.5;

// Zoom area restriction
const zoomAreaWidth = window.innerWidth * 0.5;
const zoomAreaHeight = window.innerHeight * 0.5;
const zoomAreaX = (window.innerWidth - zoomAreaWidth) / 2;
const zoomAreaY = (window.innerHeight - zoomAreaHeight) / 2;

renderer.domElement.addEventListener("wheel", (event) => {
    const mouseX = event.clientX;
    const mouseY = event.clientY;

    if (
        mouseX > zoomAreaX &&
        mouseX < zoomAreaX + zoomAreaWidth &&
        mouseY > zoomAreaY &&
        mouseY < zoomAreaY + zoomAreaHeight
    ) {
        controls.enableZoom = true;
    } else {
        controls.enableZoom = false;
    }
});

// GLTF Loader
const loader = new THREE.GLTFLoader();
const loadingText = document.createElement("div");
loadingText.innerText = "Loading 3D Model...";
loadingText.style.position = "absolute";
loadingText.style.color = "#fff";
loadingText.style.top = "10px";
loadingText.style.left = "10px";
loadingText.style.fontFamily = "Inter, sans-serif";
container.appendChild(loadingText);

// ===== DEBUG CODE - ADD THIS RIGHT BEFORE YOUR LOADER =====
console.log("🔍 Debugging model URL...");
fetch("https://cdn.jsdelivr.net/gh/Vishal2584-hue/portfolio-assets@main/model.glb?raw=true")
  .then(response => {
    console.log("Response status:", response.status);
    return response.text();
  })
  .then(text => {
    console.log("First 500 characters received:", text.substring(0, 500));
    
    // Check if it's HTML (404 page)
    if (text.includes('<!DOCTYPE') || text.includes('<html') || text.includes('<!doctype')) {
      console.error("⚠️ Getting HTML 404 page instead of model file!");
    }
    // Check if it's Git LFS pointer
    else if (text.includes('version https://git-lfs.github.com/spec/v1')) {
      console.error("⚠️ Getting Git LFS pointer instead of actual file!");
    }
    // Check if it's JSON (might be GLTF instead of GLB)
    else if (text.trim().startsWith('{') || text.includes('"scene"')) {
      console.log("📄 This looks like a GLTF file (JSON text)");
    }
    else {
      console.log("❓ Unknown content type");
    }
  })
  .catch(error => {
    console.error("Fetch error:", error);
  });


loader.load(
"./portfolio_assets/model_2.glb",
    (gltf) => {
        const model = gltf.scene; // get the model

        // Move the model lower
        model.position.y = -2; // try -0.5, -1, -1.5 etc.

        scene.add(model);
        loadingText.remove();
    },
    (xhr) => {
        console.log(`Loading: ${(xhr.loaded / xhr.total) * 100}%`);
    },
    (error) => {
        console.error("An error occurred loading the model:", error);
        loadingText.innerText = "Error loading model!";

    }
);

// Window resize handling
window.addEventListener("resize", () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    
    // Background is handled by CSS
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// ====================== NAV INDICATOR ======================

// === SLIDING NAV UNDERLINE (smooth + robust) ===
const navCenter = document.querySelector('.nav-center');
const navLinks  = Array.from(document.querySelectorAll('.nav-center .nav-link'));
const indicator = document.querySelector('.nav-indicator');

// Map each link to its target section, with fallbacks
const targets = navLinks.map(link => {
  const id = (new URL(link.href, location.href)).hash.replace('#','');
  let el = document.getElementById(id);

  // Fallbacks if IDs differ
  if (!el && id === 'contact') {
    el = document.getElementById('footer') || document.querySelector('footer');
  }
  if (!el && id === 'experience-section') {
    el = document.querySelector('#experience-section, #experiences, [data-section="experience"]');
  }
  if (!el && id === 'work-section') {
    el = document.querySelector('#work-section, #work');
  }
  return { link, el };
}).filter(t => !!t.el);

// Move indicator under a specific link
function moveToLink(link) {
  const linkRect = link.getBoundingClientRect();
  const parentRect = navCenter.getBoundingClientRect();
  const left = linkRect.left - parentRect.left;

  indicator.style.width = linkRect.width + 'px';
  indicator.style.transform = `translateX(${left}px)`;
}

// Pick the most visible section and move underline there
const io = new IntersectionObserver((entries) => {
  // pick the entry with highest visibility
  let best = null;
  let bestRatio = 0;
  for (const entry of entries) {
    if (entry.intersectionRatio > bestRatio) {
      bestRatio = entry.intersectionRatio;
      best = entry;
    }
  }
  if (!best) return;

  const matched = targets.find(t => t.el === best.target);
  if (matched) moveToLink(matched.link);
}, {
  threshold: [0.15, 0.35, 0.55, 0.75],   // multiple steps for smoother updates
  rootMargin: '0px 0px -20% 0px'         // consider a section "active" a bit earlier
});

// Observe all target sections
targets.forEach(t => io.observe(t.el));

// Handle “near bottom” → force Contact only when truly at bottom
function maybeSetContactAtBottom() {
  const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
  if (atBottom && targets.length) {
    const last = targets[targets.length - 1]; // assumed Contact
    if (last) moveToLink(last.link);
  }
}
window.addEventListener('scroll', maybeSetContactAtBottom);

// Recompute on resize so underline stays aligned
window.addEventListener('resize', () => {
  // move under whichever section is most centered right now
  let mid = window.scrollY + window.innerHeight / 2;
  let closest = targets[0];
  let bestDist = Infinity;
  targets.forEach(t => {
    const dist = Math.abs(t.el.offsetTop - mid);
    if (dist < bestDist) { bestDist = dist; closest = t; }
  });
  if (closest) moveToLink(closest.link);
});

// Smooth scroll on click + immediate underline move
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const id = link.getAttribute('href').slice(1);
    let target = document.getElementById(id);

    if (!target && id === 'contact') {
      target = document.getElementById('footer') || document.querySelector('footer');
    }
    if (!target) return;

    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    moveToLink(link);
  });
});

// Initialize under the first link (Home)
window.addEventListener('load', () => {
  if (navLinks[0]) moveToLink(navLinks[0]);
  maybeSetContactAtBottom();
});
