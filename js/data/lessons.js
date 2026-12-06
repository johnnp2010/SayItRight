// Nội dung hội thoại bài học Tiếng Anh 11 (Unit 1–5)
const LESSONS = [
  {
    unit: "Unit 1",
    name: "A long and healthy life",
    title: "A healthy lifestyle",
    pic: "images/lessons/unit1.jpg",
    pitch: {
      Mark: 0.85,
      Nam: 1.12,
    },
    lines: [
      ["Mark", "Hi, Nam!"],
      ["Nam", "Hi, Mark! Long time no see. How are you?"],
      [
        "Mark",
        "I'm fine, thanks, but you look so fit and healthy! Have you started working out again?",
      ],
      [
        "Nam",
        "Yes, I have. I've also stopped eating fast food and given up bad habits, such as staying up late.",
      ],
      ["Mark", "I can't believe it! I thought you can't live without burgers and chips!"],
      ["Nam", "I know. I ate a lot of fast food, but now I prefer fresh fruits and vegetables."],
      ["Mark", "So what happened?"],
      [
        "Nam",
        "Well, it was my grandfather. I visited him during my last summer holiday and have learnt a lot of important life lessons from him.",
      ],
      ["Mark", "Really?"],
      [
        "Nam",
        "Yes. He's a wonderful person. He has just had his 90th birthday, but he's still full of energy!",
      ],
      ["Mark", "Amazing! How does he stay so active?"],
      [
        "Nam",
        "Well, he does exercise every morning, goes to bed early, and eats a lot of vegetables. We spent a lot of time together cooking, working in his garden, and walking in the parks. I've learnt from him that taking regular exercise and eating a balanced diet are the key to a long and healthy life.",
      ],
    ],
  },
  {
    unit: "Unit 2",
    name: "The generation gap",
    title: "What is a generation gap?",
    pic: "images/lessons/unit2.jpg",
    pitch: {
      "Ms Hoa": 1.05,
      Mark: 0.85,
      Mai: 1.3,
    },
    lines: [
      [
        "Ms Hoa",
        "Good morning, class. Today, we'll talk about the generation gap. So, what is the generation gap?",
      ],
      [
        "Mark",
        "Well, I think it is the difference in beliefs and behaviour between young and older people.",
      ],
      ["Ms Hoa", "You're right, Mark. So, is there a generation gap in your family?"],
      [
        "Mark",
        "Not really, Ms Hoa. I live in a nuclear family with my parents and brother. We understand each other quite well, though we still argue over small things.",
      ],
      ["Ms Hoa", "Right. We can't avoid daily arguments. What about you, Mai?"],
      [
        "Mai",
        "Well, I live with my extended family, and I have to learn to accept the differences between the generations.",
      ],
      ["Ms Hoa", "That's a good point. Can you give us an example?"],
      [
        "Mai",
        "Well, my grandparents hold traditional views about male jobs and gender roles. For example, my grandfather wants my brother to be an engineer, but my brother hopes to become a musician. And my grandmother thinks women have to do all the housework.",
      ],
      ["Ms Hoa", "How about your parents? Do they share your grandparents' views?"],
      [
        "Mai",
        "No, they don't. They think that we should follow our dreams. They give us advice, but never force us to follow in their footsteps.",
      ],
      [
        "Ms Hoa",
        "Thank you, Mai, for sharing your experiences. You must respect your parents and grandparents, but you should also express your opinion. Now let's continue our discussion with ...",
      ],
    ],
  },
  {
    unit: "Unit 3",
    name: "Cities of the future",
    title: "An exhibition of future cities",
    pic: "images/lessons/unit3.jpg",
    pitch: {
      "Ms Smith": 1.05,
      Nam: 0.9,
      Mai: 1.3,
    },
    lines: [
      [
        "Ms Smith",
        "Good morning. Welcome to our exhibition, Future Cities. Here you can see models of our cities of the future. Please take a look around and feel free to ask me any questions.",
      ],
      ["Nam", "This model looks very interesting. Can you tell me more about it, Ms Smith?"],
      [
        "Ms Smith",
        "Yes. This is a 'green city' designed to reduce its negative impact on the environment. As you can see, more than fifty per cent of it is made up of green areas.",
      ],
      ["Nam", "I don't see any private vehicles on the roads."],
      [
        "Ms Smith",
        "Most people will use public transport such as trams and electric buses. There will be fewer traffic jams and less pollution.",
      ],
      ["Nam", "So city dwellers will stop using their cars in urban areas."],
      ["Ms Smith", "That's the idea."],
      ["Nam", "I like it. It seems a good solution to many environmental problems."],
      ["", "[...]"],
      [
        "Mai",
        "Let's look at the city over there. I can see robots and lots of cameras in the streets. What's special about this city?",
      ],
      [
        "Ms Smith",
        "It's called a 'smart city'. AI technologies, such as cameras and smart sensors, will be installed to help the city operate more efficiently.",
      ],
      [
        "Mai",
        "The modern infrastructure of the city looks beautiful. I'm really impressed with the high-rise buildings.",
      ],
      [
        "Ms Smith",
        "Tall buildings can actually limit the carbon footprint of the built environment and help solve housing problems in big cities.",
      ],
      ["Mai", "Mmm, I'm thinking of living in a smart city in the future."],
    ],
  },
  {
    unit: "Unit 4",
    name: "ASEAN and Viet Nam",
    title: "At the ASEAN Youth Volunteer Programme (AYVP) office",
    pic: "images/lessons/unit4.jpg",
    pitch: {
      Mai: 1.3,
      "Ms Pang": 1,
    },
    lines: [
      [
        "Mai",
        "Good afternoon. My name's Mai Nguyen. Are you Ms Pang? You replied to my email and invited me to visit your office.",
      ],
      ["Ms Pang", "Yes. I'm Ms Pang. It's nice to meet you, Mai. So, how did you hear about us?"],
      [
        "Mai",
        "My cousin was an AYVP volunteer. He often said taking part in the programme was an experience he would never forget.",
      ],
      [
        "Ms Pang",
        "Glad to hear that. The main goals of AYVP are promoting youth volunteering and helping the development of the ASEAN community.",
      ],
      ["Mai", "What can I do to prepare for the programme?"],
      [
        "Ms Pang",
        "Well, to become an AYVP volunteer, you must be qualified for the programme, and this depends on the themes for the year.",
      ],
      ["Mai", "What are the areas covered by AYVP?"],
      [
        "Ms Pang",
        "There are eight themes. I suggest checking our website to find out this year's themes.",
      ],
      ["Mai", "How are volunteers selected?"],
      [
        "Ms Pang",
        "To be selected, you should be over 18. Then you may need to propose a community project related to the theme. And we'll probably interview you to make sure you speak English well and are very keen on participating in the programme.",
      ],
      ["Mai", "That doesn't sound too difficult! Thanks so much for meeting me."],
      ["Ms Pang", "You're welcome."],
    ],
  },
  {
    unit: "Unit 5",
    name: "Global warming",
    title: "A presentation about global warming",
    pic: "images/lessons/unit5.jpg",
    pitch: {
      "Mr Quang": 0.8,
      Mai: 1.3,
      Nam: 1,
    },
    lines: [
      [
        "Mr Quang",
        "Good morning, class. Today's lesson will start with Mai and Nam's talk about some of the causes and consequences of global warming. Would you like to go first, Mai?",
      ],
      [
        "Mai",
        "Yes, thank you. First, let me remind you what global warming refers to – it's the increase in the earth's temperature because of certain gases in the atmosphere.",
      ],
      [
        "Nam",
        "Exactly. These gases are mainly produced through human activities. For example, burnt for energy, fossil fuels release large amounts of carbon dioxide into the atmosphere.",
      ],
      ["Mr Quang", "But how do these gases make the earth warmer?"],
      [
        "Mai",
        "Well, they act like the glass in a greenhouse. Trapping too much of the sun's heat, they stop it from escaping back into space. This makes the planet hotter and hotter.",
      ],
      [
        "Nam",
        "That's right. That's why these heat-trapping pollutants are known as greenhouse gases, and their impact is called the greenhouse effect.",
      ],
      [
        "Mai",
        "Global warming is also linked to rising sea levels. As temperatures rise, polar ice caps melt faster, adding more water to oceans. Higher sea levels can also lead to floods.",
      ],
      [
        "Nam",
        "Each year, the consequences of global warming become more serious, and its negative impact on the environment and people gets stronger.",
      ],
      ["Mr Quang", "Good job! Thank you for sharing the information."],
    ],
  },
];
