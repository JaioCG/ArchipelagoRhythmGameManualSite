export const rulespy = (sheetName) => {
	return `
from __future__ import annotations
from rule_builder.rules import Has
from typing import TYPE_CHECKING
from .items import RGItem
from BaseClasses import ItemClassification
if TYPE_CHECKING:
    from .__init__ import RGWorld


def set_all_rules(world: RGWorld) -> None:
    set_all_location_rules(world)
    set_completion_condition(world)


def set_all_location_rules(world: RGWorld) -> None:
    # Set unlock rules for all songs
    for song in world.generated_songs:
        if song != world.goal_song:
            location_1 = world.get_location(f"{song} - 1")
            location_2 = world.get_location(f"{song} - 2")
            location_3 = world.get_location(f"{song} - 3")
            item = song

            world.set_rule(location_1, Has(item))
            world.set_rule(location_2, Has(item))
            world.set_rule(location_3, Has(item))
        else:
            location_1 = world.get_location(f"{song} - 1")
            location_2 = world.get_location(f"{song} - 2")
            location_3 = world.get_location(f"{song} - 3")
            
            location_1.place_locked_item(RGItem("Victory", ItemClassification.progression, world.item_name_to_id["Victory"], world.player))
            location_2.place_locked_item(RGItem("Victory", ItemClassification.progression, world.item_name_to_id["Victory"], world.player))
            location_3.place_locked_item(RGItem("Victory", ItemClassification.progression, world.item_name_to_id["Victory"], world.player))
            
            count = int(world.sheet_amount * (world.options.sheet_win_percentage.value / 100))
            world.set_rule(location_1, Has("${sheetName}", count=count))
            world.set_rule(location_2, Has("${sheetName}", count=count))
            world.set_rule(location_3, Has("${sheetName}", count=count))


def set_completion_condition(world: RGWorld) -> None:
    world.set_completion_rule(Has("Victory", count=3))

	`;
};
