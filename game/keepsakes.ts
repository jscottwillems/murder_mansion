import type { voices } from './voices.ts'

type Person = keyof typeof voices
type Keepsake = {
  guest: Person
  detail: string
  question: string
  reply: string
}

// These connections predate the private meeting. The friend can be the killer.
export const keepsakes = {
  accountant: {
    guest: 'debutante',
    detail: '{first} was carrying a shorthand note signed by {guest}.',
    question: '{given}, what did you write down for {first}?',
    reply:
      'The names of everyone at dinner. He wanted to know if there was a place for the host. I counted the chairs twice. There were just ten.',
  },
  antiquarian: {
    guest: 'magician',
    detail: 'A watch in {first}’s pocket is engraved with the name {guest}.',
    question: '{given}, why did {first} have your watch?',
    reply:
      'It was Dad’s. I asked him to value it over dinner. He said he’d give it back before we left. I’d almost forgotten about it.',
  },
  chauffeur: {
    guest: 'curator',
    detail: 'In {first}’s pocket is a fare receipt made out to {guest}.',
    question: '{given}, did {first} drive you here?',
    reply:
      'Yes. We compared invitations in the car. Even the little smudge on the last line was the same. Whoever sent them printed a whole batch.',
  },
  columnist: {
    guest: 'correspondent',
    detail: '{first} kept a photograph of herself and {guest} outside the Chronicle office.',
    question: '{given}, how did you and {first} know each other?',
    reply:
      'We used to share a desk. She rang this morning to ask if I knew who owned the Hall. Our old editor had tried to find out when it changed hands. He got nowhere.',
  },
  correspondent: {
    guest: 'columnist',
    detail: 'In {first}’s wallet is a telegram from {guest}. “I got one too. See you at dinner.”',
    question: '{given}, what had you and {first} both received?',
    reply:
      'The invitation. We knew each other from the paper. He thought it was a prank until I read mine out to him over the telephone.',
  },
  curator: {
    guest: 'accountant',
    detail: 'Inside {first}’s notebook is a nursery invoice signed by {guest}.',
    question: 'Mr {last}, did you work with {first} at the gardens?',
    reply:
      'I check their accounts every spring. She brought that bill along because the delivery address was Rookwood Hall. Even the nursery sends its bills to a solicitor. There’s no owner’s name.',
  },
  debutante: {
    guest: 'vocalist',
    detail: '{first} had a theatre programme with a message from {guest}. “I’ll wait for you by the gates.”',
    question: '{given}, why did you meet {first} outside?',
    reply:
      'She takes singing lessons with me. When we found out we’d both been invited, she asked if we could walk in together. She didn’t like the idea of coming here alone.',
  },
  magician: {
    guest: 'antiquarian',
    detail: '{first} had a receipt from {guest} for a small lockable case.',
    question: 'Mr {last}, did {first} tell you why he needed a case?',
    reply:
      'He was expecting to take some papers home tonight. He picked the smallest case that would hold a foolscap sheet and tried the lock three times.',
  },
  surgeon: {
    guest: 'chauffeur',
    detail: 'Dr {surname}’s diary lists a booking with {guest} for half past eleven tonight.',
    question: '{given}, were you taking Dr {surname} home?',
    reply:
      'I’d agreed to drive him after dinner. He came over just after ten and asked if we could leave a little later. He had something to settle first.',
  },
  vocalist: {
    guest: 'surgeon',
    detail: '{first} carried a lozenge tin engraved “For the first encore. {initial}. {last}.”',
    question: 'Dr {last}, how long had you known {first}?',
    reply:
      'Since her first concert. She came to me before dinner, shaking just as badly as she did that night. She’d brought the invitation to see if I could tell her who sent it.',
  },
} satisfies Record<Person, Keepsake>
