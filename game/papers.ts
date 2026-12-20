import type { voices } from './voices.ts'

type Interview = {
  prompt: string
  reply: string
  show: string
  answer: string
}

// Every guest can notice any hidden copy. Their answers describe what
// they can independently confirm about the preparations for dinner.
export const papers = {
  accountant: {
    prompt: 'Did you notice any blue envelopes while you were here?',
    reply:
      'One caught my eye while I was going over my notes. A corner of blue paper was sticking out {place}.',
    show: 'I found this page in the envelope. Do you know who paid for the dinner?',
    answer:
      'The caterer asked me to witness a cash payment at the gate. A clerk from the village solicitors paid the bill. I asked for a name to put on the receipt. He gave me the firm’s.',
  },
  antiquarian: {
    prompt: 'Did you see any papers tucked away in the house?',
    reply:
      'Yes. I was looking at the furniture after dinner and noticed a blue envelope {place}. I left it alone.',
    show: 'Does this page remind you of anything else you saw here?',
    answer:
      'The empty picture hooks upstairs. I used to value the contents for the previous owners. There’s always been a family portrait on that landing until now.',
  },
  chauffeur: {
    prompt: 'Did you spot a blue envelope anywhere?',
    reply: 'Yes, when I came back in from parking the car. I could see one {place}.',
    show: 'I found this page. Did you bring anyone here while they were preparing for dinner?',
    answer:
      'I drove the old housekeeper to the station this morning. She kept asking if I’d seen a man following us. She said she’d left copies of her orders behind.',
  },
  columnist: {
    prompt: 'Did you see any blue envelopes around the house?',
    reply: 'I saw one {place}. It had “For the Chronicle” on the front. I was going to go back for it.',
    show: 'Would your editor investigate if I gave him this page?',
    answer:
      'He’ll want something to back it up. Give him three of those documents and he’ll send someone to the solicitors in the morning.',
  },
  correspondent: {
    prompt: 'Did you see anything addressed to the press?',
    reply: 'A blue envelope with the Chronicle’s name on it. I saw it {place} on my way to dinner.',
    show: 'I found this page. Have you tried to trace the owner yourself?',
    answer:
      'I went to the newspaper office before coming here. Even the announcement of the purchase was signed by a solicitor on behalf of a private client.',
  },
  curator: {
    prompt: 'Did you see where any of the blue envelopes were hidden?',
    reply: 'I saw the edge of one {place}. It looked as if somebody had pushed it there in a hurry.',
    show: 'I found this page. Did anyone at the gardens work on the dinner?',
    answer:
      'One of our apprentices brought the flowers. He said the housekeeper was copying out orders when he arrived. She asked him to fetch more envelopes.',
  },
  debutante: {
    prompt: 'Did you come across a blue envelope tonight?',
    reply:
      'Yes. I spotted one {place}. I thought it might be part of the invitation until I saw the name of the newspaper.',
    show: 'Does the handwriting on this page look familiar?',
    answer:
      'It’s the old housekeeper’s. She used to send me a birthday card every year. I’d know those enormous capital letters anywhere.',
  },
  magician: {
    prompt: 'Did you see any papers someone was trying to hide?',
    reply:
      'A bit of blue paper was showing {place}. I make a living hiding things. That’s the sort of thing I notice.',
    show: 'I found this page. Did anyone on the staff talk to you about the dinner?',
    answer:
      'The cook did, in the village this morning. She was pleased to have the evening off. It struck me as odd, with ten people coming to dinner.',
  },
  surgeon: {
    prompt: 'Did you notice a blue envelope after you arrived?',
    reply: 'Yes. I was looking for somewhere quiet to sit when I noticed one {place}.',
    show: 'I found this page. Did you know the former housekeeper?',
    answer:
      'She was a patient of mine. She came to see me last week and asked if I knew the new owner. She’d worked here thirty years and had never been so much as introduced.',
  },
  vocalist: {
    prompt: 'Did you see any blue envelopes before dinner?',
    reply: 'Yes. I arrived early and had a look round. There’s one {place}. A corner was showing.',
    show: 'I found this page. Had you heard about the dinner before your invitation came?',
    answer:
      'My agent had. A solicitor rang him to check when I’d be free. He assumed it was for a performance. It seems they planned the evening around our diaries.',
  },
} satisfies Record<keyof typeof voices, Interview>
