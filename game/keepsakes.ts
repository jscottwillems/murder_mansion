import type { voices } from './voices.ts'

type Person = keyof typeof voices
type Keepsake = {
  guest: Person
  detail: string
  question: string
  reply: string
}

// A personal effect is an invitation to ask about the victim. The person
// who recognises it may still be a witness, an accomplice in Ward’s plan,
// or the murderer. Nothing here establishes an alibi.
export const keepsakes = {
  accountant: {
    guest: 'debutante',
    detail:
      'In Otis’s breast pocket is a dance card belonging to Clara Wynn. Two columns of figures run down the back.',
    question: 'Clara, why was Otis doing sums on your dance card?',
    reply:
      'I asked him to check what was left of my inheritance. He did one column from the figures my guardian gave me and one from memory. He offered to sit beside me when I told Mother’s solicitor.',
  },
  antiquarian: {
    guest: 'magician',
    detail: 'A receipt in Felix’s wallet records the sale of a gold watch by Silas Pike for one penny.',
    question: 'Did you really sell Felix a gold watch for a penny?',
    reply:
      'It was Dad’s. I needed money and Felix knew I’d never take a handout. A penny on paper. The rest came in an envelope marked “wages”. I spent ten Saturdays polishing his silver and got the watch back last week.',
  },
  chauffeur: {
    guest: 'curator',
    detail:
      'Jack had a packet of sweet pea seeds in his pocket. On the flap, in pencil, “Ask Ada which way up.”',
    question: 'Ada, did you give Jack these seeds?',
    reply:
      'He’d got a little allotment down by the river. We’d been arguing for a fortnight about whether he could beat me at the flower show. I wish I’d told him you can plant them any way up.',
  },
  columnist: {
    guest: 'correspondent',
    detail:
      'In Iris’s bag is a photograph of two young reporters on a bicycle. Ruth Hart is riding on the handlebars.',
    question: 'Where was this photograph of you and Iris taken?',
    reply:
      'Outside the county court. We had one bicycle between us. I got the trials and she got the weddings. On the way home we’d swap notebooks and see who’d had the better day.',
  },
  correspondent: {
    guest: 'columnist',
    detail:
      'Ruth carried a cutting from the Chronicle. A paragraph about a wedding in the society column has been circled. The byline is Iris West’s.',
    question: 'Iris, why would Ruth save a paragraph about a wedding?',
    reply:
      'Read down the first letters. They spell “HOME”. She was stuck in Vienna and I couldn’t get a cable through to her. It meant I’d found the fare.',
  },
  curator: {
    guest: 'accountant',
    detail:
      'Ada’s pocketbook holds a payslip signed by Otis Bell. She has crossed out the word “boy” and written “gardener”.',
    question: 'Mr Bell, who was Ada trying to get a raise for?',
    reply:
      'Young Tom’s. He turned twenty-one in April. Sir Edgar kept him on a boy’s wage. Ada came to my desk every Friday until I made up the difference. I finally paid him this week.',
  },
  debutante: {
    guest: 'vocalist',
    detail:
      'Clara was carrying a theatre programme. Beside Viola Reed’s name someone has written “Monday, stage door, ten sharp.”',
    question: 'Viola, what was Clara coming to the theatre for on Monday?',
    reply:
      'An audition. Her guardian thinks she takes singing lessons for the pleasure of it. I was going to let her have the good dressing room for the morning.',
  },
  magician: {
    guest: 'antiquarian',
    detail: 'Silas had a playing card stitched inside his cuff. On it is the name of Felix Crow’s shop.',
    question: 'Mr Crow, why would Silas sew your trade card into his cuff?',
    reply:
      'That’s the first trick I taught him. You show the gentleman an empty hand, then offer him your card. Silas was eight. He spent the rest of that summer sending customers into my shop.',
  },
  surgeon: {
    guest: 'chauffeur',
    detail:
      'A photograph in Dr Moss’s wallet shows a small boy at the wheel of a motorcar. On the back is the name Jack Vale.',
    question: 'Jack, why did Dr Moss carry a photograph of you?',
    reply:
      'He set my leg after a cart went over it. I was eight. He promised me a turn at the wheel if I walked to his gate unaided. Took me till Christmas.',
  },
  vocalist: {
    guest: 'surgeon',
    detail: 'In Viola’s bag, a silver lozenge tin bears the inscription “For the first encore. E. Moss.”',
    question: 'Dr Moss, when did you give Viola this tin?',
    reply:
      'Before her first concert. She was so frightened she couldn’t speak. I prescribed a sweet and a glass of water. By the time she took her third bow she’d forgotten all about me.',
  },
} satisfies Record<Person, Keepsake>
