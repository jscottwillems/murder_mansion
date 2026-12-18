# Rookwood artwork

The title backdrop and curtain panel came from the built-in image generation tool. The game reuses the project’s original character sheets, furnishings, floors, light fixtures, evidence art and recordings. Runtime compression leaves the source artwork intact.

## Room walls

The built-in image generation tool produced three wall atlases. Each request used the common prompt below, followed by the window prompt for the first two atlases only, then the corresponding row descriptions. Each row is saved as a separate PNG in `public/assets/walls/` under its room ID. The game packs a full-width WebP for each room. When replacing a painting, check the pane positions in `game/rain.ts` against the new windows.

### Common prompt

Use case: illustration-story. Asset type: production 2D side-view adventure game wall texture atlas for a gothic English country house murder mystery, 1931. Landscape 1792x1056 image filled edge to edge with exactly THREE equally tall wide horizontal strips stacked vertically flush with NO gaps, borders, margins or captions. Each strip is a different complete panoramic INTERIOR WALL elevation, ratio 5.1 to 1, perfectly straight-on orthographic. Each spans from a narrow carved cornice at the very top to skirting board at the very bottom. Absolutely zero visible floor, ceiling, side walls, perspective or corners. Only architecture. No furniture, no lights or lamps, no people, no paintings or framed pictures, no doors, no props, no writing. Sumptuous highly detailed hand-painted realism with crisp fine ink contours and tactile brushwork, antique illustrated mystery novel quality, rich jewel tones and warm textured highlights on carved edges, deep dimensional recesses, nuanced age and wear, gorgeous ambient occlusion. Night scene, softly lit from warm unseen lamps at the sides, cool shadows, legible midtones. Fine detail at game scale.

### Window prompt

Each of the three walls has exactly TWO identical tall rectangular mullioned windows, symmetrically centered at ONE THIRD and TWO THIRDS of image width, each glass area about 10 percent of the full width, reaching from the cornice to the dado. Through every window a moody rainy midnight landscape with luminous steel-blue storm clouds and silhouettes of distant trees behind delicate leaded glass. Elegant open curtains frame the windows leaving the glass clear. The broad stretches of wall to left, middle and right must be solid decorated wall surface.

### Study, dining, suite

TOP THIRD: a gentleman's study with forest green and muted gold William Morris oak leaf and acorn patterned wallpaper, walnut pilasters and deeply carved warm dark wood paneling on the bottom third, heavy oxblood velvet drapes with bullion tassels.

MIDDLE THIRD: magnificent Jacobean dining hall with tall elaborate carved oak linenfold panels separated by slender fluted pillars, inset russet red brocade upper panels and wine red swags, brass accents.

BOTTOM THIRD: romantic master bedroom with dusty rose antique silk wallpaper painted with sprays of delicate pale climbing roses and leaves, ivory and antique gold rococo wainscot and pink velvet drapes.

### Ballroom, library, kitchen

TOP THIRD: a grand ballroom with opulent muted violet silk walls inset in soaring French rococo boiserie, stucco ornament and delicate gold filigree mouldings, deep plum and gold tasseled swags, ornate cream dado.

MIDDLE THIRD: a rich library with peacock teal and gold Arts and Crafts botanical wallpaper, tall carved panelled black walnut wainscoting, pilasters and inlaid gold borders, dark teal swag drapery. No bookshelves.

BOTTOM THIRD: the manor kitchen, NO CURTAINS, tall bare black metal casement windows set into a beautiful aged cream glazed subway tile wall, slightly uneven patina, narrow decorative Victorian blue and cream floral tile frieze and dark bottle green glazed tile lower wall up to sill height, slim dark wood beams at top.

### Gallery, conservatory, cellar

These are THREE DIFFERENT unique panoramic skins.

TOP THIRD: A portrait gallery wall fully covered in luxurious crimson red and gold floral damask wallpaper above a low carved mahogany dado. Five broad equal vertical bays of red damask set between slim gilt fluted pilasters, restrained ornate gold borders on each, NO pictures, NO windows. Empty wallpaper only in the panels, paintings to be hung later.

MIDDLE THIRD: A Victorian glasshouse wall entirely composed of EIGHT slender arched glass window bays side by side, intricately scrolled dark wrought iron filigree spandrels and slender green verdigris iron supports and leaded mullions, over a low weathered stone plinth. Rain-wet glass overlooking silhouettes of layered misty trees in a moonlit English garden against luminous turquoise-blue night storm clouds. A few delicate ivy tendrils at edges. No indoor plants.

BOTTOM THIRD: A solid medieval wine cellar masonry wall with three large blind arches of aged hand-hewn stone, filled in with rough irregular stacked fieldstones, dim and damp with hints of warm amber and slate-blue light, rich stone relief texture, small patches of moss and salt staining. No openings, no windows, no torches, no barrels.

## game/rookwood.png

Create a striking wide 16:9 full bleed title screen BACKGROUND PAINTING for an exquisitely crafted 1930s murder mystery video game. No typography anywhere. Wide landscape illustration. Moonlit gothic English country house on a rainy night. Bold, romantic, dark, crisply detailed hand-painted 2D adventure game key art, fine dry-brush and graphic novel ink details with deep blue-black silhouettes, theatrical moonlit petrol teal mist, dramatic clouds. Composition very important: the LEFT 40 percent of frame is deep inky blue-black negative space of shadowed woods, with subtle silhouettes of gnarled tree branches around upper left, very dark and calm, suitable for later title overlay. On the RIGHT half, a large unmistakable elaborate imposing Victorian English stone manor with many dramatic gables, turrets, chimneys, ironwork, ivy, and many inviting luminous honey amber lit windows. A large creamy pale golden full moon backlights a spire above the roof, with a few small rooks flying across. Wet winding driveway reflects the light of warmly glowing gas lanterns, open wrought iron gates, a small black vintage 1930 sedan parked outside. A single mysterious dark slender detective in long trench coat and fedora seen from behind on the drive in the lower right third, looking toward the house. Foreground clusters of rich dark crimson roses, thorny vines, and silhouetted leaves frame the bottom corners. Strong dramatic light separation and gorgeous painterly detail, sophisticated limited palette, vintage illustrated mystery novel cover, atmospheric layers. No text, no lettering, no logos, no UI, no border, no watermark.

## game/velvet.png

Generate a SQUARE, full bleed realistic material plate for a 1931 gothic noir theatre adventure game. This is one single LEFT HALF of a closed grand stage curtain, perfectly FRONT ON at eye level, a wall of sumptuous dark blood red and oxblood burgundy crushed silk velvet, draped all the way from the top edge to bottom edge, tiny sparse antique gold embellishments ONLY ALONG THE RIGHTMOST 4 percent. Deeply theatrical rich atmosphere. Heavy hanging fabric has 7 to 9 large naturally irregular undulating vertical pleats running the entire height, softly twisting and widening under gravity, some very deep near-black creases and some broad dramatically lit crimson ridges. Realistic velvet nap with directional sheen, fine textile grain, hints of distressed damask jacquard pattern woven tone-on-tone into the highlights. Strong low-key cinematic side lighting, cold dark shadows, vignetted dusky tones at the top and bottom, subtle film grain, moody old cinema feel, rich beautiful tactile dimensionality, very high detail. On the very RIGHT edge ONLY, a narrow antique tarnished metallic gold embroidered theatrical floral vine trim with Art Deco diamond accents, vertical, straight, perfectly parallel to right edge, runs continuously from top edge to bottom edge. Left edge only velvet. No other borders, no horizontal trim. The velvet fills the entire image with no openings. No swags, no tassels, no tied back curtains, no centre seam, no gaps, no parting, no props, no floors, no walls, no stage, no rails or ceiling, no people, NO text or logos, no emblem or plaque. A convincing period film still.
