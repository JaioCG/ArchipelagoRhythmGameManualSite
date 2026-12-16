// Tool to generate apworldGeneration-formatted songs list from SOUND VOLTEX data
// Data sourced from https://sdvxindex.com/
import fs from 'fs';
const file = JSON.parse(fs.readFileSync(process.argv[2], 'utf-8'));

const VERSIONS = {
	1: 'BOOTH',
	2: 'infinite infection',
	3: 'GRAVITY WARS',
	4: 'HEAVENLY HAVEN',
	5: 'VIVID WAVE',
	6: 'EXCEED GEAR',
	7: 'NABLA'
};

const DIFFICULTIES = ['Novice', 'Advanced', 'Exhaust', 'Maximum', 'Ultimate'];

let songs = [];
file.forEach((song) => {
	let sheets = [];
	song.difficulties.forEach((sheet, i) => {
		sheets.push({
			difficulty: DIFFICULTIES[i],
			constant: sheet.level,
			version: VERSIONS[song.version]
		});
	});

	// no exclusivities for sdvx afaik
	let exclusivities = [];

	songs.push({
		title: song.title,
		sheets: sheets,
		exclusivities: exclusivities,
		categories: song.genres
	});
});

fs.writeFileSync('output.json', JSON.stringify(songs, null, 4));
