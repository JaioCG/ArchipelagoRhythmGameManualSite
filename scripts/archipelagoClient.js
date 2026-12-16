import {
	elementFromHTML,
	sortTable,
	formatDifficulties,
	formatVersions,
	hasVersions,
	hasCategories
} from './utils.js';
import { Client } from 'https://unpkg.com/archipelago.js/dist/archipelago.min.js';
const client = new Client();
let slotData = null;
let gameData = null;
let musicSheetCount = 0;
let locationsTable = null;
let listEntries = {};
let unlockedSongs = [];
let missingLocations = null;
let victoryCount = 0;

// Get songs data for selected game
export async function getGameData() {
	let json = `gameData/${sessionStorage.getItem('game')}.json`;
	try {
		const response = await fetch(json);
		gameData = await response.json();
		console.log('Games data loaded successfully!', gameData);
	} catch (error) {
		console.error('Error loading games data!', error);
		alert('Error loading games data! See console for details.');
	}
}

// Attempt to connect to Archipelago and set up tracker, goal, and locations table if successful
export async function attemptConnect() {
	try {
		// Attempt to connect to Archipelago
		slotData = await client.login(
			`${sessionStorage.getItem('server')}:${sessionStorage.getItem('port')}`,
			sessionStorage.getItem('slot'),
			sessionStorage.getItem('game'),
			{
				password: sessionStorage.getItem('password'),
				slotData: true,
				tags: ['AP']
			}
		);

		// TEMP FIX FOR SLOT DATA NOT BEING CORRECT FOR AP IM CURRENTLY DOING
		if (sessionStorage.getItem('game') == 'CHUNITHM') {
			slotData.sheet_name = 'Map Progress';
		}

		// Set up tracker
		document.getElementById('tracker').textContent =
			`${musicSheetCount} / ${slotData.required_sheet_amount} ${slotData.sheet_name}s to Goal.`;

		// Set up goal song at top of song list
		document.getElementById('goal-title').innerHTML =
			`<b>Goal:</b> ${slotData.goal_song}`;
		document.getElementById('goal-title').addEventListener('click', () => {
			sendLocation(slotData.goal_song);
		});
		if (gameData != null) {
			document.getElementById('goal-difficulty').innerHTML =
				formatDifficulties(
					gameData.songs.find(
						(item) => item.title == slotData.goal_song
					),
					gameData.diffColors
				);
			document.getElementById('goal-category').textContent =
				hasCategories(
					gameData.songs.find(
						(item) => item.title == slotData.goal_song
					)
				)
					? gameData.songs
							.find((item) => item.title == slotData.goal_song)
							.categories.join(', ')
					: 'None';
			document.getElementById('goal-version').textContent = hasVersions(
				gameData.songs.find((item) => item.title == slotData.goal_song)
			)
				? formatVersions(
						gameData.songs.find(
							(item) => item.title == slotData.goal_song
						)
					)
				: 'None';
		}

		// Set up rest of locations table
		locationsTable = client.package.findPackage(
			sessionStorage.getItem('game')
		).locationTable;
		missingLocations = client.room.missingLocations;

		const songsList = document.getElementById('songs-list');
		slotData.generated_songs.forEach((song) => {
			if (
				missingLocations.includes(locationsTable[`${song} - 1`]) &&
				missingLocations.includes(locationsTable[`${song} - 2`]) &&
				missingLocations.includes(locationsTable[`${song} - 3`]) &&
				song != slotData.goal_song
			) {
				const element = elementFromHTML(`
						<tr data-row="${song}">
							<th scope="row">
								<button ${!unlockedSongs.includes(song) ? 'disabled' : ''}>${song}</button>
								<td>${formatDifficulties(
									gameData.songs.find(
										(item) => item.title == song
									),
									gameData.diffColors
								)}</td>
								<td>${hasCategories(gameData.songs.find((item) => item.title == song)) ? gameData.songs.find((item) => item.title == song).categories.join(', ') : 'None'}</td>
								<td>${hasVersions(gameData.songs.find((item) => item.title == song)) ? formatVersions(gameData.songs.find((item) => item.title == song)) : 'None'}</td>
							</th>
						</tr>
					`);
				listEntries[song] = element;
				element
					.querySelector('button')
					.addEventListener('click', () => {
						sendLocation(song);
					});
				songsList.appendChild(element);
			}
		});

		// Sort list after adding all songs
		sortTable(document.getElementById('songs-list'));

		// Notify player and update UI
		console.log('Connection successful!', slotData);
		return true;
	} catch (error) {
		console.error('Connection failed!', error);
		alert('Connection failed! See console for details.');
		return false;
	}
}

// Chat functionality
const chatForm = document.getElementById('chat-form');
const log = document.getElementById('log');

chatForm.addEventListener('submit', (e) => {
	e.preventDefault();
	client.messages.say(e.target.querySelector('input[type="text"]').value);
	e.target.querySelector('input[type="text"]').value = '';
});

client.messages.on('message', (message, nodes) => {
	let text = '';
	nodes.forEach((node) => {
		let textColor = '#C2C7D0';
		switch (node.type) {
			case 'player':
				if (node.text == sessionStorage.getItem('slot')) {
					textColor = '#EE00EE';
				} else {
					textColor = '#FAFAD2';
				}
				break;
			case 'text':
				break;
			case 'item':
				switch (node.part.flags) {
					case 0:
						textColor = '#00EEEE'; // Filler item
						break;
					case 1:
						textColor = '#AF99EF'; // Progression item
						break;
					case 2:
						textColor = '#5972BE'; // Useful item
						break;
					case 4:
						textColor = '#E4766A'; // Trap item
						break;
				}
				break;
			case 'location':
				textColor = '#00FF7F';
				break;
		}

		text += `<span style="color: ${textColor};">${node.text}</span>`;
	});

	log.innerHTML = `${log.innerHTML}<span>${text}</span>`;
	log.scrollTop = log.scrollHeight;
});

// Handle newly received items (also runs for all past items upon connection)
client.items.on('itemsReceived', (items) => {
	// For some reason, itemsReceived runs before the connection is fully established, so we need to wait a bit before processing the items if slotData is not yet available
	if (slotData == null) {
		setTimeout(() => itemsReceived(items), 100);
	} else {
		itemsReceived(items);
	}
});

function itemsReceived(items) {
	items.forEach((item) => {
		// If item is a music sheet, update tracker and check for goal song unlock
		if (item.name == slotData.sheet_name) {
			musicSheetCount++;
			document.getElementById('tracker').textContent =
				`${musicSheetCount} / ${slotData.required_sheet_amount} ${slotData.sheet_name}s to Goal.`;

			if (musicSheetCount >= slotData.required_sheet_amount) {
				document.getElementById('goal-title').disabled = false;
			}
		} else if (item.name == 'Victory') {
			victoryCount++;
			if (victoryCount >= 3) {
				client.goal();
			}
		}

		// Handle newly unlocked songs
		unlockedSongs.push(item.name);
		const songRow = listEntries[item.name];
		if (songRow) {
			songRow.querySelector('button').disabled = false;
		}
		sortTable(document.getElementById('songs-list'));
	});
}

// Handle sending locations based on button presses
async function sendLocation(song) {
	if (locationsTable == null) return;

	if (song == slotData.goal_song) {
		document.getElementById('songs-list').children[0].innerHTML = '';
		document.getElementById('tracker').textContent = `Goal reached!`;
	} else {
		listEntries[song].remove();
	}

	const locationID = locationsTable[`${song} - 1`];
	await client.check(locationID, locationID + 1);
	await client.check(locationID, locationID + 2);
}
