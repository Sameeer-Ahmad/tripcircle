import type { PlaceKind } from "@/lib/place-kinds";

type SamplePlace = {
  name: string;
  address: string;
  kind: PlaceKind;
  latitude: number;
  longitude: number;
  time: string;
  note: string;
};

export type SampleTrip = {
  id: string;
  name: string;
  about: string;
  cover: string;
  days: { title: string; places: SamplePlace[] }[];
};

export const manaliTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1001",
  name: "Delhi to Manali",
  about:
    "Cedar forests, hot springs and snow you can touch, at the end of a great mountain road. Go from March to June, or in January for fresh snow.",
  cover: "snow",
  days: [
    {
      title: "Drive to the hills",
      places: [
        {
          name: "India Gate",
          address: "New Delhi",
          kind: "sight",
          latitude: 28.6129,
          longitude: 77.2295,
          time: "05:30",
          note: "Delhi's great war memorial, 42 metres high, with the names of more than 13,000 soldiers. At sunrise it's almost empty, and you leave the city before the traffic.",
        },
        {
          name: "Murthal dhabas",
          address: "Murthal, Haryana",
          kind: "food",
          latitude: 29.0396,
          longitude: 77.0895,
          time: "07:00",
          note: "The most famous breakfast stop on this road. Order a stuffed paratha from the clay oven with a big piece of white butter. The dhabas are open day and night.",
        },
        {
          name: "Sundernagar Lake",
          address: "Sundernagar, Himachal Pradesh",
          kind: "nature",
          latitude: 31.5347,
          longitude: 76.8863,
          time: "14:00",
          note: "A wide, calm lake beside the road with hills all around. Stretch your legs and have a tea here, because the mountain curves start after this.",
        },
      ],
    },
    {
      title: "Around Manali",
      places: [
        {
          name: "Hadimba Temple",
          address: "Manali, Himachal Pradesh",
          kind: "temple",
          latitude: 32.2484,
          longitude: 77.181,
          time: "08:00",
          note: "A wooden temple from 1553 with a tall roof in layers, standing between old cedar trees. Go early, when the forest is quiet and there's no queue.",
        },
        {
          name: "Old Manali cafes",
          address: "Old Manali, Himachal Pradesh",
          kind: "food",
          latitude: 32.2529,
          longitude: 77.1772,
          time: "12:30",
          note: "Small cafes with wooden balconies above the river. Try the local trout or a warm apple pie, and sit outside while the sun is on the valley.",
        },
        {
          name: "Mall Road",
          address: "Manali, Himachal Pradesh",
          kind: "shop",
          latitude: 32.2432,
          longitude: 77.1892,
          time: "18:00",
          note: "The main street of Manali, with people and no cars. Come after sunset for hot momos, wool shawls and dry fruit from the hills.",
        },
      ],
    },
    {
      title: "Snow day",
      places: [
        {
          name: "Solang Valley",
          address: "Solang, Himachal Pradesh",
          kind: "snow",
          latitude: 32.3174,
          longitude: 77.156,
          time: "09:00",
          note: "A wide valley under snow peaks. Take the ropeway up for the best view. People ski here in January and February and fly with a paraglider when the weather is clear.",
        },
        {
          name: "Sissu",
          address: "Lahaul, Himachal Pradesh",
          kind: "nature",
          latitude: 32.4739,
          longitude: 77.13,
          time: "14:00",
          note: "You drive through the 9 km Atal Tunnel and come out in another world: bare mountains, a cold river and a high waterfall across the valley. Take warm clothes, even in summer.",
        },
      ],
    },
    {
      title: "Waterfall and hot springs",
      places: [
        {
          name: "Jogini Falls",
          address: "Vashisht, Himachal Pradesh",
          kind: "nature",
          latitude: 32.2752,
          longitude: 77.188,
          time: "09:00",
          note: "A high waterfall in the rocks above Vashisht. The walk takes about one hour and goes past apple trees and through pine forest. Wear good shoes.",
        },
        {
          name: "Vashisht Temple",
          address: "Vashisht, Himachal Pradesh",
          kind: "temple",
          latitude: 32.2656,
          longitude: 77.1878,
          time: "13:00",
          note: "An old temple of stone and carved wood with hot springs inside. After the walk the warm water feels wonderful. Men and women have separate baths. Bring a towel.",
        },
      ],
    },
    {
      title: "Shopping and home",
      places: [
        {
          name: "Akhara Bazaar",
          address: "Kullu, Himachal Pradesh",
          kind: "shop",
          latitude: 31.9643,
          longitude: 77.1152,
          time: "10:00",
          note: "The old market of Kullu, known for warm shawls with bright borders. Ask to see the weaving, and feel the wool before you buy.",
        },
      ],
    },
  ],
};

const keralaTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1005",
  name: "Kerala road trip",
  about:
    "Green tea hills, a slow boat through the backwaters and red cliffs above the sea. Go from October to January, when it's dry and cool.",
  cover: "backwaters",
  days: [
    {
      title: "Old Kochi",
      places: [
        {
          name: "Mattancherry Palace",
          address: "Mattancherry, Kochi",
          kind: "sight",
          latitude: 9.9583,
          longitude: 76.2593,
          time: "14:00",
          note: "The Portuguese built it in the 1500s as a gift for the king of Kochi. Inside, old wall paintings tell the whole Ramayana. It's closed on Fridays.",
        },
        {
          name: "Chinese fishing nets",
          address: "Fort Kochi",
          kind: "sight",
          latitude: 9.9682,
          longitude: 76.2422,
          time: "17:30",
          note: "Huge nets on wooden arms that sink into the sea and come up again, pulled by a few men and heavy stones. They look best at sunset. Have fresh fish cooked at a stall next to them.",
        },
      ],
    },
    {
      title: "Drive to Munnar",
      places: [
        {
          name: "Cheeyappara Waterfalls",
          address: "Idukki, Kerala",
          kind: "nature",
          latitude: 10.0541,
          longitude: 76.8299,
          time: "11:00",
          note: "Water jumps down seven steps of rock right beside the road to Munnar. It's strongest just after the rains. A good stop for tea and fried bananas.",
        },
        {
          name: "Munnar tea gardens",
          address: "Idukki, Kerala",
          kind: "nature",
          latitude: 10.0892,
          longitude: 77.0597,
          time: "15:00",
          note: "Round green hills covered with tea bushes as far as you can see, about 1,500 metres above the sea. Drive slowly, stop often, and visit the tea museum to see how tea is made.",
        },
      ],
    },
    {
      title: "Tea hills",
      places: [
        {
          name: "Top Station",
          address: "Near Munnar, Kerala border",
          kind: "sight",
          latitude: 10.1183,
          longitude: 77.2447,
          time: "07:30",
          note: "A viewpoint 1,700 metres high on the border with Tamil Nadu. You look down into deep green valleys, often with clouds below you. Come early, before the mist closes the view.",
        },
        {
          name: "Mattupetty Dam",
          address: "Munnar, Kerala",
          kind: "nature",
          latitude: 10.1063,
          longitude: 77.1239,
          time: "10:30",
          note: "A quiet lake between tea hills and forest. Take a boat ride and watch the grass on the far side: wild elephants sometimes come there to eat.",
        },
        {
          name: "Eravikulam National Park",
          address: "Rajamala, Munnar",
          kind: "nature",
          latitude: 10.1426,
          longitude: 77.0361,
          time: "14:00",
          note: "Home of the Nilgiri tahr, a rare mountain goat that often walks right past you. Behind it stands Anamudi, the highest peak in South India. Closed in February and March.",
        },
      ],
    },
    {
      title: "On the water",
      places: [
        {
          name: "Alleppey backwaters",
          address: "Punnamada, Alappuzha",
          kind: "nature",
          latitude: 9.5016,
          longitude: 76.3547,
          time: "12:00",
          note: "The heart of Kerala: calm canals, palm trees and small villages at the edge of the water. Rent a houseboat for the afternoon, with lunch cooked on board.",
        },
        {
          name: "Alappuzha Beach",
          address: "Alappuzha, Kerala",
          kind: "beach",
          latitude: 9.493,
          longitude: 76.3177,
          time: "17:30",
          note: "A long, wide beach where the iron legs of an old pier walk out into the sea. Come at sunset, when they turn black against the orange sky.",
        },
      ],
    },
    {
      title: "Palm trees and cliffs",
      places: [
        {
          name: "Marari Beach",
          address: "Mararikulam, Kerala",
          kind: "beach",
          latitude: 9.6025,
          longitude: 76.2999,
          time: "09:00",
          note: "A fishing village with clean sand and palm trees, far quieter than the big beaches. Swim early, before the sun gets strong, then rest in the shade.",
        },
        {
          name: "Varkala Cliff",
          address: "Varkala, Kerala",
          kind: "beach",
          latitude: 8.7361,
          longitude: 76.703,
          time: "16:00",
          note: "Red cliffs that drop down to the sea, with a path of cafes and small shops along the top. Take the steps down for a swim, then watch the sunset from above.",
        },
      ],
    },
  ],
};

const jaipurTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1003",
  name: "Jaipur weekend",
  about:
    "Pink streets, a palace with 953 small windows and a golden fort above a lake. Go from October to March, before the heat comes.",
  cover: "palace",
  days: [
    {
      title: "The old city",
      places: [
        {
          name: "Hawa Mahal",
          address: "Jaipur, Rajasthan",
          kind: "sight",
          latitude: 26.9239,
          longitude: 75.8269,
          time: "08:30",
          note: "The Palace of Winds from 1799 has 953 small windows. Royal women watched the street from here without being seen. The best photos are from the cafes across the road.",
        },
        {
          name: "City Palace",
          address: "Jaipur, Rajasthan",
          kind: "sight",
          latitude: 26.9262,
          longitude: 75.8238,
          time: "10:00",
          note: "The royal family still lives in one part of it. Look for the courtyard with four painted gates, one for each season. The peacock gate is the most beautiful.",
        },
        {
          name: "Jantar Mantar",
          address: "Jaipur, Rajasthan",
          kind: "sight",
          latitude: 26.9247,
          longitude: 75.8245,
          time: "12:00",
          note: "Nineteen giant instruments from 1734 that read the time and the stars from shadows. The stone sundial is the largest in the world. Go with a guide, it makes much more sense.",
        },
        {
          name: "Johari Bazaar",
          address: "Jaipur, Rajasthan",
          kind: "shop",
          latitude: 26.9155,
          longitude: 75.8247,
          time: "17:00",
          note: "The jewellers' street of the pink city. Look for silver, coloured stones and tie-dye cloth, and always bargain. Many shops are closed on Sundays.",
        },
      ],
    },
    {
      title: "Forts and the lake",
      places: [
        {
          name: "Amber Fort",
          address: "Amer, Rajasthan",
          kind: "sight",
          latitude: 26.9855,
          longitude: 75.854,
          time: "08:30",
          note: "A golden fort palace above a lake, begun in 1592. Don't miss the Sheesh Mahal, a hall covered with tiny mirrors. Go when it opens, it gets hot and full.",
        },
        {
          name: "Panna Meena stepwell",
          address: "Amer, Rajasthan",
          kind: "sight",
          latitude: 26.9911,
          longitude: 75.8513,
          time: "11:00",
          note: "A deep, square well with a pattern of crossing steps on every side. You can't walk down, but the view from the edge is one of the best photos of the trip.",
        },
        {
          name: "Jal Mahal",
          address: "Amer Road, Jaipur",
          kind: "nature",
          latitude: 26.9534,
          longitude: 75.8461,
          time: "12:30",
          note: "A palace in the middle of a lake. When the lake is full, four of its five floors are under water. You can't go in, so enjoy it from the walk along the shore.",
        },
        {
          name: "Nahargarh Fort",
          address: "Jaipur, Rajasthan",
          kind: "sight",
          latitude: 26.94,
          longitude: 75.8165,
          time: "17:00",
          note: "The fort on the hill above the city, from 1734. Come an hour before sunset, sit on the old wall and watch the lights of Jaipur come on below you.",
        },
      ],
    },
  ],
};

const rishikeshTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1004",
  name: "Rafting in Rishikesh",
  about:
    "White water by day, fire lamps on the Ganga in the evening. Go from October to May. Rafting stops in the rainy months.",
  cover: "river",
  days: [
    {
      title: "By the river",
      places: [
        {
          name: "Ram Jhula",
          address: "Rishikesh, Uttarakhand",
          kind: "sight",
          latitude: 30.1233,
          longitude: 78.3145,
          time: "11:00",
          note: "The long hanging bridge of Rishikesh, with ashrams, temples and small shops on both sides. It was closed for repair in 2026, so ask first. Boats cross the river too.",
        },
        {
          name: "Triveni Ghat",
          address: "Rishikesh, Uttarakhand",
          kind: "temple",
          latitude: 30.1036,
          longitude: 78.3049,
          time: "18:00",
          note: "Every evening priests lift large fire lamps beside the river while people sing. You can float a small lamp on the water. Come 30 minutes early for a place on the steps.",
        },
      ],
    },
    {
      title: "Rafting day",
      places: [
        {
          name: "Shivpuri",
          address: "Shivpuri, Uttarakhand",
          kind: "nature",
          latitude: 30.1373,
          longitude: 78.3932,
          time: "09:00",
          note: "The start of the most popular rafting trip here: about 16 km of white water down to Rishikesh. You need no experience, a guide is in every boat. Bring dry clothes.",
        },
        {
          name: "Beatles Ashram",
          address: "Rishikesh, Uttarakhand",
          kind: "sight",
          latitude: 30.1126,
          longitude: 78.3122,
          time: "15:30",
          note: "The Beatles stayed here in 1968 and wrote many songs. Today the forest grows into the empty buildings, and artists have painted the walls. You need a ticket.",
        },
      ],
    },
    {
      title: "Waterfall and cafes",
      places: [
        {
          name: "Neer Garh Waterfall",
          address: "Rishikesh, Uttarakhand",
          kind: "nature",
          latitude: 30.1431,
          longitude: 78.3406,
          time: "08:00",
          note: "Clear, cold water falls into green pools in the forest. It's a short climb on an easy path. The upper pool is quieter and good for a dip.",
        },
        {
          name: "Laxman Jhula",
          address: "Rishikesh, Uttarakhand",
          kind: "food",
          latitude: 30.1259,
          longitude: 78.3285,
          time: "12:00",
          note: "The old bridge is closed, but the streets around it have the best cafes in town. Take a table above the river and have a long, slow lunch.",
        },
      ],
    },
  ],
};

export const sampleTrips = [manaliTrip, keralaTrip, jaipurTrip, rishikeshTrip];
