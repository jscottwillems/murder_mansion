import type { voices } from './voices.ts'

type Witness = {
  flight: string
  keyQuestion: string
  keyAnswer: string
  meeting: string
  letterQuestion: string
  letterAnswer: string
}

// One witness follows the runner. The other sees the victim put the
// private message away. Neither knows the writer’s identity.
export const witnesses = {
  accountant: {
    flight:
      'I only saw their back. They ran out of the {scene} carrying a little roll of leather. I followed and saw them tuck it {place}.',
    keyQuestion: 'Could this key have been inside that roll?',
    keyAnswer: 'Yes. I saw a bit of brass sticking out. For a moment I thought it was a roll of coins.',
    meeting:
      'Just after eleven. {victim} asked me to keep an eye on the time. I saw them put an envelope {place} before they left.',
    letterQuestion: 'Was that because of the time in this letter?',
    letterAnswer: 'Yes. I was to fetch help if they weren’t back by half past. I asked what was so urgent.',
  },
  antiquarian: {
    flight:
      'Someone rushed past me from the {scene}, knocking my cane aside. By the time I caught up, their back was to me as they tucked a small bundle {place}.',
    keyQuestion: 'Did you see this key inside the bundle?',
    keyAnswer:
      'Just the end of it. I could see brass through a split in the leather. There was a dab of red on it even then.',
    meeting:
      'About ten past eleven. {victim} borrowed my spectacles to read a note. I watched them slip it {place} and hand me back my glasses.',
    letterQuestion: 'Did you get a look at this letter yourself?',
    letterAnswer: 'Only the first line about meeting alone. I asked why anyone would agree to that.',
  },
  chauffeur: {
    flight:
      'They’d already turned away from me when they came out of the {scene}. I followed to see if anyone needed help. They stopped to shove a bundle {place}.',
    keyQuestion: 'Do you recognise the wrapping on this key?',
    keyAnswer:
      'See where the leather comes loose? I saw that bit trailing between their fingers. They tucked it in with a thumb before they ran off.',
    meeting:
      'At about five past eleven, {victim} asked me to stay close in case a meeting went badly. Before leaving, they hid an envelope {place}. I did not see where they went.',
    letterQuestion: 'Did {victim} say why they agreed to meet the writer of this letter?',
    letterAnswer: 'Yes. I asked the same thing when I saw how their hands were shaking.',
  },
  columnist: {
    flight:
      'I wish I knew. The passage outside the {scene} was dark. I went after them and saw them push a little black bundle {place}. I wrote the spot down.',
    keyQuestion: 'Do your notes mention a key?',
    keyAnswer: 'I wrote “brass, black leather, bare hand”. I could see they had one glove missing.',
    meeting:
      'At eleven ten. I’d asked {victim} for a comment on the dinner. Instead they showed me where they’d hidden an envelope. Look {place}.',
    letterQuestion: 'Did {victim} want you to print this letter?',
    letterAnswer: 'Only if the meeting went badly. I asked what was at stake.',
  },
  correspondent: {
    flight:
      'I was outside the {scene} when someone came running past. I couldn’t see a face, but I kept them in sight long enough to see them hide a leather bundle {place}.',
    keyQuestion: 'How do you know the runner was the one who hid this key?',
    keyAnswer:
      'I followed them the whole way. They stopped once to wrap the leather tighter. I could see the brass at one end.',
    meeting:
      'A few minutes after eleven. {victim} asked me to collect an envelope if they didn’t come back. They’d put it {place}.',
    letterQuestion: 'Why leave this letter behind?',
    letterAnswer: 'In case the writer tried to take it back. I asked what the two of them had to settle.',
  },
  curator: {
    flight:
      'It was too dark to tell. They came out of the {scene} so fast they nearly sent me flying. I followed them and saw them hide something wrapped in leather {place}.',
    keyQuestion: 'Did you see enough to recognise this key?',
    keyAnswer:
      'I saw the brass teeth sticking out. I remember because they caught on my sleeve as the person brushed past me.',
    meeting:
      'About five past eleven. {victim} asked me to stay within earshot during a private meeting. Then I saw them slip an envelope {place}. I was still looking for the right room when I heard someone had died.',
    letterQuestion: 'Was it the meeting in this letter that worried {victim}?',
    letterAnswer: 'Yes. I asked why they couldn’t wait until morning.',
  },
  debutante: {
    flight:
      'I only saw them from behind. They left the {scene} at a run. I followed because I thought something was wrong. I saw them hide a little bundle {place}.',
    keyQuestion: 'What do you remember about the key in that bundle?',
    keyAnswer:
      'It slipped out a little. I could see the brass teeth. The hand they used to push it back in was bare.',
    meeting:
      'At ten past eleven. {victim} asked me to remember where they’d put an envelope. They showed me the spot {place}.',
    letterQuestion: 'What were you supposed to do with this letter?',
    letterAnswer:
      'Give it to Mr Pritchard if they didn’t come back from the meeting. I asked why they were going alone.',
  },
  magician: {
    flight:
      'I followed someone out of the {scene}. I was watching their hands. The right hand went into a pocket and the left slipped a bundle {place}. I never saw their face.',
    keyQuestion: 'Did you see the key in their left hand?',
    keyAnswer: 'Yes, when the leather came loose. That hand was bare. The right one still had a glove on.',
    meeting:
      'About five past eleven. {victim} asked me to keep a few people busy with a trick. While they were looking at my cards, I saw {victim} hide an envelope {place}.',
    letterQuestion: 'Did {victim} say who sent this letter?',
    letterAnswer: 'No name. Just what the meeting was about.',
  },
  surgeon: {
    flight:
      'I saw someone run out of the {scene}. They stopped for breath, then went on. By the time I caught up, their back was to me. I saw them hide a small bundle {place}, but never got a look at their face.',
    keyQuestion: 'Could you tell there was a key in the bundle?',
    keyAnswer:
      'I saw the teeth when they turned their hand. I thought it odd they’d wrapped it up like that.',
    meeting:
      'Shortly before a quarter past eleven. {victim} complained of a racing pulse. We spoke for a minute and I watched them tuck an envelope {place}.',
    letterQuestion: 'Was this letter what upset {victim}?',
    letterAnswer: 'Yes. I advised against meeting the writer alone. I was told it couldn’t wait.',
  },
  vocalist: {
    flight:
      'I followed the sound of footsteps from the {scene}. I only saw the person from behind. They slipped a small roll of leather {place}.',
    keyQuestion: 'Did you get a look at this key?',
    keyAnswer:
      'Yes. They dropped it just after I caught up. They picked it up, wound the leather tighter and put it out of sight.',
    meeting:
      'Around eleven ten. {victim} asked me to wait up until a private appointment was over, and tucked an envelope {place} while we spoke.',
    letterQuestion: 'Did {victim} expect the meeting in this letter to take long?',
    letterAnswer: 'A few minutes at most. I asked why the meeting mattered so much.',
  },
} satisfies Record<keyof typeof voices, Witness>
