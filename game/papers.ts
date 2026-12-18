import type { voices } from './voices.ts'

type Interview = {
  prompt: string
  reply: string
  show: string
  answer: string
}

// Each guest knows their own part in Miss Ward’s plan. Any document can
// occupy their assigned spot, including one found before this interview.
export const papers = {
  accountant: {
    prompt: 'Mr Bell, did anyone ask you to do any work during the ball?',
    reply:
      'Miss Ward brought me a sum to check. We did it twice on the back of the menu. Then she asked me to leave something for a reporter. I put it {place}.',
    show: 'I found this page. What were you adding up for Miss Ward?',
    answer:
      'Five pounds a term since she took up teaching here. I’d entered every payment as a sale of orchids. She wanted to know if I’d swear to the total. I will.',
  },
  antiquarian: {
    prompt: 'Mr Crow, did you come here on business?',
    reply:
      'I came to collect a clock. Miss Ward had asked to borrow my packing case. When the butler offered to carry it, I took her things out and left them {place} for her man from the press.',
    show: 'You risked Sir Edgar’s custom over this page. Why?',
    answer:
      'A friend of mine paid Sir Edgar with the best pieces in his shop. I valued them. By Easter the poor chap was paying rent on an empty room.',
  },
  chauffeur: {
    prompt: 'Were you due to meet anyone at the bridge, Mr Vale?',
    reply:
      'A chap from the press. I was to meet him at the bridge. Miss Ward had me leave something for him {place}. By the time I got down to the river, his headlamps were all I could see across the water.',
    show: 'What made you agree to help get this page to the press?',
    answer:
      'I drove Sir Edgar round the village on paydays. One woman used to come out with her purse open and tip the lot into his hand. He’d count it in the car and send me back for the odd shilling.',
  },
  columnist: {
    prompt: 'What brought you here tonight, Miss West?',
    reply:
      'Miss Ward wanted to meet a reporter I trust. He couldn’t get across the bridge. Look {place}. That’s where she asked me to leave his share of the story.',
    show: 'Would the Chronicle print what’s on this page?',
    answer:
      'With one page the editor would ring Sir Edgar and ask for a comment. Bring me three and I’ll take the lot straight to the proprietor.',
  },
  correspondent: {
    prompt: 'What brings a foreign correspondent to a village ball?',
    reply:
      'Miss Ward asked me to help get a story out of this house. We agreed I’d leave my part {place}. A colleague was coming for it until the bridge went under.',
    show: 'If this page goes to your paper, who’s prepared to speak in public?',
    answer:
      'Miss Ward will put her name to the story. She’s asked us to leave the other families out of the paper. Some of them still work for Sir Edgar.',
  },
  curator: {
    prompt: 'Miss Finch, who did you come to the ball with?',
    reply:
      'Miss Ward walked up the lane with me. She kept stopping to practise what she’d say to the reporter. My part was simple. I left something for him {place}, just as she asked.',
    show: 'How did you and Miss Ward come to be passing this page to a reporter?',
    answer:
      'She brought her class to see the orchids. One little boy asked which ones his mother had paid for. Then three more hands went up. We hadn’t sold a single plant to the village.',
  },
  debutante: {
    prompt: 'Who did you spend the evening with, Miss Wynn?',
    reply:
      'My guardian, mostly. Miss Ward borrowed me for a dance so we could talk. She needed someone to make a delivery for the press. I slipped away while he was playing cards and left it {place}.',
    show: 'Did your guardian know you’d been trusted with this page?',
    answer:
      'He’d have taken it straight to Sir Edgar. I found out last week where the money for my music lessons goes. My teacher hasn’t had a penny since May. Sir Edgar has.',
  },
  magician: {
    prompt: 'What did you do in the interval, Mr Pike?',
    reply:
      'Changed coats twice. The first change was part of the act. Miss Ward stitched a parcel inside the second coat. I cut it loose and left it {place} for a fellow from the press.',
    show: 'Why all the precautions over one page?',
    answer:
      'Sir Edgar pays a man to go through the performers’ bags before we leave. My assistant caught him at it last Christmas. That’s why Miss Ward wanted somebody from outside to collect everything.',
  },
  surgeon: {
    prompt: 'Did anyone need a doctor earlier this evening?',
    reply:
      'Miss Ward asked me to take her pulse. As soon as we were alone she admitted she was perfectly well. She needed a favour. I put a little parcel {place}. She said a reporter would collect it.',
    show: 'What persuaded you to help Miss Ward with this page?',
    answer:
      'For years I treated her for sleeplessness. It came on at the start of every school term. Last week she finally told me that was when Sir Edgar came for his money.',
  },
  vocalist: {
    prompt: 'Did you get much of a break between songs, Miss Reed?',
    reply:
      'Miss Ward asked the band to play a waltz without me so I could run an errand. I had until the last bar to leave something {place} for a reporter.',
    show: 'What did Miss Ward tell you when she gave you this page?',
    answer:
      'She asked if I remembered a benefit concert for the school. I sang for nothing that night. Sir Edgar took the whole collection and told her it would cover what she owed him until Christmas.',
  },
} satisfies Record<keyof typeof voices, Interview>
