// Official Alaska seat holders as of December 8, 2026
// Sources:
// - Alaska Legislature (34th Legislature, 2025-2026): https://www.akleg.gov/
// - Municipality of Anchorage Assembly: https://www.muni.org/departments/assembly/members_leadership/index.php
// - Matanuska-Susitna Borough Assembly: https://www.matsugov.us/assembly
// - Office of the Governor: https://gov.alaska.gov/
// - U.S. Senate & U.S. House: https://www.senate.gov/ & https://www.house.gov/

export const AS_OF = "2026-12-08";
export const AS_OF_LABEL = "December 8, 2026";

export const SOURCES = [
  { label: "Alaska Legislature (akleg.gov)", url: "https://www.akleg.gov/" },
  { label: "Alaska Division of Elections", url: "https://www.elections.alaska.gov/" },
  { label: "Municipality of Anchorage Assembly", url: "https://www.muni.org/departments/assembly/members_leadership/index.php" },
  { label: "Mat-Su Borough Assembly", url: "https://www.matsugov.us/assembly" },
  { label: "Office of the Governor", url: "https://gov.alaska.gov/" }
];

export const STATEWIDE = {
  usHouse: {
    office: "U.S. House of Representatives",
    district: "Alaska At-Large",
    members: [
      {
        name: "Nick Begich",
        party: "Republican",
        phone: "907-921-6575",
        dcPhone: "202-225-5765",
        contactUrl: "https://begich.house.gov/contact",
        url: "https://begich.house.gov"
      }
    ]
  },
  usSenate: {
    office: "U.S. Senate",
    district: "Alaska (Statewide)",
    members: [
      {
        name: "Lisa Murkowski",
        party: "Republican",
        phone: "907-271-3735",
        dcPhone: "202-224-6665",
        contactUrl: "https://www.murkowski.senate.gov/contact",
        url: "https://www.murkowski.senate.gov"
      },
      {
        name: "Dan Sullivan",
        party: "Republican",
        phone: "907-271-5915",
        dcPhone: "202-224-3004",
        contactUrl: "https://www.sullivan.senate.gov/contact",
        url: "https://www.sullivan.senate.gov",
        note: "Term ends Jan 3, 2027 (Senator-elect Mary Peltola, D, takes office Jan 3, 2027)."
      }
    ]
  },
  governor: {
    office: "Governor of Alaska",
    district: "Statewide",
    members: [
      {
        name: "Jonathan Kreiss-Tomkins",
        party: "Democrat",
        phone: "907-465-3500",
        districtPhone: "907-269-7450",
        contactUrl: "https://gov.alaska.gov/contact/",
        url: "https://gov.alaska.gov",
        note: "Inaugurated Dec 7, 2026."
      }
    ]
  }
};

export const AK_HOUSE = {
  "1": {
    "district": 1,
    "area": "Ketchikan/Wrangell/Metlakatla",
    "senate": "A",
    "name": "Jeremy Bynum",
    "party": "Republican",
    "email": "Representative.Jeremy.Bynum@akleg.gov",
    "phone": "907-465-3824",
    "districtPhone": "907-228-2286",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=byn"
  },
  "2": {
    "district": 2,
    "area": "Sitka/Petersburg/Yakutat",
    "senate": "A",
    "name": "Rebecca Himschoot",
    "party": "Nonpartisan / Undeclared",
    "email": "Representative.Rebecca.Himschoot@akleg.gov",
    "phone": "907-465-3732",
    "districtPhone": "907-747-4665",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=hms"
  },
  "3": {
    "district": 3,
    "area": "Mendenhall Valley/Haines/Skagway/Gustavus",
    "senate": "B",
    "name": "Andi Story",
    "party": "Democrat",
    "email": "Representative.Andi.Story@akleg.gov",
    "phone": "907-465-3744",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=sto"
  },
  "4": {
    "district": 4,
    "area": "Downtown Juneau/Douglas/Juneau Airport",
    "senate": "B",
    "name": "Sara Hannan",
    "party": "Democrat",
    "email": "Representative.Sara.Hannan@akleg.gov",
    "phone": "907-465-4766",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=hnn"
  },
  "5": {
    "district": 5,
    "area": "Kodiak/Seward/Cordova",
    "senate": "C",
    "name": "Louise Stutes",
    "party": "Republican",
    "email": "Representative.Louise.Stutes@akleg.gov",
    "phone": "907-465-2487",
    "districtPhone": "907-486-8872",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=sts"
  },
  "6": {
    "district": 6,
    "area": "Kachemak Bay/Ninilchik/Kasilof",
    "senate": "C",
    "name": "Sarah Vance",
    "party": "Republican",
    "email": "Representative.Sarah.Vance@akleg.gov",
    "phone": "907-465-2689",
    "districtPhone": "907-235-2921",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=van"
  },
  "7": {
    "district": 7,
    "area": "Kenai/Soldotna",
    "senate": "D",
    "name": "Justin Ruffridge",
    "party": "Republican",
    "email": "Representative.Justin.Ruffridge@akleg.gov",
    "phone": "907-465-2693",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=ruf"
  },
  "8": {
    "district": 8,
    "area": "Northern Kenai Peninsula",
    "senate": "D",
    "name": "Bill Elam",
    "party": "Republican",
    "email": "Representative.Bill.Elam@akleg.gov",
    "phone": "907-465-3779",
    "districtPhone": "907-283-7223",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=ela"
  },
  "9": {
    "district": 9,
    "area": "South Anchorage/Turnagain Arm/Whittier",
    "senate": "E",
    "name": "Ky Holland",
    "party": "Nonpartisan / Undeclared",
    "email": "Representative.Ky.Holland@akleg.gov",
    "phone": "907-465-4945",
    "districtPhone": "907-269-0199",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=hla"
  },
  "10": {
    "district": 10,
    "area": "Oceanview/Klatt",
    "senate": "E",
    "name": "Chuck Kopp",
    "party": "Republican",
    "email": "Representative.Chuck.Kopp@akleg.gov",
    "phone": "907-465-3892",
    "districtPhone": "907-269-0108",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=kop"
  },
  "11": {
    "district": 11,
    "area": "Lower Hillside",
    "senate": "F",
    "name": "Julie Coulombe",
    "party": "Republican",
    "email": "Representative.Julie.Coulombe@akleg.gov",
    "phone": "907-465-3879",
    "districtPhone": "907-269-0222",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=cou"
  },
  "12": {
    "district": 12,
    "area": "Far North Bicentennial Park",
    "senate": "F",
    "name": "Calvin Schrage",
    "party": "Nonpartisan / Undeclared",
    "email": "Representative.Calvin.Schrage@akleg.gov",
    "phone": "907-465-4931",
    "districtPhone": "907-269-0205",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=scg"
  },
  "13": {
    "district": 13,
    "area": "Campbell",
    "senate": "G",
    "name": "Andy Josephson",
    "party": "Democrat",
    "email": "Representative.Andy.Josephson@akleg.gov",
    "phone": "907-465-4939",
    "districtPhone": "907-269-0265",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=jos"
  },
  "14": {
    "district": 14,
    "area": "Spenard",
    "senate": "G",
    "name": "Alyse Galvin",
    "party": "Nonpartisan / Undeclared",
    "email": "Representative.Alyse.Galvin@akleg.gov",
    "phone": "907-465-3875",
    "districtPhone": "907-269-0190",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=gal"
  },
  "15": {
    "district": 15,
    "area": "Sand Lake/Campbell Lake",
    "senate": "H",
    "name": "Mia Costello",
    "party": "Republican",
    "email": "Representative.Mia.Costello@akleg.gov",
    "phone": "907-465-4993",
    "districtPhone": "907-269-0200",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=cos"
  },
  "16": {
    "district": 16,
    "area": "Anchorage Airport",
    "senate": "H",
    "name": "Carolyn Hall",
    "party": "Democrat",
    "email": "Representative.Carolyn.Hall@akleg.gov",
    "phone": "907-465-4968",
    "districtPhone": "907-269-0117",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=hll"
  },
  "17": {
    "district": 17,
    "area": "Downtown Anchorage",
    "senate": "I",
    "name": "Zack Fields",
    "party": "Democrat",
    "email": "Representative.Zack.Fields@akleg.gov",
    "phone": "907-465-2647",
    "districtPhone": "907-269-0106",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=fie"
  },
  "18": {
    "district": 18,
    "area": "Government Hill/JBER/Northeast Anchorage",
    "senate": "I",
    "name": "David D. Nelson",
    "party": "Republican",
    "email": "Representative.David.D.Nelson@akleg.gov",
    "phone": "907-465-4998",
    "districtPhone": "907-269-0216",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=ned"
  },
  "19": {
    "district": 19,
    "area": "Mountainview/Airport Heights",
    "senate": "J",
    "name": "Genevieve Mina",
    "party": "Democrat",
    "email": "Representative.Genevieve.Mina@akleg.gov",
    "phone": "907-465-3424",
    "districtPhone": "907-269-0144",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=mna"
  },
  "20": {
    "district": 20,
    "area": "U-Med",
    "senate": "J",
    "name": "Andrew Gray",
    "party": "Democrat",
    "email": "Representative.Andrew.Gray@akleg.gov",
    "phone": "907-465-4940",
    "districtPhone": "907-269-0123",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=gry"
  },
  "21": {
    "district": 21,
    "area": "South Muldoon",
    "senate": "K",
    "name": "Donna Mears",
    "party": "Democrat",
    "email": "Representative.Donna.Mears@akleg.gov",
    "phone": "907-465-3438",
    "districtPhone": "907-269-0100",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=mea"
  },
  "22": {
    "district": 22,
    "area": "North Muldoon",
    "senate": "K",
    "name": "Ted Eischeid",
    "party": "Democrat",
    "email": "Representative.Ted.Eischeid@akleg.gov",
    "phone": "907-465-2095",
    "districtPhone": "907-269-0240",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=eis"
  },
  "23": {
    "district": 23,
    "area": "Eagle River Valley",
    "senate": "L",
    "name": "Jamie Allard",
    "party": "Republican",
    "email": "Representative.Jamie.Allard@akleg.gov",
    "phone": "907-465-2995",
    "districtPhone": "907-269-0250",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=alr"
  },
  "24": {
    "district": 24,
    "area": "North Eagle River/Chugiak",
    "senate": "L",
    "name": "Dan Saddler",
    "party": "Republican",
    "email": "Representative.Dan.Saddler@akleg.gov",
    "phone": "907-465-3783",
    "districtPhone": "907-334-2630",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=sad"
  },
  "25": {
    "district": 25,
    "area": "Palmer/Butte",
    "senate": "M",
    "name": "DeLena Johnson",
    "party": "Republican",
    "email": "Representative.DeLena.Johnson@akleg.gov",
    "phone": "907-465-4958",
    "districtPhone": "907-376-4958",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=jhs"
  },
  "26": {
    "district": 26,
    "area": "Goose Bay/Gateway",
    "senate": "M",
    "name": "Steve St. Clair",
    "party": "Republican",
    "email": "Representative.Steve.St..Clair@akleg.gov",
    "phone": "907-465-3743",
    "districtPhone": "907-376-3725",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=stc"
  },
  "27": {
    "district": 27,
    "area": "Wasilla/Meadow Lakes",
    "senate": "N",
    "name": "Jubilee Underwood",
    "party": "Republican",
    "email": "Representative.Jubilee.Underwood@akleg.gov",
    "phone": "907-465-2186",
    "districtPhone": "907-373-1842",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=und"
  },
  "28": {
    "district": 28,
    "area": "Tanaina/Lakes",
    "senate": "N",
    "name": "Elexie Moore",
    "party": "Republican",
    "email": "Representative.Elexie.Moore@akleg.gov",
    "phone": "907-465-4833",
    "districtPhone": "907-373-6285",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=moo"
  },
  "29": {
    "district": 29,
    "area": "Eastern Mat-Su/Valdez",
    "senate": "O",
    "name": "Garret G. Nelson",
    "party": "Republican",
    "email": "Representative.Garret.G.Nelson@akleg.gov",
    "phone": "907-465-6600",
    "districtPhone": "907-376-3370",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=neg"
  },
  "30": {
    "district": 30,
    "area": "Houston/Big Lake/Parks Highway",
    "senate": "O",
    "name": "Kevin McCabe",
    "party": "Republican",
    "email": "Representative.Kevin.McCabe@akleg.gov",
    "phone": "907-465-2679",
    "districtPhone": "907-376-2679",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=mca"
  },
  "31": {
    "district": 31,
    "area": "Downtown Fairbanks",
    "senate": "P",
    "name": "Maxine Dibert",
    "party": "Democrat",
    "email": "Representative.Maxine.Dibert@akleg.gov",
    "phone": "907-465-2138",
    "districtPhone": "907-451-4347",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=dib"
  },
  "32": {
    "district": 32,
    "area": "East Fairbanks/Fort Wainwright",
    "senate": "P",
    "name": "Will Stapp",
    "party": "Republican",
    "email": "Representative.Will.Stapp@akleg.gov",
    "phone": "907-465-3004",
    "districtPhone": "907-452-1088",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=spp"
  },
  "33": {
    "district": 33,
    "area": "North Pole/Badger",
    "senate": "Q",
    "name": "Mike Prax",
    "party": "Republican",
    "email": "Representative.Mike.Prax@akleg.gov",
    "phone": "907-465-4797",
    "districtPhone": "907-451-2723",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=pra"
  },
  "34": {
    "district": 34,
    "area": "Steele Creek/Two Rivers/Eielson/Salcha",
    "senate": "Q",
    "name": "Frank Tomaszewski",
    "party": "Republican",
    "email": "Representative.Frank.Tomaszewski@akleg.gov",
    "phone": "907-465-4457",
    "districtPhone": "907-456-8172",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=tmz"
  },
  "35": {
    "district": 35,
    "area": "College/Ester/Chena Ridge",
    "senate": "R",
    "name": "Ashley Carrick",
    "party": "Democrat",
    "email": "Representative.Ashley.Carrick@akleg.gov",
    "phone": "907-465-4976",
    "districtPhone": "907-452-6084",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=cai"
  },
  "36": {
    "district": 36,
    "area": "Copper River Basin/Delta/Tok/Yukon Drainage",
    "senate": "R",
    "name": "Rebecca Schwanke",
    "party": "Republican",
    "email": "Representative.Rebecca.Schwanke@akleg.gov",
    "phone": "907-465-2327",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=scw"
  },
  "37": {
    "district": 37,
    "area": "Bristol Bay/Aleutians/Kuspuk",
    "senate": "S",
    "name": "Bryce Edgmon",
    "party": "Nonpartisan / Undeclared",
    "email": "Representative.Bryce.Edgmon@akleg.gov",
    "phone": "907-465-4451",
    "districtPhone": "907-269-0275",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=edg"
  },
  "38": {
    "district": 38,
    "area": "Lower Kuskokwim",
    "senate": "S",
    "name": "Nellie Unangiq Jimmie",
    "party": "Democrat",
    "email": "Representative.Nellie.Unangiq.Jimmie@akleg.gov",
    "phone": "907-465-4942",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=jim"
  },
  "39": {
    "district": 39,
    "area": "Bering Straits/Yukon Delta",
    "senate": "T",
    "name": "Neal Foster",
    "party": "Democrat",
    "email": "Representative.Neal.Foster@akleg.gov",
    "phone": "907-465-3789",
    "districtPhone": "907-443-5036",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=fon"
  },
  "40": {
    "district": 40,
    "area": "Arctic",
    "senate": "T",
    "name": "Robyn Niayuq Frier",
    "party": "Democrat",
    "phone": "907-465-3473",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=bur"
  }
};

export const AK_SENATE = {
  "A": {
    "district": "A",
    "name": "Bert Stedman",
    "party": "Republican",
    "email": "Senator.Bert.Stedman@akleg.gov",
    "phone": "907-465-3873",
    "districtPhone": "907-225-8088",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=smn"
  },
  "B": {
    "district": "B",
    "name": "Jesse Kiehl",
    "party": "Democrat",
    "email": "Senator.Jesse.Kiehl@akleg.gov",
    "phone": "907-465-4947",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=kie"
  },
  "C": {
    "district": "C",
    "name": "Gary Stevens",
    "party": "Republican",
    "email": "Senator.Gary.Stevens@akleg.gov",
    "phone": "907-465-4925",
    "districtPhone": "907-486-4925",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=stg"
  },
  "D": {
    "district": "D",
    "name": "Jesse Bjorkman",
    "party": "Republican",
    "email": "Senator.Jesse.Bjorkman@akleg.gov",
    "phone": "907-465-2828",
    "districtPhone": "907-283-7996",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=bjk"
  },
  "E": {
    "district": "E",
    "name": "Cathy Giessel",
    "party": "Republican",
    "email": "Senator.Cathy.Giessel@akleg.gov",
    "phone": "907-465-4843",
    "districtPhone": "907-269-0181",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=gie"
  },
  "F": {
    "district": "F",
    "name": "James Kaufman",
    "party": "Republican",
    "email": "Senator.James.Kaufman@akleg.gov",
    "phone": "907-465-4949",
    "districtPhone": "907-269-0244",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=kau"
  },
  "G": {
    "district": "G",
    "name": "Elvi Gray-Jackson",
    "party": "Democrat",
    "email": "Senator.Elvi.Gray-Jackson@akleg.gov",
    "phone": "907-465-4930",
    "districtPhone": "907-269-0174",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=gra"
  },
  "H": {
    "district": "H",
    "name": "Matt Claman",
    "party": "Democrat",
    "email": "Senator.Matt.Claman@akleg.gov",
    "phone": "907-465-4919",
    "districtPhone": "907-269-0130",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=cla"
  },
  "I": {
    "district": "I",
    "name": "Löki Tobin",
    "party": "Democrat",
    "email": "Senator.Loki.Tobin@akleg.gov",
    "phone": "907-465-3704",
    "districtPhone": "907-269-0169",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=tob"
  },
  "J": {
    "district": "J",
    "name": "Forrest Dunbar",
    "party": "Democrat",
    "email": "Senator.Forrest.Dunbar@akleg.gov",
    "phone": "907-465-6944",
    "districtPhone": "907-269-0246",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=dnb"
  },
  "K": {
    "district": "K",
    "name": "Bill Wielechowski",
    "party": "Democrat",
    "email": "Senator.Bill.Wielechowski@akleg.gov",
    "phone": "907-465-2435",
    "districtPhone": "907-269-0120",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=wie"
  },
  "L": {
    "district": "L",
    "name": "Kelly Merrick",
    "party": "Republican",
    "email": "Senator.Kelly.Merrick@akleg.gov",
    "phone": "907-465-3777",
    "districtPhone": "907-269-3630",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=mrr"
  },
  "M": {
    "district": "M",
    "name": "Cathy Tilton",
    "party": "Republican",
    "email": "Senator.Cathy.Tilton@akleg.gov",
    "phone": "907-465-2199",
    "districtPhone": "907-373-6298",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=TTN"
  },
  "N": {
    "district": "N",
    "name": "Robert Yundt",
    "party": "Republican",
    "email": "Senator.Robert.Yundt@akleg.gov",
    "phone": "907-465-3878",
    "districtPhone": "907-376-4866",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=yun"
  },
  "O": {
    "district": "O",
    "name": "George Rauscher",
    "party": "Republican",
    "email": "Senator.George.Rauscher@akleg.gov",
    "phone": "907-465-4859",
    "districtPhone": "907-373-6287",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=rac"
  },
  "P": {
    "district": "P",
    "name": "Scott Kawasaki",
    "party": "Democrat",
    "email": "Senator.Scott.Kawasaki@akleg.gov",
    "phone": "907-465-3466",
    "districtPhone": "907-456-7423",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=kaw"
  },
  "Q": {
    "district": "Q",
    "name": "Robert Myers",
    "party": "Republican",
    "email": "Senator.Robert.Myers@akleg.gov",
    "phone": "907-465-3719",
    "districtPhone": "907-451-2157",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=mye"
  },
  "R": {
    "district": "R",
    "name": "Mike Cronk",
    "party": "Republican",
    "email": "Senator.Mike.Cronk@akleg.gov",
    "phone": "907-465-4527",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=crn"
  },
  "S": {
    "district": "S",
    "name": "Lyman Hoffman",
    "party": "Democrat",
    "email": "Senator.Lyman.Hoffman@akleg.gov",
    "phone": "907-465-4453",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=hof"
  },
  "T": {
    "district": "T",
    "name": "Donald Olson",
    "party": "Democrat",
    "email": "Senator.Donald.Olson@akleg.gov",
    "phone": "907-465-3707",
    "districtPhone": "907-269-0254",
    "url": "https://www.akleg.gov/basis/Member/Detail/34?code=ols"
  }
};

export const MOA_ASSEMBLY = {
  "1": {
    district: 1,
    area: "North Anchorage",
    url: "https://www.muni.org/departments/assembly/members_leadership/index.php",
    members: [
      { seat: "B", name: "Sydney Scout", party: "Nonpartisan", email: "Sydney.Scout@anchorageak.gov", phone: "907-229-4908", termExpires: "2029", url: "https://www.muni.org/catalogue/Sydney-Scout-552.php" },
      { seat: "L", name: "Daniel Volland", party: "Nonpartisan", email: "Daniel.Volland@anchorageak.gov", phone: "907-343-4311", termExpires: "2028", url: "https://www.muni.org/catalogue/Daniel-Volland-554.php" }
    ]
  },
  "2": {
    district: 2,
    area: "Eagle River, Chugiak & JBER",
    url: "https://www.muni.org/departments/assembly/members_leadership/index.php",
    members: [
      { seat: "A", name: "Jared Goecker", party: "Nonpartisan", email: "Jared.D.Goecker@anchorageak.gov", phone: "907-343-4113", termExpires: "2028", url: "https://www.muni.org/catalogue/Jared-Goecker-556.php" },
      { seat: "C", name: "Donald Handeland", party: "Nonpartisan", email: "Donald.Handeland@anchorageak.gov", phone: "907-268-1173", termExpires: "2029", url: "https://www.muni.org/catalogue/Donald-Handeland-558.php" }
    ]
  },
  "3": {
    district: 3,
    area: "West Anchorage",
    url: "https://www.muni.org/departments/assembly/members_leadership/index.php",
    members: [
      { seat: "D", name: "Kameron Perez-Verdia", party: "Nonpartisan", email: "Kameron.Perez-Verdia@anchorageak.gov", phone: "907-343-4115", termExpires: "2028", url: "https://www.muni.org/catalogue/-Kameron-Perez-Verdia-562.php" },
      { seat: "E", name: "Anna Brawley", party: "Nonpartisan", email: "Anna.Brawley@anchorageak.gov", phone: "907-343-4116", termExpires: "2029", url: "https://www.muni.org/catalogue/Anna-Brawley-560.php" }
    ]
  },
  "4": {
    district: 4,
    area: "Midtown Anchorage",
    url: "https://www.muni.org/departments/assembly/members_leadership/index.php",
    members: [
      { seat: "F", name: "Erin Baldwin Day", party: "Nonpartisan", email: "Erin.Baldwin.Day@anchorageak.gov", phone: "907-343-4117", termExpires: "2028", url: "https://www.muni.org/catalogue/Erin-Baldwin-Day-564.php" },
      { seat: "G", name: "Janice Park", party: "Nonpartisan", email: "Janice.Park@anchorageak.gov", phone: "907-343-4118", termExpires: "2029", url: "https://www.muni.org/catalogue/Janice-Park-566.php" }
    ]
  },
  "5": {
    district: 5,
    area: "East Anchorage",
    url: "https://www.muni.org/departments/assembly/members_leadership/index.php",
    members: [
      { seat: "H", name: "Yarrow Silvers", party: "Nonpartisan", email: "Yarrow.Silvers@anchorageak.gov", phone: "907-343-4119", termExpires: "2028", url: "https://www.muni.org/catalogue/Yarrow-Silvers-570.php" },
      { seat: "I", name: "George Martinez", party: "Nonpartisan", email: "George.Martinez2@anchorageak.gov", phone: "907-343-4120", termExpires: "2029", url: "https://www.muni.org/catalogue/George-Martinez-568.php" }
    ]
  },
  "6": {
    district: 6,
    area: "South Anchorage, Girdwood & Turnagain Arm",
    url: "https://www.muni.org/departments/assembly/members_leadership/index.php",
    members: [
      { seat: "J", name: "Keith McCormick", party: "Nonpartisan", email: "Keith.McCormick@anchorageak.gov", phone: "907-343-4121", termExpires: "2028", url: "https://www.muni.org/catalogue/Keith-McCormick-574.php" },
      { seat: "K", name: "Zac Johnson", party: "Nonpartisan", email: "Zac.Johnson@anchorageak.gov", phone: "907-206-0753", termExpires: "2029", url: "https://www.muni.org/catalogue/Zac-Johnson-572.php" }
    ]
  }
};

export const MSB_ASSEMBLY = {
  "1": {
    district: 1,
    area: "Mat-Su Borough District 1",
    url: "https://www.matsugov.us/assembly/district-1",
    members: [{ name: "Tom Bergey", party: "Nonpartisan", email: "Tom.Bergey@matsu.gov", phone: "907-715-6561", url: "https://www.matsugov.us/assembly/district-1" }]
  },
  "2": {
    district: 2,
    area: "Mat-Su Borough District 2",
    url: "https://www.matsugov.us/assembly/district-2",
    members: [{ name: "Philip Licht", party: "Nonpartisan", email: "Philip.Licht@matsu.gov", phone: "907-841-0313", url: "https://www.matsugov.us/assembly/district-2" }]
  },
  "3": {
    district: 3,
    area: "Mat-Su Borough District 3",
    url: "https://www.matsugov.us/assembly/district-3",
    members: [{ name: "Dee McKee", party: "Nonpartisan", email: "dee.mckee@matsu.gov", phone: "907-315-2802", url: "https://www.matsugov.us/assembly/district-3" }]
  },
  "4": {
    district: 4,
    area: "Mat-Su Borough District 4",
    url: "https://www.matsugov.us/assembly/district-4",
    members: [{ name: "Maxwell Sumner", party: "Nonpartisan", email: "maxwell.sumner@matsu.gov", phone: "907-232-6797", url: "https://www.matsugov.us/assembly/district-4" }]
  },
  "5": {
    district: 5,
    area: "Mat-Su Borough District 5",
    url: "https://www.matsugov.us/assembly/district-5",
    members: [{ name: "Bill Gamble", party: "Nonpartisan", email: "Bill.Gamble@matsu.gov", phone: "907-232-0103", url: "https://www.matsugov.us/assembly/district-5" }]
  },
  "6": {
    district: 6,
    area: "Mat-Su Borough District 6",
    url: "https://www.matsugov.us/assembly/district-6",
    members: [{ name: "Dmitri Fonov", party: "Nonpartisan", email: "Fonov@matsu.gov", phone: "907-775-6666", url: "https://www.matsugov.us/assembly/district-6" }]
  },
  "7": {
    district: 7,
    area: "Mat-Su Borough District 7",
    url: "https://www.matsugov.us/assembly/district-7",
    members: [{ name: "Ron Bernier", party: "Nonpartisan", email: "ron.bernier@matsu.gov", phone: "907-354-7877", url: "https://www.matsugov.us/assembly/district-7" }]
  }
};
