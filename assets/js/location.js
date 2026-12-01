let animationFrameId = null;
let animationTimeout = null;
let isAnimating = false;

const routePath = document.getElementById('route-path');
const routeShadow = document.getElementById('route-shadow');
const routeInner = document.getElementById('route-inner');
const pinMarker = document.getElementById('pin-marker');
const rippleContainer = document.getElementById('ripple-container');
const infoCard = document.getElementById('info-card');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

const routeElements = [routePath, routeShadow, routeInner];
let pathLength = 0;

function initializeRoute() {
    if (routeElements.some(path => !path)) return;

    pathLength = routePath.getTotalLength();

    routeElements.forEach(path => {
        path.style.strokeDasharray = pathLength;
        path.style.strokeDashoffset = pathLength;
    });
}

function startRouteAnimation() {
    if (!routePath || !pinMarker || !rippleContainer) return;

    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }

    if (animationTimeout) {
        clearTimeout(animationTimeout);
    }

    isAnimating = true;

    toggleCard(false);
    pinMarker.classList.remove('scaled');
    rippleContainer.classList.add('opacity-0');

    initializeRoute();

    const duration = 2500;
    let startTime = null;

    function step(timestamp) {
        if (!startTime) startTime = timestamp;

        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const offset = pathLength * (1 - easeProgress);

        routeElements.forEach(path => {
            if (path) path.style.strokeDashoffset = offset;
        });

        if (progress < 1) {
            animationFrameId = requestAnimationFrame(step);
        } else {
            isAnimating = false;
            animationFrameId = null;
            onRouteComplete();
        }
    }

    animationTimeout = setTimeout(() => {
        animationFrameId = requestAnimationFrame(step);
    }, 200);
}

function onRouteComplete() {
    setTimeout(() => {
        pinMarker?.classList.add('scaled');
    }, 100);

    setTimeout(() => {
        rippleContainer?.classList.remove('opacity-0');
    }, 300);

    setTimeout(() => {
        toggleCard(true);
    }, 600);
}

function toggleCard(show) {
    if (!infoCard) return;

    infoCard.classList.toggle('visible-card', show);
    infoCard.classList.toggle('hidden-card', !show);
}

let toastTimeout;

function showToast(message) {
    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;

    toast.classList.remove(
        'opacity-0',
        'translate-y-4',
        'pointer-events-none'
    );

    toast.classList.add('opacity-100', 'translate-y-0');

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.add(
            'opacity-0',
            'translate-y-4',
            'pointer-events-none'
        );

        toast.classList.remove('opacity-100', 'translate-y-0');
    }, 3000);
}

function handleReservation() {
    showToast('Redirigiendo al sistema de reservas...');
}

// Permite que los onclick del HTML encuentren estas funciones.
window.startRouteAnimation = startRouteAnimation;
window.toggleCard = toggleCard;
window.handleReservation = handleReservation;

document.addEventListener('DOMContentLoaded', () => {
    initializeRoute();
    startRouteAnimation();
});

window.addEventListener('resize', () => {
    if (!routePath) return;

    const newLength = routePath.getTotalLength();

    if (!isAnimating) {
        pathLength = newLength;

        routeElements.forEach(path => {
            if (!path) return;

            path.style.strokeDasharray = newLength;

            if (path.style.strokeDashoffset === '0px' ||
                path.style.strokeDashoffset === '0') {
                path.style.strokeDashoffset = 0;
            }
        });
    }
});