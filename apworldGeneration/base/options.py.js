export const optionspy = (difficulties, useTenths, diffFloor, diffCeiling) => {
	return `
from dataclasses import dataclass
from Options import Range, OptionSet, PerGameCommonOptions, OptionGroup
from .songinfo import SONGS


class StartingSongs(Range):
	"""
	The number of songs that will be unlocked from the start.
	"""
	display_name = "Starting Song Count"
	range_start = 3
	range_end = 10
	default = 5

class AdditionalSongs(Range):
	"""
	The total number of songs that will be placed in the randomization pool.
	This number does not count the starting songs or the goal song, and may change in generation due to other options.
	"""
	display_name = "Additional Song Count"
	range_start = 15
	range_end = 500
	default = 30

class FilteredDifficulties(OptionSet):
	"""
	Determines what difficulties will be used for song filtering.
	This setting does not force you to play on specific difficulties, only impacting generation.
	"""	
	display_name = "Filtered Difficulties"
	valid_keys = [${difficulties.map((d) => `"${d.name}"`).join(', ')}]
	default = [${difficulties.map((d) => `"${d.name}"`).join(', ')}]

class MinimumConstant(Range):
	"""
	Ensures filtered songs will have a chart higher (inclusive) than this constant.
	"""
	display_name = "Minimum Constant"
	range_start = ${useTenths ? Math.floor(diffFloor * 10) : diffFloor}
	range_end = ${useTenths ? Math.floor(diffCeiling * 10) : diffCeiling}
	default = ${useTenths ? Math.floor(diffFloor * 10) : diffFloor}

class MaximumConstant(Range):
	"""
	Ensures filtered songs will have a chart lower (inclusive) than this constant.
	"""
	display_name = "Maximum Constant"
	range_start = ${useTenths ? Math.floor(diffFloor * 10) : diffFloor}
	range_end = ${useTenths ? Math.floor(diffCeiling * 10) : diffCeiling}
	default = ${useTenths ? Math.floor(diffCeiling * 10) : diffCeiling}

class IncludeVersions(OptionSet):
	"""
	Versions that will be used to generate songs (REQUIRED AT LEAST).
	"""
	display_name = "Include Versions"
	versions_set = set()
	for song in SONGS:
		for sheet in song.sheets:
			versions_set.add(sheet.version)
	valid_keys = versions_set
	default = frozenset()

class ExcludeGroups(OptionSet):
	"""
	Remove specific exclusivities if you cannot access certain songs.
	"""
	display_name = "Exclude Groups"
	exclusivities_set = set()
	for song in SONGS:
		for exclusivity in song.exclusivities:
			exclusivities_set.add(exclusivity)
	valid_keys = exclusivities_set
	default = frozenset()

class ExcludeSongs(OptionSet):
	"""
	Songs/groups that are guaranteed to not show up within generation.
	"""
	display_name = "Exclude Songs"
	valid_keys = []
	for song in SONGS:
		valid_keys.append(song.title)
	default = frozenset()

class SheetCountPercentage(Range):
	"""
	Percentage of filler items to be replaced with music sheets.
	"""
	display_name = "Music Sheet Count Percentage"
	range_start = 50
	range_end = 100
	default = 80

class SheetWinPercentage(Range):
	"""
	Percentage of music sheets in the item pool that are needed to unlock the goal song.
	"""
	display_name = "Music Sheet Win Percentage"
	range_start = 50
	range_end = 100
	default = 100

class GoalSongPool(OptionSet):
	"""
	Songs that are guaranteed to be part of the goal goal song pool.
	If empty, the goal song will be chosen randomly from all filtered songs.
	"""
	display_name = "Goal Song Pool"
	valid_keys = []
	for song in SONGS:
		valid_keys.append(song.title)
	default = frozenset()


# Define a dataclass that we put all of our options in
@dataclass
class RGOptions(PerGameCommonOptions):
	starting_song_count: StartingSongs
	additional_song_count: AdditionalSongs
	filtered_difficulties: FilteredDifficulties
	minimum_constant: MinimumConstant
	maximum_constant: MaximumConstant
	include_versions: IncludeVersions
	exclude_groups: ExcludeGroups
	exclude_songs: ExcludeSongs
	sheet_count_percentage: SheetCountPercentage
	sheet_win_percentage: SheetWinPercentage
	goal_song_pool: GoalSongPool


# Group our options by similar type (looks nice on UI)
option_groups = [
	OptionGroup("Game Length Settings", [
		StartingSongs,
		AdditionalSongs,
		SheetCountPercentage,
		SheetWinPercentage
	]),
	OptionGroup("Song Filtering Settings", [
		FilteredDifficulties,
		MinimumConstant,
		MaximumConstant,
		IncludeVersions,
		ExcludeGroups,
		ExcludeSongs,
		GoalSongPool
	])
]
	`;
};
