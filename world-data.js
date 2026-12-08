'use strict';

// Doors and actors use normalized painting coordinates. Scroll bounds are in stage widths.
const porchDetails = {
  roofs:[
    ['porch',[[.705,.354],[.756,.3],[.86,.215],[.998,.102]]],
    ['reader',[[.493,.638],[.565,.564],[.595,.624]]]
  ]
};
const laneDetails = {
  roofs:[
    ['bakery',[[.018,.414],[.13,.273],[.238,.128],[.322,.473]]],
    ['family',[[.628,.39],[.776,.038],[.947,.274]]]
  ]
};
const districts = [
  {id:'orchard', name:'Orchard Lane', art:'world-orchard', width:1.688, start:1.61,
    doors:[['birthday',.167,.47],['railway',.4,.46],['garland',.625,.47],['paper',.855,.46]],
    roofs:[
      ['birthday',[[.027,.38],[.145,.15],[.229,.41]]],
      ['railway',[[.263,.43],[.379,.194],[.454,.44]]],
      ['garland',[[.529,.419],[.623,.213],[.705,.407]]],
      ['paper',[[.747,.369],[.869,.23],[.934,.436]]]
    ]},
  {id:'ridge', name:'Lantern Ridge', art:'world-ridge', width:1.688, start:3.22,
    doors:[['piano',.226,.45],['games',.493,.46],['sled',.894,.44]],
    roofs:[
      ['piano',[[.046,.379],[.192,.145],[.271,.39]]],
      ['games',[[.334,.402],[.489,.145],[.607,.421]]],
      ['sled',[[.755,.394],[.842,.145],[.952,.334]]]
    ]},
  {id:'market', name:'Market Street', art:'world-market', width:1.688, start:4.83,
    doors:[['manga',.177,.42],['books',.417,.4],['ramen',.65,.45],['mittens',.909,.41]],
    roofs:[
      ['manga',[[.023,.276],[.145,.099],[.25,.316]]],
      ['books',[[.27,.321],[.373,.079],[.49,.318]]],
      ['ramen',[[.507,.32],[.632,.118],[.734,.305]]],
      ['mittens',[[.754,.337],[.87,.094],[.991,.293]]]
    ]},
  {id:'station', name:'Station Road', art:'world-station', width:1.18, start:6.45, doors:[],
    roofs:[
      ['station-office',[[.057,.377],[.21,.264],[.259,.431]]],
      ['station-lodge',[[.729,.498],[.748,.452],[.803,.464]]],
      ['station-house',[[.809,.414],[.885,.215],[.982,.319]]]
    ]},
  {id:'grandpa', name:'Grandpa’s cabin', art:'world-grandpa', width:1.16, start:7.55,
    doors:[['grandpa',.646,.392]],
    roofs:[['grandpa',[[.397,.414],[.592,.027],[.63,.033],[.884,.423]]]]}
];
const stationDistrict = districts.find(district => district.id === 'station');
const finalDistrict = districts.at(-1);
const villageEnd = finalDistrict.start + finalDistrict.width - .06;

const worldRooms = {
  birthday: ['Candle House', 'A family brings a lit birthday cake to the table', 'orchard'],
  railway: ['The Yellow Door', 'Two children reach down to guide a wooden train', 'orchard'],
  garland: ['Orange & Pine', 'A grandmother and child reach up to hang an orange garland', 'orchard'],
  paper: ['The Blue Star', 'A father helps his child fold a paper star by the window', 'orchard'],
  piano: ['Piano House', 'A family keeps time around an upright piano', 'ridge'],
  games: ['The Burgundy Door', 'A family passes a game piece across the table', 'ridge'],
  sled: ['The Sled House', 'Grandfather and grandson work on a small sled', 'ridge'],
  manga: ['Manga Lantern', 'A reader browses an illustrated book beside the shopkeeper', 'market'],
  books: ['Second Edition', 'Readers settle among shelves of second-hand books', 'market'],
  ramen: ['Broth & Steam', 'The ramen cook works a ladle above two hot bowls', 'market'],
  mittens: ['The Mitten Shop', 'An older knitter helps a customer try on a mitten', 'market'],
  grandpa: ['Grandpa’s cabin', 'Grandpa takes a quiet tea break by the fire', 'grandpa']
};

const knownMap = [
  ['Grandma’s porch','home',0], ['Reading cottage','reader',0],
  ['Family chalet','family',.65], ['Bakery','bakery',1.42],
  ...districts.flatMap(district => district === stationDistrict
    ? [[stationDistrict.name,'station',stationDistrict.start + stationDistrict.width / 2 + .44]]
    : district.doors.map(([key, at]) => [worldRooms[key][0], key,
      key === 'grandpa' ? villageEnd - .045 : district.start + district.width * (1 - at) + .44]))
];

function renderWorldMap() {
  const routePercent = clamp(villagePosition / villageEnd * 100,1,99);
  return '<div class="world-map" aria-label="Winter village map">' +
    '<div class="map-route" style="--route-position:' + routePercent + '%"><span>Porch</span><span>Orchard</span><span>Ridge</span><span>Market</span><span>Station</span><span>Cabin</span></div>' +
    '<p class="panel-copy">Station Road trains start crossing at :00 and :30 on your local clock.</p>' +
    '<div class="map-places">' + knownMap.map(([label,key]) =>
      '<button type="button" data-map-stop="' + key + '">' + label + '</button>'
    ).join('') + '</div></div>';
}
