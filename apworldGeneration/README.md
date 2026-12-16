# Archipelago Rhythm Game Manual Generation

Node application to generate apworlds for the [Archipelago Rhythm Game Manual Site](https://jaiocg.github.io/ArchipelagoRhythmGameManualSite/).

## How to Use

1. Set up a JSON file for song data, following the schema below
2. Run the application setting the JSON file as the argument: `node index.js <file>.json`
3. A `<game>.apworld` and new `<game>.json` file should appear in the program directory!

Do note that custom apworlds will not work on the site without first placing the newly generated `<game>.json` file inside the site's `data` directory, and adding the option for the game in the login container's HTML.

## Input JSON Schema

```json
{
	"gameName": "WACCA",
	"version": "3.0.0",
	"sheetName": "Reverse Point",
	"fillerItem": "Marvelous",
	"difficulties": [
		{
			"name": "Normal", // Used in Options Creator
			"color": "#14A0E4" // Used on website
		}
	],
	"useTenths": true, // Replaces normal scale with a *10 integer scale in the apworld
	"diffFloor": 1,
	"diffCeiling": 15.1,
	"songs": [
		{
			"title": "Rainbow Dream",
			"sheets": [
				{
					"difficulty": "Normal",
					"constant": 3,
					"version": "WACCA" // Version is placed in each sheet due to some sheets in games being added in future versions
				}
			],
			"exclusivities": [], // Used for songs that are locked or unplayable, excludable in options. i.e. Online, JP, Asia, etc.
			"categories": ["TANO*C（オリジナル）"] // Array due to some games having songs with multiple categories
		}
	]
}
```
