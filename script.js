// Create eye elements and styles
function createEyes() {
	if (document.getElementById('eyeballs')) return;
	const style = document.createElement('style');
	style.textContent = `
	#eyeballs { position: fixed; top: 20px; right: 20px; display:flex; gap:12px; z-index:2147483647; }
	.eye { width:48px; height:48px; background:#fff; border-radius:50%; box-shadow:0 0 0 2px #222 inset; display:flex; align-items:center; justify-content:center; overflow:hidden; }
	.pupil { width:18px; height:18px; background:#111; border-radius:50%; transform:translate(0px,0px); transition:transform 20ms linear; will-change:transform; }
	`;
	document.head.appendChild(style);
	const container = document.createElement('div');
	container.id = 'eyeballs';
	// create a single eye
	const eye = document.createElement('div');
	eye.className = 'eye';
	const pupil = document.createElement('div');
	pupil.className = 'pupil';
	eye.appendChild(pupil);
	container.appendChild(eye);
	document.body.appendChild(container);
}

// Move pupils to look at (clientX, clientY) — use viewport coords for exact alignment
function moveEyes(clientX, clientY) {
	const eyes = document.querySelectorAll('#eyeballs .eye');
	eyes.forEach(eye => {
		const pupil = eye.querySelector('.pupil');
		const rect = eye.getBoundingClientRect();
		const centerX = rect.left + rect.width / 2;
		const centerY = rect.top + rect.height / 2;
		const dx = clientX - centerX;
		const dy = clientY - centerY;
		const dist = Math.hypot(dx, dy);
		// max travel for pupil inside eye
		const max = Math.max((rect.width / 2) - (pupil.offsetWidth / 2) - 4, 2);
		const ratio = dist === 0 ? 0 : Math.min(1, max / dist);
		const px = dx * ratio;
		const py = dy * ratio;
		pupil.style.transform = `translate(${px}px, ${py}px)`;
	});
}

// Reset pupils to center
function resetEyes() {
	document.querySelectorAll('#eyeballs .pupil').forEach(p => {
		p.style.transform = 'translate(0px, 0px)';
	});
}

// Initialize everything after DOM ready
document.addEventListener('DOMContentLoaded', () => {
	createEyes();

	// state to pause eye-following (e.g., while typing a password)
	let eyePaused = false;

	// mouse/touch listeners (only move when not paused)
	function handleMouseMove(e) {
		if (eyePaused) return;
		// use viewport coordinates for exact alignment
		moveEyes(e.clientX, e.clientY);
	}
	function handleTouchMove(e) {
		if (eyePaused) return;
		if (e.touches && e.touches[0]) moveEyes(e.touches[0].clientX, e.touches[0].clientY);
	}
	document.addEventListener('mousemove', handleMouseMove);
	document.addEventListener('touchmove', handleTouchMove, { passive: true });

	// find password inputs (and any input with data-look="eye") and pause eyes while focused
	const inputsToWatch = Array.from(document.querySelectorAll('input[type="password"], input[data-look="eye"]'));
	inputsToWatch.forEach(inp => {
		inp.addEventListener('focus', () => {
			eyePaused = true;
			resetEyes();
		});
		inp.addEventListener('blur', () => {
			eyePaused = false;
		});
	});

	// If any watched input is already focused on load, pause
	if (inputsToWatch.some(i => document.activeElement === i)) {
		eyePaused = true;
		resetEyes();
	}

	// center on load
	resetEyes();

	// --- Demo login & copy logic ---
	const DEMO_KEY = 'eyeDemoLoggedIn';
	const demoArea = document.getElementById('code-area');
	const demoLoginForm = document.getElementById('demo-login-main');
	const demoMsg = document.getElementById('demo-msg');

	function isLoggedIn() {
		return localStorage.getItem(DEMO_KEY) === '1';
	}

	function updateDemoUI() {
		const logged = isLoggedIn();
		// enable/disable copy buttons
		document.querySelectorAll('.copy-btn').forEach(btn => {
			btn.disabled = !logged;
		});
		if (demoMsg) demoMsg.textContent = logged ? 'Signed in' : '';
		if (demoArea) {
			demoArea.style.opacity = logged ? '1' : '0.7';
		}
	}

	// handle demo login submit
	if (demoLoginForm) {
		demoLoginForm.addEventListener('submit', (ev) => {
			ev.preventDefault();
			const form = ev.currentTarget;
			const user = form.user && form.user.value.trim();
			const pass = form.pass && form.pass.value;
			if (user && pass) {
				localStorage.setItem(DEMO_KEY, '1');
				updateDemoUI();
				// jump to code area
				location.hash = '#code-area';
			} else if (demoMsg) {
				demoMsg.textContent = 'Please enter username and password.';
			}
		});
	}

	// copy buttons
	document.addEventListener('click', (ev) => {
		const btn = ev.target.closest && ev.target.closest('.copy-btn');
		if (!btn) return;
		const targetId = btn.getAttribute('data-target');
		const codeEl = document.getElementById(targetId);
		if (!codeEl) return;
		if (!isLoggedIn()) {
			// brief message
			btn.textContent = 'Sign in first';
			setTimeout(() => btn.textContent = 'Copy', 1200);
			return;
		}
		const text = codeEl.innerText || codeEl.textContent;
		navigator.clipboard.writeText(text).then(() => {
			btn.textContent = 'Copied!';
			setTimeout(() => btn.textContent = 'Copy', 1200);
		}).catch(() => {
			btn.textContent = 'Unable to copy';
			setTimeout(() => btn.textContent = 'Copy', 1200);
		});
	});

	// expose logout for convenience (console)
	window.demoLogout = function() { localStorage.removeItem(DEMO_KEY); updateDemoUI(); };

	// initialize demo UI
	updateDemoUI();
});
