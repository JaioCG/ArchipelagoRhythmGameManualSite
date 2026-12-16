export const regionspy = () => {
	return `
from __future__ import annotations
from typing import TYPE_CHECKING
from BaseClasses import Region
if TYPE_CHECKING:
    from .__init__ import RGWorld


def create_regions(world: RGWorld) -> None:
    menu = Region("Menu", world.player, world.multiworld)
    regions = [menu]
    world.multiworld.regions += regions
	`;
};
