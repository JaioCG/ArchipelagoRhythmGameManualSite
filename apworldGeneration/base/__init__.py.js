export const initpy = (game, useTenths) => {
	return `
from collections.abc import Mapping
from worlds.AutoWorld import World
from BaseClasses import MultiWorld
from Options import OptionError

from . import items, locations, regions, rules, web_world
from . import options as rg_options
from .songinfo import SONGS

class RGWorld(World):
	"""
	Generic multiworld implementation for rhythm games.
	"""

	# Generic settings and path setup
	game = "${game}"
	web = web_world.RGWebWorld()
	options_dataclass = rg_options.RGOptions
	options: rg_options.RGOptions

	location_name_to_id = locations.LOCATION_NAME_TO_ID
	item_name_to_id = items.ITEM_NAME_TO_ID

	origin_region_name = "Menu"


	# Setup for generation variables
	def __init__(self, multiworld: MultiWorld, player: int):
		super().__init__(multiworld, player)
		self.sheet_amount = 0
		self.starting_songs = []
		self.generated_songs = []
		self.goal_song = ""


	# Runs before all other generation, so roll songs here
	def generate_early(self) -> None:
		# If no versions are included, include all available
		include_versions = list(self.options.include_versions.value)
		if len(include_versions) == 0:
			versions_set = set()
			for song in SONGS:
				for sheet in song.sheets:
					versions_set.add(sheet.version)
			include_versions = list(versions_set)

		# Build up full song list
		filtered_difficulties = list(self.options.filtered_difficulties.value)
		minimum_constant = self.options.minimum_constant.value
		maximum_constant = self.options.maximum_constant.value
		exclude_groups = list(self.options.exclude_groups.value)
		exclude_songs = list(self.options.exclude_songs.value)
		base_songs = list()

		for song in SONGS:
			# Check for excluded groups and songs
			if any(group in exclude_groups for group in song.exclusivities) or song.title in exclude_songs:
				continue

			# Else, check for difficulty, constant, and version
			for sheet in song.sheets:
				if (
					sheet.difficulty in filtered_difficulties and sheet.constant ${useTenths ? '* 10' : ''} >= minimum_constant
					and sheet.constant ${useTenths ? '* 10' : ''} <= maximum_constant 
					and sheet.version in include_versions
					and song.title not in base_songs
				):
						base_songs.append(song.title)

		# Error in case the user filters out too many songs
		if len(base_songs) < 3:
			raise OptionError("Not enough available songs. Add more versions or reduce the exclusion list.")

		# Randomize song list then cap to length
		starting_song_count = self.options.starting_song_count.value
		additional_song_count = self.options.additional_song_count.value
		total_songs = starting_song_count + additional_song_count + 1
		self.random.shuffle(base_songs)
		base_songs = base_songs[:total_songs]

		# Roll the goal song
		goal_song_pool = list(self.options.goal_song_pool.value)
		if len(goal_song_pool) > 0:
			random_goal_song = self.random.choice(goal_song_pool)
			if random_goal_song not in base_songs:
				base_songs.pop()
				base_songs.append(random_goal_song)
			self.goal_song = random_goal_song
		else:
			self.goal_song = self.random.choice(base_songs)

		# Roll starting songs and add to starting inventory
		temp_starting_songs = list()
		while len(temp_starting_songs) < starting_song_count:
			random_song = self.random.choice(base_songs)
			if (
				random_song not in temp_starting_songs
			    and random_song != self.goal_song
			):
				temp_starting_songs.append(random_song)
				song_item = self.create_item(random_song)
				self.push_precollected(song_item)
		self.starting_songs = temp_starting_songs

		# Push proper list of songs
		self.generated_songs = sorted(base_songs)

		# Calculate sheet count based on percentage
		sheet_count_percentage = self.options.sheet_count_percentage.value
		self.sheet_amount = int(len(base_songs) * (sheet_count_percentage / 100))


	def create_regions(self) -> None:
		regions.create_regions(self)
		locations.create_regular_locations(self)

	def set_rules(self) -> None:
		rules.set_all_rules(self)

	def create_items(self) -> None:
		items.create_all_items(self)

	def create_item(self, name: str) -> items.RGItem:
		return items.create_item_with_correct_classification(self, name)

	def get_filler_item_name(self) -> str:
		return items.get_random_filler_item_name(self)


	# Fill slot data with useful data for client
	def fill_slot_data(self) -> Mapping[str, any]:
		return {
			"sheet_name": "Reverse Point",
			"generated_songs": self.generated_songs,
			"required_sheet_amount": int(self.sheet_amount * (self.options.sheet_win_percentage.value / 100)),
			"goal_song": self.goal_song
		}
	`;
};
