const isBrowser =
	typeof window !== "undefined" &&
	typeof document !== "undefined";

export const detectAdBlocker = () => {
	if (!isBrowser || !document.body) {
		return false;
	}

	const testAd = document.createElement("div");
	testAd.className = "textads banner-ads banner_ads ad-unit ad-zone ad-space adsbox";
	testAd.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px;z-index:-1000;";

	document.body.appendChild(testAd);

	const isBlocked = testAd.offsetHeight === 0 ||
		testAd.offsetWidth === 0 ||
		getComputedStyle(testAd).display === "none" ||
		getComputedStyle(testAd).visibility === "hidden";

	document.body.removeChild(testAd);

	return isBlocked;
}


export const detectDarkReader = () => {
	if (!isBrowser) {
		return false;
	}

	const darkReaderStyles = document.querySelector('style.darkreader') ||
		document.querySelector('style.darkreader--sync') ||
		document.querySelector('style[class*="darkreader"]');

	const hasDarkReaderAttr = document.documentElement.hasAttribute('data-darkreader-mode') ||
		document.documentElement.hasAttribute('data-darkreader-scheme');

	const darkReaderMeta = document.querySelector('meta[name="darkreader-lock"]');

	if (!document.body) {
		return darkReaderStyles !== null || hasDarkReaderAttr || darkReaderMeta !== null;
	}

	const bodyFilter = getComputedStyle(document.body).filter;
	const hasInvertFilter = bodyFilter.includes('invert') && bodyFilter.includes('hue-rotate');

	return darkReaderStyles !== null || hasDarkReaderAttr || darkReaderMeta !== null || hasInvertFilter;
}

export const checkAndWarnDarkReader = (warningMessage?: string) => {
	if (!isBrowser || !document.body) {
		return false;
	}

	if (document.getElementById('dark-reader-warning')) {
		return true;
	}

	if (detectDarkReader()) {
		const warning = document.createElement('div');
		warning.id = 'dark-reader-warning';
		warning.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #e74c3c;
      color: white;
      padding: 15px 20px;
      border-radius: 4px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 10000;
      font-family: Arial, sans-serif;
      font-size: 14px;
      max-width: 300px;
      cursor: pointer;
    `;


		const title = document.createElement('strong');
		title.textContent = 'Performance Warning';

		const lineBreak = document.createElement('br');

		const message = document.createElement('span');
		message.textContent = warningMessage ?? 'Dark Reader extension detected. Please disable it on this site to prevent potential crashes due to performance issues.';

		const footer = document.createElement('div');

		footer.style.marginTop = '8px';
		footer.style.fontSize = '12px';
		footer.style.opacity = '0.9';

		footer.textContent = 'Click to dismiss';

		warning.appendChild(title);
		warning.appendChild(lineBreak);
		warning.appendChild(message);
		warning.appendChild(footer);


		// Remove warning when clicked
		warning.addEventListener('click', () => {
			warning.remove();
		});

		// Auto-remove after 10 seconds
		setTimeout(() => {
			if (warning.parentNode) {
				warning.remove();
			}
		}, 10000);

		document.body.appendChild(warning);

		return true;
	}

	return false;
}