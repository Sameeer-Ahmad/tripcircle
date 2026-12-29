import type { SampleTrip } from "@/features/public-trips/sample-trips";

const goaTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1002",
  name: "Goa with friends",
  about:
    "Lively beaches in the north, old Portuguese streets in the middle and quiet sand in the south. Go from November to February.",
  cover: "beach",
  days: [
    {
      title: "First swim",
      places: [
        {
          name: "Baga Beach",
          address: "North Goa",
          kind: "beach",
          latitude: 15.5574,
          longitude: 73.751,
          time: "11:00",
          note: "The liveliest beach in Goa, full of music, beach cafes and water sports. Try parasailing before lunch, then have seafood with your feet in the sand.",
        },
        {
          name: "Fort Aguada",
          address: "Candolim, Goa",
          kind: "sight",
          latitude: 15.4924,
          longitude: 73.7736,
          time: "17:00",
          note: "A Portuguese fort from 1612 at the edge of the sea, with an old lighthouse. Walk along the thick red walls and stay for the sunset.",
        },
      ],
    },
    {
      title: "Cliffs and sunset",
      places: [
        {
          name: "Anjuna Beach",
          address: "Anjuna, Goa",
          kind: "beach",
          latitude: 15.5761,
          longitude: 73.7402,
          time: "10:00",
          note: "Black rocks, palm trees and old hippie cafes. At low tide small pools form between the rocks. On Wednesdays there's a big flea market, except in the rainy months.",
        },
        {
          name: "Chapora Fort",
          address: "Chapora, Goa",
          kind: "sight",
          latitude: 15.606,
          longitude: 73.7353,
          time: "17:00",
          note: "An old fort on a hill, known from the film Dil Chahta Hai. Not much of it is left, but the view over the beach and the river is one of the best in Goa. The walk up is short and steep.",
        },
      ],
    },
    {
      title: "Old Goa and Panjim",
      places: [
        {
          name: "Basilica of Bom Jesus",
          address: "Old Goa",
          kind: "temple",
          latitude: 15.5007,
          longitude: 73.9117,
          time: "10:00",
          note: "A church from 1605 and a World Heritage site. It keeps the body of St Francis Xavier in a silver casket. Look at the golden altar, and cover your shoulders and knees.",
        },
        {
          name: "Fontainhas",
          address: "Panjim, Goa",
          kind: "sight",
          latitude: 15.4967,
          longitude: 73.8311,
          time: "13:00",
          note: "The old Portuguese quarter of Panjim: narrow streets with yellow, blue and red houses, small galleries and bakeries. Walk, and be quiet, because families live here.",
        },
        {
          name: "Dona Paula",
          address: "Panjim, Goa",
          kind: "sight",
          latitude: 15.4582,
          longitude: 73.8039,
          time: "17:30",
          note: "A viewpoint where two rivers, the Mandovi and the Zuari, meet the sea. Come for the last light, buy a snack and watch the boats.",
        },
      ],
    },
    {
      title: "The quiet south",
      places: [
        {
          name: "Cabo de Rama",
          address: "Canacona, Goa",
          kind: "sight",
          latitude: 15.0886,
          longitude: 73.9216,
          time: "11:00",
          note: "A wild, quiet fort on a cliff in the south. The story says that Lord Rama rested here. Walk to the edge for a view of the whole coast. Bring water, there's little shade.",
        },
        {
          name: "Palolem Beach",
          address: "Canacona, Goa",
          kind: "beach",
          latitude: 15.0093,
          longitude: 74.0242,
          time: "14:00",
          note: "A half moon of soft sand with palm trees and wooden huts. The water is calm, good for a long swim or a kayak. Early boats go out to look for dolphins.",
        },
      ],
    },
  ],
};

const hampiTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1006",
  name: "Old stones of Hampi",
  about:
    "A ruined royal city between giant boulders, with a stone chariot and golden sunsets. Go from October to February.",
  cover: "hampi",
  days: [
    {
      title: "Temples by the river",
      places: [
        {
          name: "Virupaksha Temple",
          address: "Hampi, Karnataka",
          kind: "temple",
          latitude: 15.3352,
          longitude: 76.4587,
          time: "08:30",
          note: "People have prayed here for more than a thousand years. Its tower is about 50 metres high. Look for the dark room where the tower appears upside down on the wall.",
        },
        {
          name: "Vijaya Vittala Temple",
          address: "Hampi, Karnataka",
          kind: "temple",
          latitude: 15.3423,
          longitude: 76.4757,
          time: "11:00",
          note: "The stone chariot in this courtyard is printed on the 50 rupee note. The pillars of the hall sound like music, but please don't knock on them. Small electric cars bring you here.",
        },
        {
          name: "Matanga Hill",
          address: "Hampi, Karnataka",
          kind: "nature",
          latitude: 15.3316,
          longitude: 76.4684,
          time: "17:00",
          note: "The highest point in Hampi. Climb for about 30 minutes and see temples, boulders and banana fields turn gold at sunset. Bring a torch for the way down.",
        },
      ],
    },
    {
      title: "Where the kings lived",
      places: [
        {
          name: "Hazara Rama Temple",
          address: "Hampi, Karnataka",
          kind: "temple",
          latitude: 15.3178,
          longitude: 76.4689,
          time: "09:00",
          note: "The private temple of the kings. The whole Ramayana is cut into its walls, picture after picture, like a comic in stone. Walk around it slowly.",
        },
        {
          name: "Lotus Mahal",
          address: "Hampi, Karnataka",
          kind: "sight",
          latitude: 15.3203,
          longitude: 76.4713,
          time: "10:30",
          note: "A cool summer house for the royal women, with arches like an open lotus flower. It's one of the few buildings that survived when the city fell in 1565.",
        },
        {
          name: "Elephant Stables",
          address: "Hampi, Karnataka",
          kind: "sight",
          latitude: 15.3211,
          longitude: 76.4728,
          time: "11:30",
          note: "Eleven big rooms in a row, each with its own dome, made for the royal elephants. Stand inside one to feel how large it is.",
        },
      ],
    },
    {
      title: "Across the river",
      places: [
        {
          name: "Anegundi",
          address: "Koppal, Karnataka",
          kind: "sight",
          latitude: 15.3511,
          longitude: 76.4921,
          time: "09:00",
          note: "A village older than Hampi, across the river. See rice fields, the old fort gate and people who make bags from banana plants. Ask for a ride in a round coracle boat.",
        },
        {
          name: "Tungabhadra Dam",
          address: "Hosapete, Karnataka",
          kind: "nature",
          latitude: 15.2636,
          longitude: 76.3337,
          time: "16:00",
          note: "One of the largest stone dams in India, with a lake that looks like the sea. Walk through the gardens late in the afternoon. After good rains, water pours through the gates.",
        },
      ],
    },
  ],
};

const mysoreTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1007",
  name: "Mysore and Coorg",
  about:
    "A palace lit by thousands of lamps, then coffee hills, a waterfall and a golden monastery. Go from October to March.",
  cover: "mysore",
  days: [
    {
      title: "The city of the palace",
      places: [
        {
          name: "Mysore Palace",
          address: "Mysuru, Karnataka",
          kind: "sight",
          latitude: 12.3052,
          longitude: 76.6554,
          time: "10:00",
          note: "The home of the Wadiyar kings, with a hall of coloured glass and carved silver doors. On Sundays and public holidays nearly 100,000 bulbs light it up at 7 in the evening.",
        },
        {
          name: "Devaraja Market",
          address: "Mysuru, Karnataka",
          kind: "shop",
          latitude: 12.311,
          longitude: 76.652,
          time: "16:00",
          note: "More than a hundred years old and full of colour: hills of kumkum powder, jasmine, spices and sandalwood soap. Come in the afternoon, when it's busiest.",
        },
      ],
    },
    {
      title: "Temple and gardens",
      places: [
        {
          name: "Chamundeshwari Temple",
          address: "Chamundi Hills, Mysuru",
          kind: "temple",
          latitude: 12.2725,
          longitude: 76.6706,
          time: "08:00",
          note: "A temple on a hill about 1,000 metres high. Go early and see the city wake up below you. On the way down, stop at the giant bull cut from one black rock.",
        },
        {
          name: "Brindavan Gardens",
          address: "Mandya, Karnataka",
          kind: "nature",
          latitude: 12.4208,
          longitude: 76.5741,
          time: "17:00",
          note: "Long gardens with fountains below a big dam. Come before sunset and wait: after dark the fountains dance to music and coloured light.",
        },
      ],
    },
    {
      title: "Into the hills",
      places: [
        {
          name: "Dubare Elephant Camp",
          address: "Kushalnagar, Karnataka",
          kind: "nature",
          latitude: 12.371,
          longitude: 75.9052,
          time: "09:30",
          note: "A forest camp on the river Kaveri where you can see elephants with their keepers. Go in the morning. The rules for visitors change often, so check the times before you drive.",
        },
        {
          name: "Namdroling Monastery",
          address: "Bylakuppe, Karnataka",
          kind: "temple",
          latitude: 12.4312,
          longitude: 75.967,
          time: "13:00",
          note: "Thousands of Tibetan monks live and study here. In the Golden Temple, three gold statues as high as a house look down at you. If you hear drums, go in quietly: it's prayer time.",
        },
        {
          name: "Raja's Seat",
          address: "Madikeri, Karnataka",
          kind: "nature",
          latitude: 12.4144,
          longitude: 75.7369,
          time: "17:30",
          note: "A garden on a hill where the kings of Coorg came to watch the sunset. The hills turn blue one behind the other. Come early for a good place.",
        },
      ],
    },
    {
      title: "Waterfall and river",
      places: [
        {
          name: "Abbey Falls",
          address: "Madikeri, Karnataka",
          kind: "nature",
          latitude: 12.4592,
          longitude: 75.7197,
          time: "08:30",
          note: "A short walk between coffee and pepper plants brings you to a loud, white waterfall. It's biggest from July to October. Watch your step, the path gets wet.",
        },
        {
          name: "Talakaveri",
          address: "Kodagu, Karnataka",
          kind: "temple",
          latitude: 12.3855,
          longitude: 75.4914,
          time: "12:00",
          note: "The river Kaveri starts here, in a small pool beside a temple 1,276 metres up. You look over green hills all the way to Kerala. It's often windy, so take a jacket.",
        },
      ],
    },
  ],
};

const coastTrip: SampleTrip = {
  id: "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1008",
  name: "Chennai to Pondicherry",
  about:
    "Temples cut from single rocks, sea wind all the way and a French town at the end. Go from December to March, after the rains.",
  cover: "shore-temple",
  days: [
    {
      title: "Chennai",
      places: [
        {
          name: "Kapaleeshwarar Temple",
          address: "Mylapore, Chennai",
          kind: "temple",
          latitude: 13.0337,
          longitude: 80.2699,
          time: "08:00",
          note: "One of Chennai's best loved temples, with a 37 metre tower full of painted gods. Go early, when the flower sellers are busy. It's closed from noon to four.",
        },
        {
          name: "Marina Beach",
          address: "Chennai, Tamil Nadu",
          kind: "beach",
          latitude: 13.0542,
          longitude: 80.2837,
          time: "17:00",
          note: "Six kilometres of wide sand in the middle of the city. Come in the evening for hot snacks, kites and sea wind. The water is dangerous here, so don't swim.",
        },
      ],
    },
    {
      title: "Down the coast",
      places: [
        {
          name: "Pancha Rathas",
          address: "Mahabalipuram, Tamil Nadu",
          kind: "sight",
          latitude: 12.6088,
          longitude: 80.1896,
          time: "10:00",
          note: "Five small temples, each cut from the rock in one piece 1,300 years ago. Next to them stand a stone elephant and a lion. Go before noon, there's little shade.",
        },
        {
          name: "Arjuna's Penance",
          address: "Mahabalipuram, Tamil Nadu",
          kind: "sight",
          latitude: 12.6179,
          longitude: 80.1927,
          time: "11:30",
          note: "One of the largest rock carvings in the world: 29 metres wide, with more than a hundred gods, people and animals. Find the cat that pretends to pray.",
        },
        {
          name: "Shore Temple",
          address: "Mahabalipuram, Tamil Nadu",
          kind: "temple",
          latitude: 12.6164,
          longitude: 80.1986,
          time: "16:00",
          note: "The sea wind has blown at this temple for 1,300 years. It's one of the oldest stone temples in the south and a World Heritage site. Most beautiful late in the day.",
        },
      ],
    },
    {
      title: "Pondicherry",
      places: [
        {
          name: "Sacred Heart Basilica",
          address: "Puducherry",
          kind: "temple",
          latitude: 11.9263,
          longitude: 79.827,
          time: "09:00",
          note: "A red and white church with tall towers and coloured windows. Go when the sun is out, then the whole room fills with coloured light. Dress simply and keep quiet.",
        },
        {
          name: "Matrimandir",
          address: "Auroville",
          kind: "sight",
          latitude: 12.0072,
          longitude: 79.8107,
          time: "11:00",
          note: "A huge golden ball in a quiet garden, a place to sit in silence. Get a free pass at the visitors' centre to see it from outside. To go inside, book some days before.",
        },
        {
          name: "Promenade Beach",
          address: "Puducherry",
          kind: "beach",
          latitude: 11.9325,
          longitude: 79.8358,
          time: "18:00",
          note: "The sea road of the old French town. In the evening no cars are allowed, so everyone comes for a walk. Stay for the wind, the lights and an ice cream.",
        },
      ],
    },
  ],
};

export const moreTrips = [goaTrip, hampiTrip, mysoreTrip, coastTrip];
