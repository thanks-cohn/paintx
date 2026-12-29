chrome.action.onClicked.addListener(() => chrome.tabs.create({url: chrome.runtime.getURL('index.html')}));

chrome.runtime.onInstalled.addListener(({ reason }) => {
	if (reason !== 'install' && reason !== 'update') return;
	// Unpacked extensions can receive another install event at browser startup.
	// An update from an older build also consumes the welcome visit.
	const request = indexedDB.open('dearpaint-welcome', 1);
	request.onupgradeneeded = () => request.result.createObjectStore('visits');
	request.onsuccess = () => {
		const db = request.result;
		const tx = db.transaction('visits', 'readwrite');
		const visits = tx.objectStore('visits');
		const previous = visits.get('installed');
		previous.onsuccess = () => {
			if (!previous.result) visits.put(true, 'installed');
		};
		tx.oncomplete = () => {
			if (reason === 'install' && !previous.result) chrome.tabs.create({url: 'https://dearpaint.online/'});
		};
		db.close();
	};
});
