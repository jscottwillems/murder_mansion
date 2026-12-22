// Each row stays together when the same character draws a different role.
// The last line in each row is private until this guest confesses.
type Story = [answer: string, question: string, detail: string, confession: string]
type Voice = {
  greeting: string
  opener: string
  stories: [theft: Story, revenge: Story, blackmail: Story]
  register: string
  denial: string
  aftermath: string
}

export const voices = {
  accountant: {
    greeting: 'I’m {guest}. I’ve got my notebook here if you need dates or figures.',
    opener: 'What made you accept an unsigned invitation?',
    stories: [
      [
        'I kept the books for the hospital appeal. For six months people have been asking me where the rest of the money went.',
        'How much was missing?',
        'Two hundred pounds. We counted eight hundred together. Tonight {first} showed me a bank receipt for six hundred. Whoever made that deposit signed it.',
        'I used £200 of the collection to cover a loss in a client’s account. {first} recognised my signature on the receipt. I’d have lost my practice.',
      ],
      [
        'I used to run the mill payroll. The invitation was the first I’d heard of new evidence about Tom.',
        'Did anyone ask you about the payroll tonight?',
        'Yes. {first} wanted to know what we’d have done if the cheques had burned. Cancelled them and written fresh ones, of course. There was no reason to send a man back inside.',
        'Tom was my brother-in-law. I’ve watched my sister struggle to feed his children. Tonight {first} admitted sending him back into that fire for a handful of cheques.',
      ],
      [
        'Someone had been opening accounts in my clients’ names. I hired the agency to find out who. Then the files vanished.',
        'Did you see any of those records here?',
        'I recognised the bills. There were more recent entries too. Ten shillings every Friday in a separate book that {first} had brought along.',
        '{first} found out I’d been borrowing from a client. I paid every Friday to keep it quiet. Then the price doubled. I decided to end it tonight.',
      ],
    ],
    register: 'Yes. I checked the list before I signed. I kept the same set.',
    denial: 'No. Look just above my signature.',
    aftermath: 'I caught myself working out what my wife could live on without me.',
  },
  antiquarian: {
    greeting: '{guest}. Would you mind standing on my right? I’m a little deaf on the other side.',
    opener: 'What were you hoping to find here?',
    stories: [
      [
        'A receipt. We held a sale in my shop to help the hospital. One of my buyers wanted proof his money got there.',
        'Could you account for all the sales?',
        'Every last one. {first} borrowed my book over dinner. With the cash donations added in, we came out £200 above the bank’s figure.',
        'My shop was about to close. I took £200 on the way to the bank. {first} found the receipt and threatened to call the police.',
      ],
      [
        'An explanation for what I found in the mill safe. I opened it the day after the fire and gave evidence about the contents.',
        'What was in the safe?',
        'The wage cheques. Perfectly intact. When I mentioned that tonight, {first} asked if I was quite sure. Then I saw tears.',
        'Tom was my first apprentice. Even after he joined the mill he came by on Sundays to wind the clocks. {first} sent him back in for those cheques. I wanted revenge.',
      ],
      [
        'The agency had been tracing some stolen silver for me. A month after the break-in, somebody offered to sell me my own report.',
        'Did you recognise the person behind the offer?',
        'Tonight I did. {first} asked if I was ready to pay up. Exactly the words used over the telephone.',
        'I’d sold a copy as an original. {first} had both invoices in my file. A year of paying for silence and I was still being asked for more.',
      ],
    ],
    register: 'I did. I remember trying the stamp on a scrap of paper.',
    denial: 'No. I can see one difference straight away.',
    aftermath: 'I kept checking my watch. I can’t tell you what time it was.',
  },
  chauffeur: {
    greeting:
      '{guest}. I drive a hire car in the village. I’ve driven most of these people at one time or another.',
    opener: 'Did the invitation mean anything to you?',
    stories: [
      [
        'Yes. I drove the collection money to the bank. It was in a bag on the back seat. That was months ago.',
        'Did anyone ask about that trip tonight?',
        '{first} did. My log showed the time of the trip and the name of the hospital. We checked the date against the receipt. It was the same day.',
        'I was the one who took the bag into the bank. I took £200 to buy a garage with my brother. {first} had proof and I couldn’t let it reach the police.',
      ],
      [
        'I drove the injured to hospital. The last time I saw Tom he was helping me get a lad into the back seat.',
        'Why did Tom go back inside?',
        'I saw {first} call him over and point at the office. He took off running. At the inquest I said I couldn’t hear what was said. That’s still true.',
        'Tom got my little brother out. He was safe beside me until {first} sent him back for the payroll. I wanted someone to pay for that.',
      ],
      [
        'The agency used my car for surveillance jobs. I was worried about what was in those files. I know a lot of the people they followed.',
        'Did you recognise any of the guests from those jobs?',
        'Yes. I also drove several of them to see {first} on Fridays. They always brought money. One woman had to borrow her fare home.',
        'I’d been selling petrol from my employer’s pumps. {first} found the photographs. I paid every week until tonight. I wanted it to stop for good.',
      ],
    ],
    register: 'Yes. I put mine straight in my coat when I came downstairs.',
    denial: 'No, you’ve got one of those wrong.',
    aftermath: 'I made for the front door, but stopped. I knew how it would look if I ran.',
  },
  columnist: {
    greeting: '{guest}, from the Chronicle. My editor knows I’m here. He’ll be expecting a story.',
    opener: 'What did you think you’d be writing about?',
    stories: [
      [
        'A correction. I printed the total raised for the hospital. People have been telling me I got it wrong.',
        'What was the figure you printed?',
        'Eight hundred pounds. I watched the count myself. Tonight {first} told me the bank only received six hundred.',
        'I took £200 from the collection to settle my gambling debts. I begged {first} for another week to put it back. I was told the police would know by morning.',
      ],
      [
        'Tom Ellis. I covered the inquest. One thing about the verdict has bothered me ever since.',
        'What did the jury get wrong?',
        '{first} swore Tom went back for a child. I’d interviewed the last family out. Every child was already safe. My editor left that out.',
        'Tom was my fiancé. I wrote his obituary using the story {first} told at the inquest. Tonight I learnt he’d been sent in for money. I wanted revenge.',
      ],
      [
        'A break-in at the enquiry agency. I’d been getting offers of very personal stories about people in the village since then.',
        'Who offered you those stories?',
        '{first}. Every Friday I’d get another call telling me to drop a name because somebody had paid up.',
        'My file had receipts for stories I sold to rival papers. {first} wanted ten shillings every Friday to keep my editor from finding out. I couldn’t go on paying.',
      ],
    ],
    register: 'I did. I even wrote down what I got. Occupational habit.',
    denial: 'No. You can check my notes against the book.',
    aftermath: 'I know exactly which photograph the paper will use.',
  },
  correspondent: {
    greeting: '{guest}. I’ve only just come back to England. I had to change trains twice to get here.',
    opener: 'What made this dinner worth the journey?',
    stories: [
      [
        'I organised the hospital appeal overseas. My friends sent money. I owe them an explanation.',
        'Do you know how much the hospital received?',
        'Six hundred pounds. The treasurer confirmed it. {first} spent most of dinner trying to find out who took the collection to the bank.',
        'I used £200 of the collection to get a friend out of prison abroad. {first} found the bank receipt. I couldn’t face my friends knowing what I’d done.',
      ],
      [
        'I grew up next door to Tom Ellis. I was home on leave when the mill burned. I saw his mother this afternoon.',
        'What did she tell you?',
        'She said {first} wanted to see her tomorrow to correct something in the inquest report. She’s read it so many times she can recite it.',
        'Tom brought me up after my father died. {first} finally told me the truth about sending him back for the payroll. I wanted his death paid for.',
      ],
      [
        'My newspaper employed the agency to check sources. When the files went missing, people started coming to me for help.',
        'What kind of help?',
        'Three people wanted to know if we could stop {first} publishing their private affairs. They’d already paid a good deal to keep quiet.',
        'I’d given a false name for a refugee I helped find work. {first} found both names in the files and charged me every week for keeping quiet. I put a stop to it.',
      ],
    ],
    register: 'Yes. Nobody else used them.',
    denial: 'No. Let’s go through it again.',
    aftermath: 'I tried to write down what I’d done. I couldn’t get past the date.',
  },
  curator: {
    greeting: 'I’m {guest}. I look after the botanical gardens in town. This is my first visit to Rookwood.',
    opener: 'What brought you here tonight?',
    stories: [
      [
        'I ran the flower stall for the hospital appeal. Someone suggested I kept part of the money to pay my gardeners.',
        'Who asked about the wages?',
        '{first} did. I brought the pay book to dinner. The gardens paid every penny. That still leaves two hundred pounds missing.',
        'I took £200 from the collection to pay for a boiler for my own nursery. I meant to replace it by spring. {first} was going to the police.',
      ],
      [
        'The invitation mentioned Tom. I looked after the children outside the mill during the fire. I’ve never understood why he went back inside.',
        'Could a child still have been inside?',
        'We counted them twice and had everyone. I told {first} before the inquest. Then I read a very different account in the paper.',
        'Tom was my younger brother. I’d been telling his little boys he died saving a child. Then {first} admitted sending him in for the payroll. I wanted revenge.',
      ],
      [
        'We used that agency to check references. One of my gardeners begged me to come. She was frightened of {first}.',
        'What had happened between them?',
        '{first} had found an old dismissal in her file and wanted money to keep it from me. I told her the job was hers whatever it said.',
        'I’d used a false reference to get work at the gardens. {first} found it in my file. Ten shillings a week and I’d run out of things to sell.',
      ],
    ],
    register: 'Yes. My hands were still damp when I put the gloves on. I kept them with the other things.',
    denial: 'No, I’m certain of that.',
    aftermath: 'There was a bit of lining under my nail. I couldn’t get it out.',
  },
  debutante: {
    greeting: 'I’m {guest}. I’d like to give my own statement. People have a habit of speaking for me.',
    opener: 'Why did you come without knowing who invited you?',
    stories: [
      [
        'I was secretary for the hospital appeal. I was the only one who knew shorthand. {first} asked me to bring my notebook.',
        'What did you look up for {victim}?',
        'The total from our first collection. Eight hundred pounds. I still have the sheet we all signed before the bag went off to the bank.',
        'I took £200 from the bag to pay my brother’s debts. {first} gave me until tonight to put it back. I didn’t have it.',
      ],
      [
        'I helped take statements after the fire. Once, when we were talking about Tom Ellis, {first} asked me to leave something out.',
        'What were you asked to leave out?',
        'A question about whether Tom’s family knew he’d gone back for the wages. I can show you the exact words. I kept the shorthand.',
        'Tom and I were going to be married in the spring. {first} sent him into a burning building for money. I wanted to take a life in return.',
      ],
      [
        'My guardian had the agency follow me for a month. I wanted my file back. {first} had already offered to sell me a copy.',
        'What did {victim} want for it?',
        'Ten shillings every Friday. I asked how many Fridays. I never got an answer.',
        'I’d signed my guardian’s name on a contract. {first} found it and made me pay every Friday. I’d sold the last of my jewellery.',
      ],
    ],
    register: 'Yes. That’s my signature at the end of the line.',
    denial: 'No. Please look again.',
    aftermath: 'I wanted my mother. I haven’t asked for her in years.',
  },
  magician: {
    greeting: '{guest}. I do a stage act. Tonight I was here as a guest, same as everyone else.',
    opener: 'Did you recognise anything in the invitation?',
    stories: [
      [
        'Yes. I put on the hospital benefit. We counted the takings on stage so everyone could see. {first} asked me about it tonight.',
        'What did {victim} think you might have seen?',
        'Someone switching the bags. I told {first} it would have been easier to take the money later. Nobody checked the bag again until it reached the bank.',
        'I took £200 from the bag to keep my company on the road. {first} had the receipt. If that came out I’d never work again.',
      ],
      [
        'Tom’s name. The night of the fire I was doing tricks to keep the children busy while their parents came looking for them.',
        'Could you see Tom from where you stood?',
        'Yes. I saw him get as far as a car. Then I heard {first} call out about the wages. Tom ran back inside.',
        'Tom was my old stage partner. He took the mill job when his daughter was born. I couldn’t let {first} get away with sending him back in for money.',
      ],
      [
        'I knew the agency. They investigated a theft at my theatre. A few weeks after the break-in, {first} asked to borrow my copying press.',
        'What did {victim} want to copy?',
        'Reports from the agency. I asked why. {first} said people paid better if they thought you still had a spare.',
        'I’d insured the same props twice. {first} found both policies and made me pay every Friday. Tonight the price went up again.',
      ],
    ],
    register: 'Yes. I kept the same set all evening. No tricks with those.',
    denial: 'No. There’s one thing that doesn’t fit.',
    aftermath: 'For once I had no idea what to do with my hands.',
  },
  surgeon: {
    greeting: 'Dr {last}. Retired now. I’ve asked the others to leave the scene alone.',
    opener: 'Why did you think the invitation was meant for you?',
    stories: [
      [
        'I served on the hospital board. My patients gave generously to that collection. They deserve to know where the money went.',
        'Did anyone ask you about hospital expenses?',
        'Yes. {first} was trying to account for £200 in fees. We’d agreed to waive those fees before the appeal began.',
        'I took £200 from the collection to settle a private claim against me. {first} had the deposit slip. I couldn’t face my patients hearing what I’d done.',
      ],
      [
        'I treated Tom Ellis before he went back inside. I had to go over it all with {first} again at dinner.',
        'What did you remember about Tom?',
        'He was quite safe outside. I’d just dressed his hand when {first} called him over. He died in the office, beside the safe.',
        'Tom was my son. He took his mother’s name. I’d got him out alive and {first} sent him straight back in for the payroll. I wanted revenge.',
      ],
      [
        'A patient told me the agency had a copy of her medical certificate. I came to see how many others there were.',
        'How did your patient know about the copy?',
        '{first} showed it to her and asked for ten shillings a week to keep an old diagnosis from her employer.',
        'I’d passed a sick man as fit for work. {first} found the certificate. A year of payments bought me a week of silence at a time. I decided to end it.',
      ],
    ],
    register: 'I did. If you can’t read the signature, I’m afraid that’s quite usual.',
    denial: 'No. There’s a discrepancy there.',
    aftermath: 'I could have summoned help after the first attack. Instead, I left.',
  },
  vocalist: {
    greeting: 'I’m {guest}. Would you come a little closer? I’m not sure my voice will carry just now.',
    opener: 'What persuaded you to come to dinner?',
    stories: [
      [
        'I sang at the hospital benefit. Afterwards there was a rumour I’d charged a fortune. I wanted to clear that up.',
        'Did anyone at dinner ask what you were paid?',
        'Yes. {first} was looking for a fee of £200. I sang for nothing. I’d remember a fee like that.',
        'I took £200 from the collection to buy my way out of a contract. {first} had the bank receipt and meant to give it to the police.',
      ],
      [
        'Tom’s mother asked me to come. I sang at his funeral. She hoped I’d find out why the inquest was being questioned.',
        'Did she mention any of the guests by name?',
        'Yes. She said {first} had asked to speak to her about the last few minutes before Tom went back into the mill.',
        'Tom was my mother’s little brother. He taught me every song I know. When {first} admitted sending him back in for the payroll I wanted to make it hurt.',
      ],
      [
        'My manager used that agency to check up on us. My accompanist has been borrowing money from me since the files disappeared.',
        'Did he say what he needed the money for?',
        'To pay {first} ten shillings every Friday. There was something in his file that could have cost him his job.',
        'The agency had my first contract on file. I’d lied about my age. {first} made me pay every week to keep it from my manager. Tonight I’d had enough.',
      ],
    ],
    register: 'Yes. I put everything in my handbag when I finished writing.',
    denial: 'No. I remember exactly what I had.',
    aftermath: 'I kept humming the same four bars over and over.',
  },
} satisfies Record<string, Voice>
