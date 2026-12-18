type Witness = {
  flight: string
  keyQuestion: string
  keyAnswer: string
  meeting: string
  letterQuestion: string
  letterAnswer: string
}

// Either exchange can happen before the detective examines the body.
// Let the witness describe what happened before the detective names the find.
export const witnesses = {
  accountant: {
    flight:
      'A masked guest running out of the {scene} upset my tray of coins. I gave chase. I thought I saw them hide some of the money {place}.',
    keyQuestion: 'Could you have mistaken this key for a coin?',
    keyAnswer:
      'Yes. A piece of brass showed through that fold of leather. I took it for a half sovereign. I’ve counted the money twice since. Every penny’s there.',
    meeting:
      'During the game. {victim} wanted me to witness a delivery. I said I’d have to see it come in first. I was too late for that, but I did see where it went. Look {place}.',
    letterQuestion: 'Could this be the letter you were asked to witness?',
    letterAnswer:
      'That explains why they wanted a witness. I did see them write a reply agreeing to meet the sender alone. I’d sign a statement to that effect.',
  },
  antiquarian: {
    flight:
      'Someone ran out of the {scene} and knocked my cane away. I couldn’t find it. When I caught up with them, they were using it to push a little bundle {place}.',
    keyQuestion: 'Did the tip of your cane touch this key?',
    keyAnswer:
      'It must have. When I got the cane back there was a curl of black leather caught in the split ferrule. The edge of that wrapping has just such a nick.',
    meeting:
      'When the messages went round, {victim} asked whether I could compare two samples of handwriting. I said I’d need my spectacles. As I put them on, I saw them hide a folded slip {place}.',
    letterQuestion: 'Did you get a second sample to compare with this letter?',
    letterAnswer:
      'No. I was to have both after they’d met the person they suspected. I suggested asking for an autograph on the dance programme. I had no idea what danger I was sending them into.',
  },
  chauffeur: {
    flight:
      'A masked guest ran out of the {scene} asking for the car. I walked with them, explaining about the flood. They stopped to stow something {place}.',
    keyQuestion: 'Was the masked guest holding this key when you spoke about the car?',
    keyAnswer:
      'They held it out to me. I thought they wanted me to start the Bentley, but I could feel the teeth through that bit of leather. Wrong shape altogether. They snatched it back.',
    meeting:
      'During the game. {victim} wanted me to take two people for a drive without asking their names. I said I’d need Sir Edgar’s say-so. That was the end of it. I saw them tuck a folded slip {place}.',
    letterQuestion: 'Was the writer of this letter meant to be in the car?',
    letterAnswer:
      'Yes. I was to drive the pair of them round the grounds so they could talk in private. I’d have warned the steward if I’d known what the writer had in mind.',
  },
  columnist: {
    flight:
      'A masked guest ran from the {scene}. When they spotted my notebook they ducked out of sight. I edged closer. They were trying to hide something {place}.',
    keyQuestion: 'Did you write anything down about this key?',
    keyAnswer:
      'Just the words ‘black purse’. Look how neatly the leather folds over the brass. That’s what fooled me. I was close enough to see them press the flap flat with a thumb.',
    meeting:
      'Over coffee. {victim} asked if I’d guessed who sent any of the messages. I reached for my pencil. That frightened them off. As I put the pencil away, I saw them slip a folded sheet {place}.',
    letterQuestion: 'Did {victim} want the writer of this letter identified?',
    letterAnswer:
      'They already suspected someone. They asked what to do if the writer denied it. I told them to take a witness along. They said they’d promised to go alone.',
  },
  correspondent: {
    flight:
      'I was watching the door of the {scene} from the landing. Somebody ran out with a hand over their face. I followed at a distance and saw them leave a little bundle {place}.',
    keyQuestion: 'How do you know the person who left this key was the one you saw running?',
    keyAnswer:
      'Quite sure. One ribbon of the mask was hanging loose. That’s why they were holding it on. The same ribbon caught on the leather round the key. I saw them pull it free.',
    meeting:
      'During the game, {victim} asked me to listen for two taps and come at once. We rehearsed it. On my way back I saw them hide a folded slip {place}.',
    letterQuestion: 'After {victim} hid this letter, did you hear the two taps again?',
    letterAnswer:
      'I heard a single tap and waited for the second. It never came. I knew they’d arranged to see the writer alone. I should have gone in anyway.',
  },
  curator: {
    flight:
      'A masked guest running out of the {scene} nearly upset my tray of flowers. They helped me carry it the rest of the way. I saw them tuck something {place}.',
    keyQuestion: 'Was the masked guest holding this key while you carried the flowers?',
    keyAnswer:
      'Yes. They could only spare one hand for the tray. The other opened just enough for me to see that roll of black leather. I thought they’d cut themselves.',
    meeting:
      'During the game, {victim} wanted a white carnation to wear so somebody could pick them out among the masks. While I was trimming the stem, I saw them put a folded slip {place}.',
    letterQuestion: 'Was the carnation meant for the writer of this letter?',
    letterAnswer:
      'Yes. I asked if I should make up a second one for the other guest. They said the writer wanted to stay unknown until the two of them were alone.',
  },
  debutante: {
    flight:
      'A masked guest raced out of the {scene} and asked me to say we’d been dancing together. I went after them to ask why. They were hiding something {place}.',
    keyQuestion: 'Did the guest who wanted an alibi mention a key?',
    keyAnswer:
      'They asked if I’d lend them mine. Said they’d lost theirs. I’d just seen them tuck away a little black bundle with brass showing at one end. Now I know why they wanted a spare.',
    meeting:
      'During the game, {victim} asked me to save the next dance for them. Then they made me promise to remember where they’d tucked something away. It was {place}.',
    letterQuestion: 'Why did {victim} want you to remember where this letter was?',
    letterAnswer:
      'I was to give it to the steward if they missed our next dance. I waited for them right through the first tune. Then everybody started shouting.',
  },
  magician: {
    flight:
      'A masked guest flew out of the {scene}. As I drew level they made a show of pocketing something. I watched the other hand. They tucked a small bundle {place}.',
    keyQuestion: 'Which hand was holding this key?',
    keyAnswer:
      'The left. The leather caught on the little finger and came partway undone. I saw a flash of brass before they pushed it back in. The right hand never had a thing in it.',
    meeting:
      'In the interval. {victim} asked me to distract the other players with a trick. Over the heads of my audience I saw them hide a folded slip {place}.',
    letterQuestion: 'Was your card trick a diversion so {victim} could answer this letter?',
    letterAnswer:
      'They’d already answered it. They asked me to stretch the trick out while they went to meet the writer. I thought I was helping along a little romance.',
  },
  surgeon: {
    flight:
      'A masked guest ran out of the {scene}, gasping for breath. I offered my arm. We’d walked a little way when they broke away to conceal something {place}.',
    keyQuestion: 'Could you feel this key when the runner took your arm?',
    keyAnswer:
      'Yes. See the scratch on my wrist? I thought I’d caught it on a pin. Now I see how the teeth stick out of the leather at one end.',
    meeting:
      'After the last round of messages, {victim} complained of a racing pulse. We spoke briefly. As I packed my bag I saw them hide a folded slip {place}.',
    letterQuestion: 'Did {victim} ask for help after reading this letter?',
    letterAnswer:
      'They asked for something to steady their nerves before a private appointment with the writer. I advised them to cancel it. They said they’d given their word.',
  },
  vocalist: {
    flight:
      'The music stopped just as somebody came running out of the {scene}. I heard a clatter. By the time I caught up they were pushing a little black bundle {place}.',
    keyQuestion: 'Could this key have made the noise you heard when the music stopped?',
    keyAnswer:
      'Yes. It rang twice, once as it fell and once when it bounced. I saw them wind that strip of leather round it. They didn’t want it making any more noise.',
    meeting:
      'Between dances. {victim} asked me to sing the same waltz twice as part of the message game. Before I went back to the band I saw them slip something {place}.',
    letterQuestion: 'Was the waltz a signal to the writer of this letter?',
    letterAnswer:
      'The first time through meant yes, they’d meet. The second meant it was safe to come. I sang it twice. I thought I was arranging a dance.',
  },
} satisfies Record<string, Witness>
