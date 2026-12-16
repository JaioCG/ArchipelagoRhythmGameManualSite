export const archipelagojson = (game, version) => {
	return `
{
	"game": "${game}",
	"world_version": "${version}",
	"authors": ["Jaio"],
	"minimum_ap_version": "0.6.8",
	"compatible_version": 7,
	"version": 7
}	
	`;
};
