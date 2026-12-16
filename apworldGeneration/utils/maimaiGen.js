// Tool to generate apworldGeneration-formatted songs list from maimai DX data
// Data sourced from https://arcade-songs.zetaraku.dev/maimai/
import fs from 'fs';
const file = JSON.parse(fs.readFileSync(process.argv[2], 'utf-8'));

let songs = [];
file.songs.forEach((song) => {
	if (song.category == '宴会場') {
		return;
	}

	let STDsheets = [];
	let DXsheets = [];
	song.sheets.forEach((sheet) => {
		if (sheet.type == 'std') {
			STDsheets.push({
				difficulty:
					sheet.difficulty.charAt(0).toUpperCase() +
					sheet.difficulty.slice(1),
				constant: sheet.internalLevelValue,
				version: sheet.version
			});
		} else if (sheet.type == 'dx') {
			DXsheets.push({
				difficulty:
					sheet.difficulty.charAt(0).toUpperCase() +
					sheet.difficulty.slice(1),
				constant: sheet.internalLevelValue,
				version: sheet.version
			});
		}
	});

	let exclusivities = [];
	if (
		song.sheets[0].regions.jp == true &&
		song.sheets[0].regions.intl == false &&
		song.sheets[0].regions.usa == false
	) {
		exclusivities.push('Japan');
	} else if (
		song.sheets[0].regions.jp == false &&
		song.sheets[0].regions.intl == true &&
		song.sheets[0].regions.usa == false
	) {
		exclusivities.push('Asia');
	}

	if (
		song.sheets[0].regions.jp == true ||
		song.sheets[0].regions.intl == true
	) {
		if (STDsheets.length > 0 && DXsheets.length > 0) {
			songs.push({
				title: `${song.title} (STD)`,
				sheets: STDsheets,
				exclusivities: exclusivities,
				categories: [song.category]
			});
			songs.push({
				title: `${song.title} (DX)`,
				sheets: DXsheets,
				exclusivities: exclusivities,
				categories: [song.category]
			});
		} else if (STDsheets.length > 0 && DXsheets == 0) {
			songs.push({
				title: `${song.title}`,
				sheets: STDsheets,
				exclusivities: exclusivities,
				categories: [song.category]
			});
		} else if (STDsheets.length == 0 && DXsheets > 0) {
			songs.push({
				title: `${song.title}`,
				sheets: DXsheets,
				exclusivities: exclusivities,
				categories: [song.category]
			});
		}
	}
});

fs.writeFileSync('output.json', JSON.stringify(songs, null, 4));
