// Import functions from generated files
import { initpy } from './base/__init__.py.js';
import { archipelagojson } from './base/archipelago.json.js';
import { itemspy } from './base/items.py.js';
import { locationspy } from './base/locations.py.js';
import { optionspy } from './base/options.py.js';
import { regionspy } from './base/regions.py.js';
import { rulespy } from './base/rules.py.js';
import { songinfopy } from './base/songinfo.py.js';
import { webworldpy } from './base/web_world.py.js';

// Other imports
import fs from 'fs';
import AdmZip from 'adm-zip';

// Import file and make new temp folder
const file = JSON.parse(fs.readFileSync(process.argv[2], 'utf-8'));
let folderName = file.gameName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

// Attempt to create apworld
try {
	await fs.mkdirSync(folderName);
	makeApworld();
} catch (err) {
	console.error('Error creating directory:', err);
}

// Generate data for importing on the website
let webData = {
	diffColors: file.difficulties.map((diff) => diff.color),
	songs: file.songs
};
webData.songs.forEach((song) => {
	song.title = song.title.replaceAll('"', "'");
});
fs.writeFileSync(`${file.gameName}.json`, JSON.stringify(webData, null, 4));

// Function to copy and generate apworld
function makeApworld() {
	// Copy and set up files
	fs.writeFileSync(
		`${folderName}/__init__.py`,
		initpy(file.gameName, file.useTenths)
	);
	fs.writeFileSync(
		`${folderName}/archipelago.json`,
		archipelagojson(file.gameName, file.version)
	);
	fs.writeFileSync(
		`${folderName}/items.py`,
		itemspy(file.gameName, file.sheetName, file.fillerItem)
	);
	fs.writeFileSync(`${folderName}/locations.py`, locationspy(file.gameName));
	fs.writeFileSync(
		`${folderName}/options.py`,
		optionspy(
			file.difficulties,
			file.useTenths,
			file.diffFloor,
			file.diffCeiling
		)
	);
	fs.writeFileSync(`${folderName}/regions.py`, regionspy());
	fs.writeFileSync(`${folderName}/rules.py`, rulespy(file.sheetName));
	fs.writeFileSync(`${folderName}/songinfo.py`, songinfopy(file.songs));
	fs.writeFileSync(`${folderName}/web_world.py`, webworldpy(file.gameName));

	// Zip and create apworld
	const zip = new AdmZip();
	zip.addLocalFolder(folderName, folderName);
	zip.writeZip(`${folderName}.apworld`);

	// Delete temp folder
	try {
		fs.rmSync(folderName, { recursive: true, force: true });
	} catch (err) {
		console.error('Error deleting directory:', err);
	}
}
