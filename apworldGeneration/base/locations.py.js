export const locationspy = (game) => {
	return `
from __future__ import annotations
from typing import TYPE_CHECKING
from BaseClasses import Location
from . import items
from .songinfo import SONGS
if TYPE_CHECKING:
    from .__init__ import RGWorld


# Every location must have a unique integer ID associated with it
LOCATION_NAME_TO_ID = {}
location_id = 1
for song in SONGS:
    LOCATION_NAME_TO_ID[f"{song.title} - 1"] = location_id
    location_id += 1
    LOCATION_NAME_TO_ID[f"{song.title} - 2"] = location_id
    location_id += 1
    LOCATION_NAME_TO_ID[f"{song.title} - 3"] = location_id
    location_id += 1


# Each location instance must correctly report the "game" it belongs to
class RGLocation(Location):
    game = "${game}"


def create_regular_locations(world: RGWorld) -> None:
    menu = world.get_region("Menu")

    for song in world.generated_songs:
        location_1 = RGLocation(
            world.player, f"{song} - 1", world.location_name_to_id[f"{song} - 1"], menu
        )
        location_2 = RGLocation(
            world.player, f"{song} - 2", world.location_name_to_id[f"{song} - 2"], menu
        )
        location_3 = RGLocation(
            world.player, f"{song} - 3", world.location_name_to_id[f"{song} - 3"], menu
        )
        
        menu.locations.append(location_1)
        menu.locations.append(location_2)
        menu.locations.append(location_3)
	`;
};
