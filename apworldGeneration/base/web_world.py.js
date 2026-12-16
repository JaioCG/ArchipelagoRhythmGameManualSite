export const webworldpy = (game) => {
	return `
from BaseClasses import Tutorial
from worlds.AutoWorld import WebWorld

from .options import option_groups


class RGWebWorld(WebWorld):
	game = "${game}"
	theme = "stone"

	setup_en = Tutorial(
		"Multiworld Setup Guide",
		"A guide to setting up rhythm games for Multiworld",
		"English",
		"setup_en.md",
		"setup/en",
		["Jaio"]
	)
	tutorials = [setup_en]

	option_groups = option_groups
	`;
};
