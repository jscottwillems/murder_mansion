// The first question follows directly from the greeting. The second gives
// the guest a reason to risk telling the detective something personal.
// Motives follow the saved case order: witness, debt, child.
type Voice = {
  greeting: string
  opener: string
  host: string
  followUp: string
  secret: string
  register: string
  admission: string
  denial: string
  reasons: [string, string, string]
  aftermath: string
}

export const voices = {
  accountant: {
    admission: 'They do. You can stop checking the figures. I killed {victim}.',
    register:
      'Yes. I made the steward rule a line through the space under my name. I’ve seen what people can add to a list after you’ve signed it.',
    greeting: 'Will you put the time down, please? Sir Edgar will be sending for me any minute now.',
    opener: 'What will Sir Edgar want when he sends for you?',
    host: 'My signature. Every autumn he gives me a fresh set of accounts to sign. He sits beside me while I do it.',
    followUp: 'What did Sir Edgar change in this year’s accounts?',
    secret:
      'Winter relief. Thirty pounds went out to the widows. Three hundred went into the book. I know all twelve of those women. One of them brought me up.',
    denial: 'Let me see the entry. There, just above my signature.',
    reasons: [
      'I could have blamed Sir Edgar for the figures. {first} saw me take my share. On Monday the jury would have heard about it.',
      'I’d lent out five hundred pounds of the relief money. When I saw the cash and still got a flat refusal, all I could think of was the count on Monday morning.',
      'The girl’s mother cleans our offices. I pay the school under a false name so her father can’t trace her. Tonight {first} offered to sell her address to a newspaper.',
    ],
    aftermath: 'I sat down afterwards and worked out what my wife would have to live on.',
  },
  antiquarian: {
    admission: 'Yes. I thought you might mistake the impression on the wax. I killed {victim}.',
    register: 'I did. The steward let me choose my own stamp. I rather wish I’d taken the other one now.',
    greeting:
      'Speak into my right ear, if you would. Sir Edgar spent half of dinner whispering into the wrong one. I let him.',
    opener: 'What did Sir Edgar want kept quiet?',
    host: 'He’s giving a silver shrine to the county museum tomorrow. He wanted to know whether I still had the receipt.',
    followUp: 'What would the receipt tell the museum about the shrine?',
    secret:
      'The museum thinks the shrine is five hundred years old. I’ve just paid the man who made it. His daughter brought the bill round on her bicycle.',
    denial: 'I examined my set at dinner. Old habit. You can check it against the steward’s book.',
    reasons: [
      'I stamped an antique hallmark on a new silver shrine. {first} saw me do it from the gallery above the workbench. I couldn’t let that come out in court.',
      'I lent five hundred pounds against a necklace. The pearls were glass. Tonight {first} told me to sell them if I wanted my money back. I took the cash.',
      'The girl spends afternoons in my shop while her mother works. Every man who tries the door, she looks up. I couldn’t let her father read our address in the paper.',
    ],
    aftermath:
      'I went back to the table. My soup spoon was the wrong way round and I remember putting it right.',
  },
  chauffeur: {
    admission: 'Yes. I killed {victim}. I’d planned to be halfway to London by now.',
    register: 'I did. The steward even made me take my driving gloves off before he’d let me play.',
    greeting:
      'I left the Bentley at the bridge. You could just see the tops of the railings when I walked back.',
    opener: 'Were you expecting to drive someone tonight?',
    host: 'Sir Edgar gave me a fiver to be at the bridge by eleven. I was to turn a visitor away before he got near the house.',
    followUp: 'Who did Sir Edgar pay you to turn away at the bridge?',
    secret:
      'A reporter. I meant to wave him straight through. Then the river came over the road, and Sir Edgar got what he wanted for free.',
    denial: 'Here. I’ve still got what they gave me at the door.',
    reasons: [
      'I knocked a man down on the coast road and drove on. {first} was beside me in the car and was going to testify on Monday. I’d already told the police I was alone.',
      'That five hundred was the deposit on a garage. We shook hands on a loan in March. Tonight {first} laughed and asked for a receipt. I knew where the money was.',
      'I drove that little girl to her aunt’s. Every time a car came up behind us she got down on the floor. I couldn’t let a newspaper tell her father where I’d taken her.',
    ],
    aftermath:
      'I went out and started the car. I sat there with the engine running, knowing full well I couldn’t go anywhere.',
  },
  columnist: {
    admission:
      'Yes. Give me a second. I’ve spent my whole life taking this sort of thing down. I killed {victim}.',
    register:
      'I did. Funny, isn’t it? All that fuss about staying anonymous, and our names were there for anyone to read.',
    greeting:
      'Iris West. I was with the Chronicle until last Friday. This is my first party in ten years where I’ve had to pay for my own drinks.',
    opener: 'What happened at the Chronicle on Friday?',
    host: 'Sir Edgar took my editor to lunch the day before my piece on Rookwood was due to run. When they came back, the boy who does the racing tips had my desk.',
    followUp: 'What were you going to print about Sir Edgar?',
    secret:
      'An invitation to this ball costs nothing. Staying off the guest list can cost a family twenty pounds a year. I had six names. My editor wanted to give them to Sir Edgar.',
    denial: 'No. I made a note of mine on the back of my invitation.',
    reasons: [
      'I broke into a solicitor’s office for a story. {first} saw me climb out. The trial’s on Monday. I thought I could still get away with it.',
      'I lent {first} five hundred against the sale of a diary. There was no diary. I took my money back tonight.',
      'I once printed the street where a woman was hiding. Her husband got there before the police did. When I heard {first} was selling that child’s address, I knew what would happen.',
    ],
    aftermath: 'I can already hear the office arguing over which photograph of me to use.',
  },
  correspondent: {
    admission: 'Yes. Write this down in full. I killed {victim}.',
    register:
      'Yes. I watched them check each packet twice. I remember wondering how long the steward intended to keep that book.',
    greeting:
      'Can we stand where I can see the door? The last time I spoke to a policeman here, somebody took the trouble to listen.',
    opener: 'Who listened in on your conversation with the police?',
    host: 'Sir Edgar’s secretary. By breakfast Sir Edgar knew the price I’d been offered for the name of a woman who helped me in Vienna.',
    followUp: 'Did you give Sir Edgar the name of your contact in Vienna?',
    secret:
      'No. Years ago I put a woman’s name in a dispatch. The police took her from her bed. Her son still writes to ask if I’ve heard from her.',
    denial: 'You’ve got two people mixed up. There’s a way to settle it.',
    reasons: [
      'I sold a list of informants in Vienna. {first} saw the money change hands. We were due in court on Monday and I knew what that testimony would do.',
      'I lent {first} five hundred pounds to get a family out of Vienna. Tonight I learnt the passage was never booked. I took back the fare.',
      'I’d arranged a new home for that little girl. Her father has a news agency clipping every mention of her name. One line in a paper would have been enough.',
    ],
    aftermath: 'I kept trying to remember how much of it could be seen from the passage.',
  },
  curator: {
    admission: 'They do. I was hoping nobody would find that torn cuff. I killed {victim}.',
    register:
      'Yes. The steward offered to change mine when he saw how dirty my hands were. I told him I’d keep it.',
    greeting:
      'Mind the soil on my cuffs. I was potting up cuttings when Sir Edgar sent for me. He wanted me here in my working clothes.',
    opener: 'Why would Sir Edgar care what you wore?',
    host: 'He wanted the donors to meet the woman who raised his new orchids. I was supposed to tell them what a job it had been.',
    followUp: 'What did you tell the donors about the orchids?',
    secret:
      'That I’d be glad to show them round in the morning. There isn’t an orchid in that shipment for them to see. I signed for six crates of air.',
    denial: 'I mended half the things in my packet before I could use them. I know what I was given.',
    reasons: [
      'The fire at the nursery was my doing. I wanted the insurance. {first} saw me carry in the paraffin and was going to swear to it on Monday.',
      'I’d lent out the money for a new boiler. The first frost will finish us without it. {first} told me to wait till spring, with the whole five hundred right there in the room.',
      'The girl lives with my sister. Her father’s been asking at every school in the county. I couldn’t let the papers tell him which one to try next.',
    ],
    aftermath: 'I went outside and stood in the rain until my shoes were full of water.',
  },
  debutante: {
    admission: 'Yes. And I know exactly what I’m saying. I killed {victim}.',
    register: 'In my own name, yes. For once nobody signed anything on my behalf.',
    greeting:
      'Could you take my statement now, while I’m on my own? My guardian has a way of answering for me.',
    opener: 'If your guardian were here, what would he leave out of your statement?',
    host: 'How much he loses at cards to Sir Edgar. I let him win a hand tonight so he’d take out his little account book.',
    followUp: 'What did you see in your guardian’s account book?',
    secret:
      'Six payments to Sir Edgar, each against my initials. He’s paying off his gambling debts with the money Mother left me.',
    denial: 'I signed for my own packet tonight. Please look at what I signed for.',
    reasons: [
      'I forged my guardian’s signature to get at my inheritance. I practised on a dance card. {first} caught me at it and kept the card for the trial on Monday.',
      'I lent five hundred in March. I was promised it back tonight. Then {first} said I was too young to enforce a debt. I took it anyway.',
      'The little girl is my cousin. When her father comes up the drive she hides in the linen cupboard. I couldn’t let anyone print her new address.',
    ],
    aftermath:
      'Please write down that I told you myself. My guardian will say I didn’t understand the question.',
  },
  magician: {
    admission: 'Yes. I could have made any one of those disappear. I panicked. I killed {victim}.',
    register:
      'I did. And before you ask, I kept the same set all night. I only switch things when I’m being paid.',
    greeting: 'Give me a moment to get this paint off. I’d rather you could see my face when I answer.',
    opener: 'Does Sir Edgar often hire you for these parties?',
    host: 'Every year for seven years. Same fee, same disappearing cabinet. He insists on having my name alone on the bill.',
    followUp: 'Whose name is missing from the theatre bill?',
    secret:
      'My assistant, Nell. She built the cabinet. Sir Edgar bought the design from her for three pounds and I’ve been taking the bows ever since.',
    denial: 'I can see why you’d think that. May I show you where it goes wrong?',
    reasons: [
      'I opened a safe after a private performance. {first} stayed behind and saw me empty it. On Monday I’d have had to sit and listen to it all in court.',
      'I lent five hundred to put a show on the road. The company never saw a penny. {first} swore the money was gone. I found the whole sum in one pocket.',
      'My assistant’s little girl is nine. We’ve moved her twice to keep her away from her father. If he read the address in tomorrow’s paper, where could we have taken her next?',
    ],
    aftermath:
      'I’d been through a dozen ways to get out of that room. In the end I ran straight out of the door.',
  },
  surgeon: {
    admission: 'Yes. I killed {victim}. You can send for the coroner. I’ll stay.',
    register:
      'I did. If you’re having trouble reading the signature, I’m afraid that comes with the profession.',
    greeting:
      'Dr Moss. Retired. I asked the steward to leave everything just as he found it. I know how much trouble a helpful bystander can cause.',
    opener: 'Were you the family doctor here?',
    host: 'For twenty years. Sir Edgar still comes to me when he wants a second opinion. Last month he brought me a certificate to sign.',
    followUp: 'Had you examined the patient on Sir Edgar’s certificate?',
    secret:
      'I’d never met her. He wanted me to declare her insane. When I refused he reminded me of an operation report I’d altered years ago.',
    denial: 'Take another look at the entry beside my name. You can rule me out.',
    reasons: [
      'I signed a death certificate without seeing the body. {first} could prove it and was due to give evidence against me on Monday.',
      'I’d lent five hundred out of my pension fund. My wife thought it was safe in the bank. When I was refused again tonight, I took it.',
      'I set that child’s arm twice in one winter. When I heard her father was going to learn her address from the paper, I lost my head.',
    ],
    aftermath: 'There was a moment when I could still have called for help. I let it pass.',
  },
  vocalist: {
    admission: 'Yes. I killed {victim}. I can still hear the tune they were playing.',
    register:
      'Yes. They brought the book round to the piano. My signature’s the one with a drop of candle grease on it.',
    greeting: 'You’ll have to come a bit closer. I’ve done three encores and I’ve hardly any voice left.',
    opener: 'Did Sir Edgar choose the programme?',
    host: 'Just the last song. He wanted me to leave four bars empty in the middle of it. Even the pianist had to stop.',
    followUp: 'What could you hear when the pianist stopped?',
    secret:
      'Two knocks, then a man by the door saying the price had gone up. Sir Edgar nodded to me and we came straight back in on the chorus.',
    denial: 'No. I remember perfectly well.',
    reasons: [
      'I swore a friend was with me all evening. {first} had heard me singing fifty miles away. The court was going to hear about it on Monday.',
      'Five hundred pounds is a season’s earnings for me. I lent it on a handshake. Tonight {first} called it a gift. I took every pound back.',
      'That little girl used to wait for me at the stage door. She was afraid to go home. I’d promised her the papers would never tell her father where she was.',
    ],
    aftermath: 'I went back to the piano. I put my hands on the lid so nobody would see them shake.',
  },
} satisfies Record<string, Voice>
