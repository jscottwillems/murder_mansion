import { background, costs, evidence, guestName, invitation, known, type Run } from './case.ts'
import { diningRoom, roomOf, rooms } from './house.ts'
import { advanceNight, dawn } from './night.ts'

export const butler = 'Samuel Pritchard'
export const butlerLimit = 2
export const questionsLeft = (s: Run) => Math.max(0, butlerLimit - (s.butlerNotes?.length ?? 0))
// Use the statement rate without spending or applying the pocket watch perk.
export const butlerCost = (s: Run) => Math.min(costs[s.mode].ask, dawn - s.elapsed)

// Never sell a destination the detective has already found or learned.
function evidenceHint(s: Run) {
  if (!s.body) return ''
  const missing = evidence(s).findIndex((found, i) => !found && !known(s, i))
  if (missing < 0) return ''
  const room = roomOf(s.spots[missing])
  const where = room === rooms[diningRoom].name ? 'right here in the ' + room : 'in the ' + room
  return missing === 1
    ? `One of the guests followed someone running from the scene. They saw that person hide something ${where}.`
    : `A guest told me ${guestName(s, s.victim)} left something ${where} before the meeting.`
}

export function butlerTopics(s: Run) {
  if (!questionsLeft(s) || s.elapsed >= dawn) return []
  return [
    { prompt: 'Where should I look next?', reply: evidenceHint(s) },
    {
      prompt: 'What happened before you called me?',
      reply:
        'At eleven I went to the gatehouse to check the arrivals with the lodge keeper. We were together until half past. When I came back, I found ' +
        guestName(s, s.victim) +
        ' dead in the ' +
        rooms[s.scene].name +
        '. I rang you straight away. The keeper confirms that only those ten guests came through the gates tonight before you.',
    },
    {
      prompt: 'Who owns Rookwood Hall?',
      reply:
        'I wish I could tell you. A firm of solicitors hired me when the house changed hands. They pay my wages and send instructions by post. I’ve never met the owner or seen a name on the orders.',
    },
    {
      prompt: 'Who sent the invitations?',
      reply:
        'No one signed them. All ten guests received the same message. ' +
        invitation(s) +
        ' I had orders to serve dinner for ten. There was no place set for a host.',
    },
    { prompt: 'Why bring these ten people together?', reply: background(s) },
    {
      prompt: 'Why did everyone sign your register?',
      reply:
        'After dinner each guest signed for a set of borrowed things. Gloves to keep fingerprints off the records, a stair key to reach a private desk and a stamp to seal a written statement. I listed the lining, stair and stamp so I could check each set back in.',
    },
    {
      prompt: 'What are the blue envelopes for?',
      reply:
        'The former housekeeper hid copies of her orders before she left. She wrote to me about them this morning. One blue envelope in each room. They might tell us who arranged all this. The Chronicle will investigate if you can give them three documents.',
    },
  ]
    .map((turn, index) => ({ ...turn, index }))
    .filter(
      (turn) =>
        turn.reply &&
        !s.butlerNotes?.some((note) =>
          // Earlier saves recorded only the text of a question.
          note.index === undefined ? note.prompt === turn.prompt : note.index === turn.index,
        ),
    )
}

// Store the actual answer, including the lead as it stood when it was given.
export function askButler(s: Run, index: number) {
  if (s.room !== diningRoom) return
  const turn = butlerTopics(s).find((topic) => topic.index === index)
  if (!turn) return
  ;(s.butlerNotes ??= []).push(turn)
  advanceNight(s, butlerCost(s))
  return turn
}
