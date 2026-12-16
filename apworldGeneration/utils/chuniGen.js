// Tool to generate apworldGeneration-formatted songs list from CHUNITHM data
// Data sourced from https://docs.google.com/spreadsheets/d/1Rfkwi99HT8pXisWP71xUWrPQz4HOghD-dCpOttrrEU8/edit?gid=214880720#gid=214880720
import fs from 'fs';
const file = tsvToJson(fs.readFileSync(process.argv[2], 'utf-8'));
console.log(file);

let songs = [];
file.forEach((item) => {
	let target = songs.find((song) => song.title == item.title);
	if (target) {
		let sheet = {
			difficulty:
				item.difficulty.charAt(0).toUpperCase() +
				item.difficulty.slice(1),
			constant: item.constant,
			version: item.version
		};
		target.sheets.push(sheet);
	} else {
		let exclusivities = [];
		if (
			item.nojp == 'FALSE' &&
			item.nointl == 'TRUE' &&
			item.noomn == 'TRUE'
		) {
			exclusivities.push('Japan');
		}
		if (
			item.nojp == 'TRUE' &&
			item.nointl == 'FALSE' &&
			item.noomn == 'TRUE'
		) {
			exclusivities.push('Asia');
		}
		if (
			item.nojp == 'TRUE' &&
			item.nointl == 'TRUE' &&
			item.noomn == 'FALSE'
		) {
			exclusivities.push('AOMN');
		}
		if (
			item.nojp == 'TRUE' &&
			item.nointl == 'TRUE' &&
			item.noomn == 'TRUE'
		) {
			exclusivities.push('AOLD');
		}

		let song = {
			title: item.title,
			sheets: [
				{
					difficulty:
						item.difficulty.charAt(0).toUpperCase() +
						item.difficulty.slice(1),
					constant: item.constant,
					version: item.version
				}
			],
			exclusivities: exclusivities,
			categories: [item.category]
		};

		songs.push(song);
	}
});

fs.writeFileSync('output.json', JSON.stringify(songs, null, 4));

function tsvToJson(tsv) {
	const lines = tsv.trim().split(/\r?\n/);
	const headers = lines[0].split('\t');

	const result = lines.slice(1).map((line) => {
		const values = line.split('\t');
		return headers.reduce((obj, header, index) => {
			obj[header.trim()] = values[index]?.trim() ?? '';
			return obj;
		}, {});
	});

	return result; // Remove JSON.stringify to return a JS array
}
