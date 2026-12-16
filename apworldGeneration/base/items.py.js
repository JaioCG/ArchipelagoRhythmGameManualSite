export const itemspy = (game, sheetName, fillerItem) => {
	return `
from __future__ import annotations
from typing import TYPE_CHECKING
from BaseClasses import Item, ItemClassification
from .songinfo import SONGS
if TYPE_CHECKING:
    from .__init__ import RGWorld


# Every item must have a unique integer ID associated with it
ITEM_NAME_TO_ID = {
    "${sheetName}": 1,
    "${fillerItem}": 2,
    "Victory": 3
}

# Items should have a defined default classification
DEFAULT_ITEM_CLASSIFICATIONS = {
    "${sheetName}": ItemClassification.progression,
    "${fillerItem}": ItemClassification.filler,
    "Victory": ItemClassification.progression
}

item_id = 4
for song in SONGS:
    ITEM_NAME_TO_ID[f"{song.title}"] = item_id
    DEFAULT_ITEM_CLASSIFICATIONS[f"{song.title}"] = ItemClassification.progression
    item_id += 1


# Each Item instance must correctly report the "game" it belongs to
class RGItem(Item):
    game = "${game}"


# Get random filler item, only one so /shrug
def get_random_filler_item_name(world: RGWorld) -> str:
    return "${fillerItem}"


def create_item_with_correct_classification(world: RGWorld, name: str) -> RGItem:
    classification = DEFAULT_ITEM_CLASSIFICATIONS[name]
    return RGItem(name, classification, ITEM_NAME_TO_ID[name], world.player)


def create_all_items(world: RGWorld) -> None:
    item_pool: list[Item] = []

    for song in world.generated_songs:
        if (
            song not in world.starting_songs
            and song != world.goal_song
		):
            item_pool.append(world.create_item(f"{song}"))

    for _ in range(world.sheet_amount):
        item_pool.append(world.create_item("${sheetName}"))

	# Add neccesary filler
    needed_number_of_filler_items = len(world.multiworld.get_unfilled_locations(world.player)) - len(item_pool) - 3 # 3 to check for goal locs
    item_pool += [world.create_filler() for _ in range(needed_number_of_filler_items)]
    world.multiworld.itempool += item_pool
	`;
};
