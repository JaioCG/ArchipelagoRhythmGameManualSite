export const songinfopy = (songs) => {
	return `
from typing import NamedTuple, List


class Difficulty(NamedTuple):
	difficulty: str
	constant: float
	version: str

class Song(NamedTuple):
	title: str
	sheets: List[Difficulty]
	categories: List[str]
	exclusivities: List[str]

SONGS: List[Song] = [
	${songs
		.map((song) => {
			return `Song("${/^\d+$/.test(song.title) ? `'${song.title}'` : song.title}", [${song.sheets
				.map((sheet) => {
					return `Difficulty("${sheet.difficulty}", ${sheet.constant}, "${sheet.version}")`;
				})
				.join(', ')}], [${song.categories
				.map((category) => {
					return `"${category}"`;
				})
				.join(', ')}], [${song.exclusivities
				.map((exclusivity) => {
					return `"${exclusivity}"`;
				})
				.join(', ')}])`;
		})
		.join(',\n\t')}
]
	`;
};
