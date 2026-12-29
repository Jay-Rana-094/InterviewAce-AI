/*
 * wordlist.js
 * -----------
 * The English vocabulary for the tech-aware spell-checker
 * (spellcheck.js). There is no /usr/share/dict on the deployment VM
 * and the engine is dependency-free, so the wordlist is bundled here:
 * ~4,000 of the most common English base forms, organised by class.
 *
 * Base forms are enough because acceptance is morphological, not
 * literal (see spellcheck.js): a token is accepted if it, its stem, or
 * a generated variant (plurals, -ed, -ing, -ly, -er...) is known. So
 * "developments", "quickly" and "stronger" are all accepted from the
 * base entries "development"-family stems, "quick" and "strong"
 * without listing every inflection.
 *
 * EXTRA_WHITELIST holds words a resume legitimately contains that a
 * general dictionary would flag: Indian cities/states, common Indian
 * names (candidates write them at sentence starts), and tech terms
 * that are not dictionary skills. Dictionary skill names/aliases are
 * whitelisted separately in analyzer.js, straight from
 * skillsDictionary.js, so the two can never drift apart.
 */

const WORDS_FUNCTION_AND_VERBS = `the of and a an in is it you that he she we they
i me him her us them my your his its our their mine yours
ours theirs this these those am are was were be been being have has
had having do does did doing done will would shall should can could may
might must ought for on with as by at from to into onto upon
over under above below between among through during before after since until while when
where which who whom whose what why how but or nor so yet although
because unless whereas if then else than both either neither not no yes very
too also just only even still already always never often sometimes rarely ever about
across against along around behind beside besides beyond down inside like near off out
outside past per plus regarding round toward towards via within without according one two
three four five six seven eight nine ten eleven twelve first second third fourth
fifth sixth seventh eighth ninth tenth hundred thousand million billion dozen half quarter double
single monday tuesday wednesday thursday friday saturday sunday january february march april june july
august september october november december today tomorrow yesterday morning evening night afternoon week month
year daily weekly monthly annual hourly say get make go know take see come
think look want give use find tell become leave feel put bring begin keep
hold write stand hear let mean set meet continue learn change lead understand watch
follow stop create speak read allow add spend grow open walk win teach offer
remember consider appear buy wait serve die send expect build stay fall cut reach
kill remain suggest raise pass sell require report decide pull return explain hope develop
carry break receive agree support hit produce eat cover catch draw choose cause point
listen realize place close involve seek throw fit present compare increase accept achieve acquire
act adapt address admit adopt advance advise affect afford aim allocate announce answer apologize
apply appoint appreciate approach approve argue arise arrange arrive ask assist associate assume assure
attach attempt attend attract avoid award aware back bake balance ban bandage bank bare
bargain base bathe battle bear beat beg behave believe belong bend benefit bet bid
bind bite blame bleed bless blind block blow boil borrow bounce bow branch breathe
bridge broadcast brush burn burst bury calculate call calm camp cancel capture care carve
cast cease celebrate challenge charge chase chat check cheer chew chop circle claim clap
clarify classify clean clear climb coach collect combine comfort command comment commit communicate compete
complain complete compose concentrate concern conclude conduct confirm confuse connect consent consist contain contribute
convert cook copy correct cost count crack crash credit cross crush cry cure curl
curve cycle damage dance dare deal debate decorate decrease defeat defend define delay delete
deliver demand demonstrate depend describe desert deserve design destroy detail detect devote differ dig
direct disappear discover discuss dismiss display distribute divide document doubt download drag dream dress
drift drill drink drive drop drown dry dust earn echo educate elect eliminate embarrass
embrace emerge employ empty enable encounter end engage enhance enjoy enroll ensure enter entertain
escape establish estimate evaluate examine exceed exchange excite excuse exercise exist expand explode export
expose express extend face fade fail faint fancy fare farm fascinate fashion fasten fear
feature feed fence fetch fight figure file fill film filter finance finish fire firm
fix flash float flood flow fly focus fold fool forbid force forecast forget forgive
form forward frame freeze frighten fry fulfill function fund gain gamble gather gaze generate
gesture gift glance glare glow glue govern grab grade graduate grant grasp greet grin
grip guarantee guard guess guide handle hang happen harm harvest hate head heal heat
help hide hire hollow hunt hurry hurt identify ignore illustrate imagine impact implement import
impose improve include indicate infect influence inform inject injure insert inspect inspire install instruct
insult intend interact interest interfere interpret interrupt introduce invent invest invite iron isolate issue
itch join joke judge jump justify kick kiss knock label labor lack land last
laugh launch lay lean lecture lend lessen level lie lift light limit link liquid
live load loan locate lock log long lose love lower maintain manage mark marry
match matter measure melt memorize mention merge mess migrate milk mind miss mix moan
model modify monitor move multiply murder name narrate need neglect negotiate nod nominate note
notice notify number obey observe obtain occur offend omit operate oppose organize originate overcome
owe own pack paint pamper panic park part participate paste patch pause pay peel
perform permit persuade photograph pick picture pierce pile pilot pinch plan plant play please
pledge plot plug polish poll ponder possess postpone pour practice praise pray preach predict
prefer prepare preserve press pretend prevent print proceed profess promise prompt pronounce propose protect
prove provide publish pump punish purchase pursue push qualify question quit quote race rain
react rear recall recognize recommend record recover recycle reduce refer reflect reform refuse regard
register regret regulate reject relate relax release relieve rely remark remind remove render rent
repair repeat replace reply represent request rescue resemble reserve resign resist resolve respect respond
rest restore restrict retain retire reveal review reward ride ring rinse rise risk rob
rock roll roof rub ruin rule run rush sack sail satisfy save scale scan
scare scatter schedule scold score scratch scream search seat secure seem seize select sense
separate settle sew shake share shave shed shelter shift shine ship shock shoot shop
shout show shrink shut sigh sign signal signify silence simplify sing sink sit sketch
ski slam sleep slice slide slip slope slow smell smile smoke snap snatch sneeze
sniff snore snow soak solve soothe sort sound spare specify spell spill spin split
spoil sponsor spot spray spread spring squeeze stab stain stamp stare start state steal
steer stem step stick stir stitch store strain strap strengthen stretch strike strip stroke
struggle study stuff submit succeed suffer suit summarize supply suppose surface surge surprise surround
survey survive suspect sustain swallow swear sweep swell swim swing switch symbolize tackle talk
tame tap target taste tax tear tease telephone tempt tend terminate test thank thaw
thirst threaten tick tie tighten till time tip tire title toast tolerate tour trace
trade train transfer transform translate transmit transport trap travel treat tremble trick trim trip
trouble trust try tug tumble tune turn twist type undergo undertake undo unify unite
unlock update upgrade urge utilize utter value vanish vary venture verify view visit voice
volunteer vote wade wake wander ward warm warn wash waste water wave weaken wear
weave wed weigh welcome weld whisper whistle widen wind wipe wish withdraw witness wonder
work worry worship wrap wreck wrestle wriggle wrinkle yawn yell yield abandon abolish absorb
accelerate access accommodate accompany accomplish account accuse acknowledge adjust administer admire advertise advocate agency
agenda alarm ally alter amend amount analyze anticipate appeal appropriate arrest articulate assemble assess
assign attack attribute audit authorize automate avail bestow betray board bolt bond boost bother
bound boycott breach breed brief broaden browse bubble budget burden campaign catalogue categorize champion
cherish circulate cite clip code collapse collide commence commute compel compile compound comprehend compromise
compute condemn confer confess configure conflict congratulate conquer conserve consolidate constitute construct consult consume
contact contemplate contend contest contract contradict control convey convince cooperate coordinate cope correspond counsel
counter couple course craft criticize cultivate curse customize decay declare decline dedicate delegate denote
depart deploy deposit deprive derive descend desire detach determine devise diagnose diagram dial differentiate
diminish disable discipline disclose disconnect discount dispose dispute disrupt distinguish disturb divert donate draft
drain dump duplicate ease edit elevate embark embody emit empower enact encourage endorse endure
enforce enlarge entitle equip erase evoke evolve exclude execute exhaust exhibit expedite exploit explore
extract fabricate facilitate familiarize favor flee fluctuate foresee formulate foster furnish glimpse halt harass
harness heap hesitate highlight hinder honor hook horrify host idle imitate impart imply impress
inaugurate incorporate index induce infer inherit initiate innovate inquire insulate integrate intercept intervene interview
intimidate invoke lament lease leverage liberate license list lodge lounge magnify maneuver manipulate manufacture
map market maximize mediate mentor merit mimic minimize mistake mobilize mock moderate monopolize motivate
mount navigate nourish nurture occupy offset optimize orchestrate orient outline pace parade patrol penetrate
perceive persist petition pioneer plead portray precede prescribe presume prevail prioritize process profile promote
protest provoke quantify radiate rally reassure reconcile recruit refine refresh reinforce renew reproduce resort
retrieve revise rid rival rotate sacrifice scheme screen shape shorten simulate smash soar spark
stabilize stimulate streamline stress strive subscribe supervise suppress thrive track triumph tutor validate veto
vow`;


const WORDS_NOUNS = `time year people way day man woman child world life hand part place case
week company system program question work government number night point home water room mother
area money story fact month lot right study book eye job word business issue
side kind head house service friend father power hour game line end member law
car city community name team minute idea body information back parent face others level
office door health person art war history party result change morning reason research girl
boy moment air teacher force education ability absence accident account achievement acid action activity
actor actress addition address administration advantage adventure advice affair agency agenda agent agreement aid
aim airport alarm album alcohol alert algebra algorithm alliance allocation allowance ally alphabet alternative
altitude amount analysis ancestor angle animal anniversary announcement answer anxiety apartment apology apparatus appeal
appearance apple application appointment appreciation approach approval architecture argument arm army arrangement arrest arrival
arrow article artist aspect assessment asset assignment assistance associate assumption athlete atmosphere attack attempt
attention attitude audience author authority automatic autumn average award awareness baby background badge bag
balance ball band bank bar barrier base basis basket bath battle bay beach beam
bean bear beauty bed beer beginning behavior belief bell belt bench benefit berry bicycle
bid bill biology bird birth bit blade blame blanket blast blind block blood blow
board boat boil bolt bomb bond bone bonus boost boot border boss bottle bottom
boundary box brain branch brand brass brave bread break breath breeze brick bride bridge
brief brightness brother brow brush bubble bucket budget bug building bulb bulk bullet bundle
burden burn burst bus bush butter button buyer cable cake calculation calendar calm camera
camp campaign campus canal cancer candidate candle canvas capability capacity capital captain capture carbon
card care career carpet carriage carrier carrot carry cart cash castle casualty catalogue category
cattle cause caution cave ceiling celebration cell cemetery cent center century ceremony chain chair
chalk challenge champion chance channel chapter character charge charity chart chase chat cheap check
cheese chemical chest chicken chief choice church cigarette circle circumstance citizen civil claim class
clause clay clerk click client cliff climate clinic clock cloth cloud coach coal coast
code coffee coin collapse collar colleague collection college color column combat combination comedy comfort
command comment commerce committee comparison competition complaint component composition computer concentration concept concert condition
conduct conference confidence conflict confusion congress connection consent consequence conservation consideration consistency constant construction
consultant contact container content contest context contract control conversation conversion cook cookie cooking copy
core corner corporation correction cost cottage cotton couch council counsel count county couple courage
course cousin cover coverage crack craft crash cream credit crew crime crisis criterion critic
crop cross crowd crown crucial cry culture cup cure curiosity current curtain curve customer
cycle damage dance danger date daughter dawn deadline deal death debate debt decade decision
deck declaration decline decoration decrease dedication deed defeat defence defense deficit definition degree delay
delivery demand democracy demonstration density department departure deposit depression depth deputy description design desire
desk detail detection determination development device diagram dialogue diamond diary diet difference difficulty dimension
dinner direction director dirt disability disaster discipline discount discovery discussion disease dish dismissal display
distance distribution district diversity division doctor document dog domain dose doubt download dozen draft
drag drama drawer dream dress drift drill drink drive driver drop drum duck dust
duty eagle ear earth ease east echo economy edge edition editor effect efficiency effort
egg elbow elder election element elephant elevator elite email embarrassment emergency emission emotion emphasis
empire employee employer employment encounter enemy energy engine engineer english enhancement enjoyment enterprise entertainment
enthusiasm entrance entry envelope environment episode equality equation equipment era error escape essay essential
establishment estate estimate ethics evaluation event evidence examination example exchange excitement excuse exercise exhibition
existence exit expansion expectation expense experience experiment expert explanation explosion export exposure extension extent
fabric facility factor factory faculty failure faith fall fame family fan fancy fare farm
fashion fate fault favor fear feather feature february fee feedback feeling fellow fence festival
fever fiber fiction field figure file film filter finance finger finish fire firm fish
fitness flag flame flash flat flavor fleece fleet flesh flight float flood floor flour
flow fluid focus fog fold folk food foot forecast foreign forest form format fortune
forum forward foundation frame framework freedom freeze frequency frog front frost fruit fuel function
fund funeral furniture future gain galaxy gallery gap garage garbage garden gas gate gathering
gear gender gene general generation genius genre gesture ghost giant gift girlfriend glass glimpse
globe glory glove goal goat god gold golf good governor grace grade grain grant
grape graph grasp grass gravity gray great green greeting grief grocery ground group growth
guarantee guard guess guest guide guilt guitar gun guy habit hair half hall handle
happiness harbor harm harmony harvest hat hate hazard headline heart heat heaven height helicopter
hell helmet help herb heritage hero hesitation hide highway hill hint hip hire hobby
hockey hole holiday hollow honey honor hook hope horizon horn horror horse hospital host
hotel household however human humor hunger hunt hurry hurt husband hut ice icon ideal
identity ignore illness image imagination impact implication importance impression improvement incentive incident income increase
index industry infant infection inflation influence ingredient initial injury inner input inquiry insect inside
insight insist inspection inspiration installation instance instruction instrument insurance intellectual intelligence intention interaction interest
interface interior internal internet interpretation intervention interview introduction invasion invention investment invitation involvement iron
island item jacket jail january jazz jeans jet jewel join joint joke journal journey
joy judge juice july jump june junior jury justice kangaroo keen kernel key kick
kid kidney kingdom kiss kitchen knee knife knock knowledge label labor ladder lady lake
lamp land landscape lane language lap large laser last late laugh laundry lawn lawsuit
layer leader leadership leaf league lean learning leather lecture left leg legal legend leisure
lemon length lens lesson letter liability liberty library license lid lift light lightning limb
limit link lion lip liquid list literature little load loan lobby lobster local location
lock log logic loneliness long look lord loss love lover luck luggage lunch lung
luxury machine magazine magic mail main maintenance major majority makeup male mall management manner
manufacturer many map margin marine market marriage mask mass master match material mathematics matter
maximum mayor meal meaning measure meat mechanism media medicine medium meeting memory mental mention
menu mercy merit mess metal meter method middle might mile milk mill mind mine
minimum minor miracle mirror miss missile mission mistake mix mode model modest mom monitor
monkey monster mood moon moral mortgage most motion motor mount mountain mouse mouth move
movement movie mud muscle museum music must mutual mystery myth nail narrative nation native
nature navy near neck need needle negative neglect neighbor neighborhood neither nerve nest net
network neutral never news newspaper next nice noble noise nomination none noodle noon norm
north nose note nothing notice notion novel now nuclear nurse nut oak object obligation
observation occasion occupation ocean odd offense offer officer official oil ok old olympic once
onion online only open opera opinion opponent opportunity opposite option orange orbit order ordinary
organ organic organization origin other outcome outfit outline output outside oven overall owner oxygen
pace pack package page pain paint pair palace palm pan panel panic pant paper
parade park participant partner passage passenger passion past patch path patience patient pattern pause
payment peace peak peanut pearl peasant peculiar penalty pencil pension pepper percent perception perfect
performance perfume period permission personality perspective pet phase phenomenon philosophy phone photo phrase physical
piano pick picture pie piece pig pigeon pile pilot pine pink pioneer pipe pitch
plain plan plane planet plant plastic plate platform play player please pleasure plenty plot
plus pocket poem poet poetry pole police policy poll pollution pool poor pop popular
population port portion pose position possession possibility post pot potato potential pound pour poverty
powder practice praise prayer precedent precision prediction preference pregnancy premise preparation presence present president
press pressure pretend price pride priest primary prime principal principle print prior priority prison
privacy private prize problem procedure process produce product profession professor profile profit progress project
promise promotion proof property proposal prospect protect proud prove psychology public publication publisher pull
pulse pump pupil purchase purity purpose purse push puzzle quality quantity quarter queen queue
quick quiet quit quote rabbit race radio rail rain raise range rank rapid rare
rate ratio raw reach reaction reader reading ready real realm rear rebel recall receipt
receive recipe recognition recommendation record recovery recycle reduction reference reflection reform refrigerator refuge refusal
region register regret regulation rehabilitation reign reinforcement relation relative release relief religion rely remain
remark remedy reminder remote removal rent repair repeat replacement reply report republic request requirement
rescue resemblance reservation resident resistance resolution resort resource respect response responsibility rest restaurant restore
restriction resume retail retain retirement return revenue review revolution reward rhythm rib rice rich
rid ride rifle rig ring riot rise risk river road roast robot rock rocket
role roof root rope rose rough round route routine row rub rude rug rule
rumor run rural rush sack sad safe sail saint salad salary sale salt sample
sanction sand satisfaction sauce save saving scale scandal scan scenario scene schedule scheme scholar
school science scope score scratch screen script sculpture sea search season seat secret section
sector security seed segment selection self seller seminar senate senior sense sentence separate sequence
series serious session set setting settlement severe shade shadow shall shame shape share shark
sharp sheet shelf shell shelter shift shine ship shirt shock shoe shoot shop shore
short shot shoulder shout show shower shut sick sigh sight sign signal significance silence
silk silly silver similar simple sin singer single sink sir sister site situation size
ski skill skin skirt sky slave sleep slice slide slight slim slip slope slow
small smart smell smile smoke smooth snake snap snow soap soccer society sock soda
sofa soft software soil solar soldier solid solution son song soon sophisticated sorry sort
soul sound soup source south space spare speaker special species speech speed spell sphere
spill spin spirit split spokesman sponsor spoon sport spot spouse spray spread spring square
squeeze stability stable stadium staff stage stair stake stamp stand standard star stare start
state statement station status stay steady steak steal steam steel steep stem step stick
still stir stock stomach stone stool stop storage store storm stove straight strain stranger
strap strategy stream street strength stress stretch strike string strip stroke structure struggle student
studio stuff style subject submit substance suburb success succession suffer sugar suggestion suit summer
summit super supermarket supply support supreme surface surgery surprise survey survival suspect sustain swallow
sweat sweep sweet swim swing switch symbol symptom table tactic tail take tale talent
talk tank tap tape target task taste tax taxi tea teach tear technical technique
technology teen telephone telescope temperature temple temporary ten tendency tennis tension tent term terrace
territory terror test text thank theater theft theme theory therapy thesis thick thief thing
think third thirst thought thousand threat three throat through throw thumb thursday ticket tide
tie tiger tight tile till timber tin tiny tip tire title toast tobacco today
toe together toilet tomato tomorrow ton tone tongue tonight tool tooth top topic toss
total touch tough tour towel tower town toy trace track trade tradition traffic trail
train transfer transform transition translate transmission transport trap trash travel tray treasure treat treaty
tree trend trial tribe trick trigger trim trip troop trouble truck true trunk trust
truth try tube tuition tumble tune tunnel turkey turn tutor tv twelve twenty twin
type typical ugly ultimate umbrella uncle undergo unemployment uniform union unique unit universe unknown
unlock update upgrade urban urge usage use user usual utility vacation valley value van
variety various vary vast vegetable vehicle vendor venture venue verdict version vessel veteran victim
victory video view village violence virgin virtual virus visible vision visit visual vital voice
void volcano volume volunteer vote voyage wage waist wait wake walk wall wander want
ward warm warning wash waste watch wave weak wealth weapon wear weather wedding weekend
weigh welcome welfare west whale what wheat wheel when where which while whisper white
whole whom whose why wide wife wild will win wind window wine wing winner
winter wipe wire wisdom wise wish witness wolf wonder wood wool worker worry worship
worth wound wrap wrist write writer writing wrong yard yell yellow yesterday yield yoga
young youth zone zoo`;

const WORDS_ADJECTIVES_AND_MORE = `able abroad absent absolute academic acceptable accessible accidental accurate accustomed acid active actual acute
additional adequate adjacent administrative advanced adverse aesthetic afraid aggressive agile agreeable ahead alert alive
allergic allied alone aloud alphabetical alternative amazing ambitious ample ancient angry annual another anxious
apart apparent applicable appropriate approximate arbitrary architectural armed aromatic artificial artistic ashamed asleep assertive
assessable associated athletic atomic attractive audible authentic automatic autonomous available average awake aware awful
awkward back backward bad balanced bare basic beautiful becoming beneficial bent best better bewildered
big bilingual biological bitter bizarre black blank bleak blind blond bloody blue blunt bold
bony bored boring bottom bound brave brief bright brilliant brisk broad broken brown brutal
bubbly busy calm capable capital careful careless casual categorical cautious central certain challenging characteristic
charitable cheap cheerful chemical chief childish chilly circular civil civilized classic classified clean clear
clever clinical close closed cloudy clumsy coarse cold collective colorful comfortable commercial common compact
comparable compatible competent complete complex complicated composed comprehensive concerned concrete confident confidential confused conscious
consecutive conservative consistent constant constructive contemporary content continual continuous convenient conventional convincing cool cooperative
coordinate correct costly courageous courteous crazy creative credible critical crucial cruel cultural curious current
customary cute daily damaged dangerous dark deadly deaf dear decent decisive decorative deep defective
defensive definite delicate delighted demanding democratic dense dependent depressed descriptive desirable detailed determined developed
different difficult digital diligent diplomatic direct dirty disabled disastrous discreet distinct distinguished diverse dizzy
domestic dominant double doubtful dramatic drastic dreadful dry dual dull durable dynamic eager early
earnest easy eccentric economic economical ecstatic edible educated effective efficient elaborate elastic electric elegant
elementary eligible elite embarrassed eminent emotional empty enchanted encouraging endless energetic engaged enhanced enormous
enough entire environmental equal equivalent essential established estimated ethical ethnic evident exact excellent exceptional
excessive exciting exclusive executive exemplary exhaustive existing exotic expected expensive experienced experimental expert explicit
explosive extensive external extra extraordinary extreme fabulous faint fair faithful fake false familiar famous
fancy fantastic far fascinating fashionable fast fat fatal favorable fearful feasible federal feeble female
fertile festive few fictional fierce fiery final financial fine firm first fiscal fit fixed
flat flawless flexible floral fluent focal focused fond foolish foreign formal former fortunate forward
fragile fragrant frank free frequent fresh friendly frightened front frozen fruitful full functional fundamental
funny furious further future gainful general generous gentle genuine giant gifted glad glamorous global
glorious glossy good gorgeous graceful gradual grand grateful grave gray great greedy green grey
grim gross grotesque grounded growing guilty habitual hairy half handmade handsome handy happy hard
harmful harmonious harsh hasty hateful healthy hearty heavy helpful helpless herbal heroic hesitant hidden
high hilarious historical hollow holy homeless honest honorable hopeful horrible hospitable hot huge human
humble humorous hungry hurt husbandly husky hygienic icy ideal identical idle ignorant illegal ill
illiterate illustrated imaginary immediate immense immune impartial imperial implicit important impressed impressive improper inactive
inadequate inappropriate incapable inclined incomplete inconsistent inconvenient incorrect increased incredible independent indicative indirect individual
industrial inefficient inevitable infantile infinite informal inherent initial injured inland inner innocent innovative inquisitive
insecure inside insignificant insistent inspired instant instructive insufficient intact integral intellectual intelligent intense intentional
interactive interested interesting internal international intimate intricate inventive invisible involved ironic irrelevant isolated itchy
jagged jealous joint jolly joyful judicious juicy junior just juvenile keen key kind kindly
known laborious lame large last late latter lawful lazy leading leafy lean learned least
left legal legendary legitimate lengthy less lethal level liable liberal licensed lifeless light like
likely limited linear liquid literary little lively living local logical lonely long loose loud
lovely low loyal lucid lucky luminous lush luxurious mad magical magnetic magnificent main major
male mammoth manageable mandatory manifest manual many marine marked married marvelous masculine mass massive
master material mathematical mature maximum meager mean measurable mechanical medical medium meek mellow melodious
melted mental mere merry messy metallic middle mighty mild military mindful minimal minor minute
miraculous miserable missing mixed mobile mock moderate modern modest moist moldy momentary monetary monstrous
monthly moral mortal most motherly motionless motivated mountainous movable muddy multiple mundane municipal muscular
musical musty mutual mysterious mythical naive naked narrow nasty national native natural naughty near
neat necessary needy negative negligent negotiable neighboring neither nervous neutral new next nice nimble
noble noisy nominal nonstop normal notable noted noteworthy notorious novel nuclear numerous nutritious obedient
objective obligatory obscene obscure observant obsolete obvious occasional occupied odd offensive official oily old
olympic ongoing online only open operational opposite optimistic oral ordinary organic organized original other
outdoor outer outrageous outstanding oval overall overwhelming own painful painstaking pale panoramic parallel parental
partial particular passionate passive past paternal patient patriotic peaceful peculiar pedantic peevish penitent perfect
periodic permanent permissible perpetual persistent personal pertinent pessimistic petty pharmaceutical phenomenal philosophical phony physical
picturesque piercing pious pitiful plain planned plastic playful pleasant pleased plentiful pliable plump plural
poetic pointed polite political polluted poor popular portable positive possible posthumous potent powerful practical
praiseworthy precious precise predictable preferable pregnant preliminary premature premium preoccupied prepared present presidential pretty
previous primary prime primitive principal printed prior private probable problematic productive professional proficient profitable
profound prominent prompt prone proper property proportional prosperous protective proud proven provisional prudent psychological
public punctual pure purple purposeful qualified quality quantitative quarrelsome quarterly quick quiet quaint quirky
racial radiant radical rainy random rapid rare rash rational raw ready real realistic reasonable
recent reckless recognizable recommended rectangular redundant reflective refreshing regular reinforced related relative relaxed relevant
reliable relieved reluctant remarkable remote renewable renowned repeated repetitive representative reputable required resilient resistant
resolute resourceful respectable respectful responsible responsive restful restless retail retired reusable rich ridiculous rigid
rigorous ripe risky rival robust rocky romantic roomy rosy rough round routine royal rubber
rude rugged ruined ruling rural rusty ruthless sacred sad safe saggy saintly salty same
sandy sane sarcastic satisfactory satisfied savage savory scandalous scarce scary scenic scholarly scientific scornful
scratchy scrawny secondary secret secure sedate seemly selective selfish selfless senior sensible sensitive separate
serious serviceable settled several severe shabby shadowy shaky shallow shameful sharp sheer shiny short
shy sick significant silent silky silly silver similar simple sincere single sinister skeletal skillful
skinny sleepy slender slight slim slimy slippery slow small smart smelly smooth snappy snowy
social soft soggy solar solid solitary somber sophisticated sore sorrowful sour southern spacious spare
sparkling spatial special specific spectacular speedy spicy spiritual splendid spoiled spongy spontaneous sporty spotless
spotted square squeaky stable stale standard starry static stationary statistical steady steep stellar stern
sticky stiff still stingy stormy straight strange strategic strict striking stringy striped strong structural
stubborn studious stuffy sturdy stylish submissive subsequent substantial subtle successful successive sudden sufficient suitable
sulky summary sunny super superficial superior supreme sure surgical surprised surrounding suspicious sustainable sweet
swift symbolic sympathetic systematic taboo tacit tactical talented talkative tall tame tangible tart tasty
taxable technical technological tedious teenage teeny telltale temperamental temporary tempting tender tense terrible terrific
testy thankful theoretical therapeutic thick thin thirsty thorough thoughtful threatening thrifty thrilling tidy tight
timely tiny tired tiresome titanic tolerant topical torn total tough tourist toxic traditional tragic
trained tranquil transactional transferable transparent traumatic traveling treasured tremendous triangular tricky trim triumphant trivial
tropical troubled true trustworthy truthful tubular turbulent turquoise twin typical ugly ultimate ultrasonic unable
unacceptable unaware unbearable uncertain uncle uncomfortable uncommon unconscious undercover underground understandable undesirable undone uneasy
unemployed unexpected unfair unfortunate unfriendly unhappy uniform unimportant uninformed uninterested union unique united universal
unknown unlikely unlucky unnatural unpleasant unpredictable unqualified unreliable unsafe unstable unusual unwilling unwise upper
upright urban urgent usable used useful useless usual utilitarian utmost vacant vague valid valuable
various vast vegetarian vehicular verbal versatile vertical vibrant vicious victorious vigilant vigorous violent virtual
visible visual vital vivid vocal volatile volcanic voluntary vulnerable wacky wakeful wandering warlike warm
warped wary wasteful watchful watery wavy weak wealthy weary weird welcome well western wet
whimsical whispering white whole wholesome wicked wide wild willing windy winged wintery wise witty
woeful wonderful wooden woolly wordy workable worried worthwhile wound wrathful wretched wrinkled wrong yearly
yellow yielding young youthful zealous zesty zonal about above absolutely accidentally accordingly accurately actively
actually additionally adequately admittedly afterwards again against ago allegedly almost along already also alternatively
altogether always amazingly among angrily annually apparently appropriately approximately arguably around artificially aside askew
assertively attentively automatically away awkwardly badly barely basically beautifully before beforehand behind below beside
besides beyond bitterly blindly blissfully boldly bravely briefly brightly broadly busily calmly candidly capably
carefully carelessly casually cautiously centrally certainly cheaply cheerfully chemically chiefly childishly chronically circularly civilly
clearly cleverly closely coincidentally coldly collectively colorfully comfortably commercially commonly completely concisely conditionally confidently
consciously consequently consistently constantly constructively continually continuously conveniently conversely correctly courageously courteously cozily creatively
critically crucially culturally currently customarily dangerously darkly dearly decently decisively deeply defensively definitely deliberately
delicately delightfully democratically densely dependently desperately destructively detailedly determinedly differently diligently directly discreetly distinctly
diversely doubly doubtfully dramatically drastically duly dynamically eagerly earnestly easily economically ecstatically effectively efficiently
elaborately elegantly elementarily eloquently elsewhere eminently emotionally emphatically endlessly energetically enormously entirely equally equivalently
especially essentially ethically evenly eventually evidently exactly excellently exceptionally excessively exclusively exhaustively explicitly extensively
externally extraordinarily extremely fabulously fairly faithfully falsely familiarly famously fantastically fashionably fatally favorably fearfully
feasibly ferociously festively fiercely finally financially firmly firstly fiscally fixedly flawlessly flexibly fluently fondly
foolishly forcibly formally formerly fortunately frankly freely frequently freshly frightfully fully functionally fundamentally funnily
furiously furthermore generally generously gently genuinely gladly globally gloriously gracefully gradually grandly gratefully gravely
greatly greedily grimly grossly grudgingly habitually happily hardly harmlessly harmoniously harshly hastily hatefully healthily
heartily heavily helpfully helplessly heroically hesitantly highly hilariously historically hollowly homely honestly honorably hopefully
horribly hospitably hugely humbly humorously hungrily hurriedly identically idly ignorantly illegally immediately immensely impartially
implicitly importantly impressively improperly inadequately inappropriately incapablely incessantly incidentally inclinedly incompletely inconsistently inconveniently incorrectly
incredibly independently indirectly individually industrially inefficiently inevitably infinitely informally inherently initially innocently innovatively inquisitively
insecurely insignificantly insistentely instantly instructively insufficiently intactly intellectually intelligently intensely intentionally interactively interestingly internally
internationally intimately intricately inventively invisibly ironically irrelevantly isolatedly jointly jollily joyfully judiciously justly keenly
knowingly laboriously largely lastly lately lawfully lazily leadingly learnedly legally legitimately lengthily lightly limitedly
literally locally logically loosely loudly lovingly lowly loyally lucidly luckily luxuriously madly magically magnetically
magnificently mainly majorly manageably manually marginally markedly marvelously massively materially mathematically maturely maximally meaningfully
measurably mechanically medically mediumly meekly mellowly melodiously mentally merely merrily messily mightily mildly mindfully
minimally minorly miraculously miserably mistakenly moderately modernly modestly moistly momentarily monetarily monstrously morally mortally
mostly motionlessly mountainously movably muddily multiply mundanely municipally muscularly musically mustily mutually mysteriously naively
nakedly narrowly nastily nationally natively naturally naughtily neatly necessarily needily negatively negligently neighborly nervously
neutrally newly nicely nimbly nobly noisily nominally normally notably notoriously novelly numerously nutritiously obediently
objectively obligatorily obscenely obscurely observantly obsoletely obviously occasionally oddly offensively officially oilily olympically ongoingly
openly operationally oppositely optimistically orally ordinarily organically originally otherwise outrageously outstandingly overwhelmingly painfully painstakingly
palely panoramically parallelly partially particularly passionately passively patiently patriotically peacefully peculiarly pedantically peevishly penitently
perfectly periodically permanently permissibly perpetually persistently personally pertinently pessimistically pettly phenomenally philosophically phonily physically
picturesquely piercingly piously pitifully plainly plannedly plastically playfully pleasantly pleasedly plentifully pliably plumply plurally
poetically pointedly politely politically poorly popularly portably positively possibly potently powerfully practically praiseworthily preciously
precisely predictably preferably preliminarily prematurely preoccupiedly preparedly presently prettily previously primarily primitively principally privately
probably problematically productively professionally proficiently profitably profoundly prominently promptly properly proportionally prosperously protectively proudly
provenly provisionally prudently psychologically publicly punctually purely purposefully qualifiedly quantitatively quarrelsomely quickly quietly quaintly
quirkily racially radiantly radically rainily randomly rapidly rarely rashly rationally readily realistically reasonably recently
recklessly recognizably rectangularly redundantly reflectively refreshingly regularly reinforcedly relatedly relaxedly relevantly reliably relievedly reluctantly
remarkably remotely renewably renownedly repeatedly repetitively representatively reputably requiredly resiliently resistantly resolutely resourcefully respectably
respectfully responsibly responsively restfully restlessly retiredly reusably richly ridiculously rigidly rigorously ripely riskily robustly
rockily romantically roomily rosily roughly roundly routinely royally rudely ruggedly ruinously rulingly rurally rustily
ruthlessly sacredly sadly safely saltily samely sandily sanely sarcastically satisfactorily satisfiedly savagely savorily scandalously
scarcely scarily scenically scientifically scornfully scratchily scrawnily secondarily secretly securely sedately selectively selfishly selflessly
seniorly sensibly sensitively separately seriously serviceably settledly severally severely shabbily shadowily shakily shallowly shamefully
sharply sheerly shinily shortly shyly sickly significantly silently silkily sillily similarly simply sincerely singly
sinisterly skeletally skillfully skinnily sleepily slenderly slightly slimly slimily slipperily slowly smallly smartly smellily
smoothly snappily snowily socially softly soggily solarly solidly solitarily somberly sophisticatedly sorely sorrowfully sourly
southernly spaciously sparely sparklingly spatially specially specifically spectacularly speedily spicily spiritually splendidly spoiledly spongily
spontaneously sportily spotlessly spottedly squarely squeakily stably stalely standardly starrily statically stationarily statistically steadily
steeply stellarily sternly stickily stiffly stingily stormily straightly strangely strategically strictly strikingly stringily stripedly
strongly structurally stubbornly studiously stuffily sturdily stylishly submissively subsequently substantially subtly successfully successively suddenly
sufficiently suitably sulkily summarily sunnily superbly superficially superiorly supremely surely surgically surprisedly surroundingly suspiciously
sustainably sweetly swiftly symbolically sympathetically systematically tactfully tactically talentedly talkatively tallly tamely tangibly tartly
tastily taxably technically technologically tediously telltalely temperamentally temporarily temptingly tenderly tensely terribly terrifically testily
thankfully theoretically therapeutically thickly thinly thirstily thoroughly thoughtfully threateningly thriftily thrillingly tidily tightly tinily
tiredly tiresomely titanically tolerantly topically tornly totally toughly toxically traditionally tragically trainedly tranquilly transactionally
transparently traumatically travelingly treasuredly tremendously triangularly trickily trimly triumphantly trivially tropically troubledly truly trustworthily
truthfully tubulary turbulently twinly typically uglily ultimately ultrasonically unacceptably unawarely unbearably uncertainly uncomfortably uncommonly
unconsciously undercoverly undergroundly understandably undesirably uneasily unemployedly unexpectedly unfairly unfortunately unhappily uniformly unimportantly uninformedly
uninterestedly uniquely unitedly universally unknownly unluckily unnaturally unpleasantly unpredictably unqualifiedly unreliably unsafely unstably unusually
unwillingly unwisely upperly uprightly urbanly urgently usably usefully uselessly usually utilitarianly utmostly vacantly vaguely
validly valuably variously vastly verbally versatilely vertically vibrantly viciously victoriously vigilantly vigorously violently virtually
visibly visually vitally vividly vocally volatilely volcanically voluntarily vulnerably wackily wakefully wanderingly warlikely warmly
warpedly warily wastefully watchfully waterily wavily weakly wealthily wearily weirdly welcomely westernly wetly whimsically
whisperingly whitely wholly wholesomely wickedly widely wildly willingly windily wingedly winterily wisely wittily woefully
wonderfully woodenly wordily workably worriedly worthily wrathfully wretchedly wrinkledly wrongly yellowly yieldingly youngly youthfully
zealously zestily zonally abstract account accuracy achievement acquisition action activation activity adaptability adaptation addition
administration admission adoption advancement adventure advertising advice advocacy affair affection agency agenda agreement agriculture
aid aim alarm album algorithm alignment allocation allowance ally ambiguity ambition analysis anatomy ancestor
anger angle animal anniversary announcement answer anticipation anxiety apology apparatus appeal appearance application appointment
appreciation approach approval architecture area argument arrangement arrival article artifact aspect assessment asset assignment
assistance association assumption atmosphere attachment attack attempt attention attitude attraction audience audit author authority
automation availability award awareness background balance ban band bank bargain barrier base basis battle
beauty behavior belief benefit bias bibliography bill biology birth blame blanket blast blend blessing
block blood blow board body bonus book boost border borrow boss bottle boundary box
brain branch brand breach bread break breath bridge budget bug building bulk bullet bundle
burden bureau burn burst business buyer cable calculation calendar call camera campaign campus canal
cancer candidate canvas capability capacity capture carbon card care career cargo carrier cart case
cash cast castle casualty catalog category cattle cause caution cave celebration cell cemetery center
century ceremony certificate chain challenge champion chance channel chaos chapter character charge charity chart
chase check cheese chest chicken choice church circle circumstance citizen city claim clarity class
classification clause clay clerk click client climate clinic clock closure cloth cloud cluster coach
coal coast code coefficient coffee cognition coin collaboration collapse colleague collection college collision color
column combination comedy comfort command comment commerce commission commitment committee commodity communication community company
comparison compensation competition complaint complement component composition compound comprehension computer concentration concept concern concert
conclusion condition conduct conference confidence configuration conflict confusion congress connection consensus consent consequence conservation
consideration consistency conspiracy constitution construction consultant consumer contact container context contract contribution control controversy
convenience conversation conversion cooperation coping copy core corner corporation correlation corruption cost council counsel
count counter county courage course coverage crack craft crash creation credit crew crime crisis
criterion criticism crop cross crowd culture cup curiosity currency curriculum curve custom customer cycle`;

const WORDS_RESUME_AND_TECH_GENERAL = `dashboard dashboards backend frontend fullstack codebase workflow workflows pipeline pipelines deployment deployments server servers
client clients database databases query queries schema schemas endpoint endpoints middleware framework frameworks library
libraries component components module modules interface interfaces prototype prototypes wireframe wireframes mockup mockups responsive
scalable scalability latency throughput bandwidth caching authentication authorization encryption decryption token tokens session sessions
cookie cookies header headers payload payloads request requests response responses routing router routers controller
controllers model models view views template templates rendering compiler compilers runtime runtimes debugger debugging
breakpoint breakpoints repository repositories branch branches commit commits merge merges rebase stash clone fork
forks pull push pushes issue issues ticket tickets sprint sprints backlog standup standups retrospective
retrospectives stakeholder stakeholders roadmap roadmaps milestone milestones deadline deadlines deliverable deliverables onboarding offboarding mentorship
mentee mentees internship internships fresher freshers coursework semester semesters cgpa sgpa btech mtech bca
mca diploma undergraduate postgraduate graduation graduating placement placements recruiter recruiters hiring shortlist shortlisted stipend
stipends certificate certificates certification certifications credential credentials portfolio portfolios github gitlab linkedin hackathon hackathons
webinar webinars workshop workshops seminar seminars symposium conference conferences publication publications patent patents trademark
copyright license licenses open source contributor contributors maintainer maintainers changelog versioning semantic snapshot snapshots
backup backups restore migration migrations rollback rollbacks downtime uptime outage outages incident incidents alerting
logging monitoring metrics telemetry analytics funnel funnels retention conversion conversions churn revenue revenues billing
invoicing checkout checkouts cart carts catalog catalogs inventory inventories shipment shipments tracking notification notifications
email emails sms otp otps webhook webhooks cron scheduler schedulers queue queues worker workers
thread threads process processes memory cpu gpu disk disks network networks protocol protocols socket
sockets websocket websockets http https tcp udp dns ssl tls ssh ftp smtp api
apis sdk sdks cli gui ide json xml yaml html css javascript typescript python
java kotlin swift dart golang rust php ruby scala perl haskell elixir erlang lua
julia matlab solidity groovy powershell bash shell linux ubuntu debian windows macos android ios
flutter react angular vue svelte nextjs nuxt gatsby remix astro htmx jquery bootstrap tailwind
sass scss less webpack vite babel eslint prettier jest mocha cypress selenium pytest junit
postman swagger graphql grpc protobuf kafka rabbitmq redis elasticsearch solr lucene hadoop spark airflow
snowflake bigquery redshift dynamodb firestore supabase firebase mongodb mysql postgresql postgres sqlite mariadb oracle
cassandra neo4j couchdb influxdb prisma sequelize mongoose typeorm hibernate django flask fastapi laravel rails
spring nestjs express nodejs deno bun npm yarn pnpm maven gradle docker kubernetes terraform
ansible jenkins actions circleci travis argocd helm openshift vmware virtualbox vagrant nginx apache tomcat
pm2 vercel netlify heroku digitalocean render railway aws azure gcp ec2 s3 lambda rds
cloudfront route53 devops prometheus grafana sentry datadog newrelic splunk kibana logstash fluentd tensorflow pytorch
keras sklearn opencv pandas numpy matplotlib jupyter anaconda tableau powerbi excel word powerpoint outlook
teams slack discord zoom notion trello jira confluence asana monday clickup figma sketch invision
zeplin canva photoshop illustrator blender unity unreal godot wordpress shopify magento woocommerce stripe razorpay
paypal twilio sendgrid mailchimp cloudinary imgix algolia typesense meilisearch algorithm algorithms array arrays linked
list lists stack stacks tree trees graph graphs heap heaps hash hashing sorting searching
recursion recursive iterative iteration iterations complexity complexities notation notations traversal traversals binary ternary linear
quadratic logarithmic exponential polynomial factorial fibonacci palindrome anagram substring substrings subsequence subsequences permutation permutations
combination combinations dynamic programming greedy backtracking divide conquer memoization tabulation optimization optimizations heuristic heuristics
approximation approximations simulation simulations modeling modelling forecasting prediction predictions classification regression clustering dimensionality reduction
neural perceptron perceptrons transformer transformers attention embedding embeddings tokenization tokenizer tokenizers stemming lemmatization sentiment
lexicon lexicons corpus corpora vocabulary vocabularies syntax semantics pragmatic pragmatics morphology phonology phonetics linguistics
linguistic nlp ocr asr tts chatbot chatbots conversational dialogue dialogues intent intents entity entities
extraction extractions summarization summarisation paraphrasing translation translations transcription transcriptions caption captions subtitle subtitles recommendation
recommendations personalization personalisation ranking rankings relevance relevances precision recall fscore accuracy accuracies auc roc
confusion matrix matrices overfitting underfitting regularization regularisation dropout dropouts epoch epochs batch batches gradient
gradients descent descents optimizer optimizers loss losses activation activations relu sigmoid tanh softmax convolution
convolutions pooling poolings recurrent lstm gru cnn rnn gan vae diffusion diffusions reinforcement supervised
unsupervised semisupervised selfsupervised pretraining finetuning inference inferences latencies quantization quantisation pruning distillations distillation augmentation
augmentations labeling labelling annotation annotations dataset datasets benchmark benchmarks leaderboard leaderboards ablation ablations hyperparameter
hyperparameters tuning tunings validation validations testset trainset devset vadodara ahmedabad surat rajkot gandhinagar gujarat
mumbai pune nagpur nashik delhi noida gurgaon gurugram bengaluru bangalore hyderabad chennai kolkata jaipur
lucknow kanpur indore bhopal patna baroda anand nadiad bharuch valsad vapi silvassa daman diu
goa panaji kerala kochi trivandrum calicut mysuru mysore mangaluru mangalore coimbatore madurai trichy salem
vellore pondicherry puducherry vijayawada visakhapatnam vizag guntur warangal karimnagar nizamabad khammam rajahmundry kakinada nellore
tirupati anantapur kurnool kadapa chittoor ongole machilipatnam eluru bhubaneswar cuttack rourkela sambalpur berhampur puri
guwahati shillong imphal kohima aizawl agartala gangtok itanagar dispur silchar dibrugarh jorhat tezpur nagaon
tinsukia bongaigaon goalpara dhubri nalbari barpeta mangaldai morigaon hajo rangia pathsala bijni kokrajhar gossaigaon
lakhimpur north dhemaji jonai silapathar majuli golaghat bokakhat dergaon titabor mariani`;

const EXTRA_WHITELIST_A = `india indian hindi gujarati marathi tamil telugu kannada malayalam bengali punjabi urdu sanskrit ayurveda
yoga namaste diwali holi navratri garba dandiya rakhi pongal onam ugadi baisakhi eid christmas
ramadan lakh lakhs crore crores rupee rupees paisa paise aadhaar aadhar voter ration kyc
gst tds gratuity provident epf ppf nps sip demat zerodha groww upstox paytm phonepe
gpay bhim upi neft rtgs imps ifsc aarav aadhya aanya aarohi aarush aayush abhay
abhijeet abhinav abhishek adarsh aditi aditya advait aisha ajay akash akhil akshay akshita alok
aman amar ambika amit amita amol amruta anand ananya aniket anil anirudh anisha anita
anjali ankit ankita ankur anshul antar anuj anup anurag anusha anushka aparna apoorva archana
archit arjun arman arnav arpita arul arun aruna arushi arya aryan asha ashish ashok
ashutosh ashwin ashwini asif aslam babu balaji bhumi bhavna bhavik bhavin bhavya bhavesh chaithanya
chaithra chetan chetna chhavi chhaya chintan chintu chiraag chirag chiranjeevi chiranjiv chiranjivi deepak deepali
deepankar deepanshu deepika ekta farhan farhana gaurav harsh ishan jay jaya jayadeep karan lakshmi
manish naman omkar parth rahul sagar tarun uday varun yash zoya rana sharma patel
kumar singh gupta verma yadav mishra tiwari pandey shukla dubey tripathi chaudhary chauhan rajput
thakur mehta shah desai joshi kulkarni deshpande patil jadhav shinde pawar kamble mane chavan
kadam sawant bhosale ghorpade gond valand behera rathwa srabani malviben sunny jigna nishi satish
satishbhai rameshbhai rishimuni khyati vidya vijayan suchismita trimbake pallavi upadhyay het panchal akshaan pilkhania
saniya nilesh prajapati zamin jigish rupesh aalisha vanshika sufia deeshti neeraj walia utkarsh muskan
mittal sourav pander`;


/*
 * Irregular verb forms (built, led, wrote...) cannot be generated from
 * base forms by suffix rules, and a handful of common resume words
 * (message, analyst, intern) were missing from the lists above. Both
 * live here so the main lists stay clean.
 */
const WORDS_IRREGULAR_AND_MISSING = `
built led wrote written ran won got gotten made took taken gave given went gone saw seen came became brought bought thought taught caught sold told found left kept held stood understood began begun chose chosen drove driven spoke spoken broke broken forgot forgotten grew grown knew known threw thrown wore worn drew drawn flew flown hid hidden ate eaten fell fallen felt fought hung laid lit meant paid rode ridden rang rung rose risen said sat sent shook shaken sang sung sank sunk slept spent stuck struck swam swum swept swung underwent withdrew withdrawn bore born bit bitten blew blown froze frozen stole stolen swore sworn tore torn woke woken slid spun sprang sprung stung swelled swollen wrung dealt dreamt learnt leant leapt spelt spilled spoilt burnt
message analyst scientist consultant administrator coordinator supervisor representative intern trainee freelancer contractor admin website webpage homepage login logout signup username password inbox spam phishing malware ransomware firewall antivirus salting oauth sso mfa captcha recaptcha monolith monolithic serverless containerization containerisation orchestration provisioning autoscaling loadbalancer loadbalancing sharding replication partitioning denormalization concurrency parallelism asynchronous synchronous callback callbacks async await closure closures inheritance polymorphism encapsulation abstraction superclass subclass constructor constructors destructor getter getters setter setters decorator decorators boilerplate scaffolding refactoring refactored monorepo submodule submodules dependency dependencies bundler bundlers transpiler transpilers polyfill polyfills minification hydration ssr csr ssg spa pwa seo sem crm erp cms lms ats saas paas iaas faas baas
jan feb mar apr jun jul aug sep sept oct nov dec etc approx dept govt pvt ltd inc llc corp infotech iit nit iiit bits vit srm lpu bsc msc bcom mcom phd mba bba
priya sneha pooja neha shreya kavita kavya divya divyansh ishita ishika ishani ishant isha banerjee chatterjee mukherjee bhattacharya chakraborty ghosh bose sen das dutta roy saha mondal halder sarkar biswas barman debnath paul dey kundu maity samanta jana patra sahoo mohanty tripathy panda acharya sethy rout nayak sahu pradhan barik swain reddy rao naidu nair menon pillai iyer iyengar krishnan subramanian venkatesh raman narayanan murthy shetty hegde pai kamath shenoy prabhu bhat bhatt malhotra kapoor khanna arora bhalla sethi grover kohli chawla bhatia bhagat chandra prakash prasad sinha srivastava asthana mathur saxena agarwal aggarwal bansal goyal jindal singhal garg rathore sisodia shekhawat bhati solanki parmar vaghela zala jadeja gohil sarvaiya makwana rathod
`;

export const EXTRA_WHITELIST = EXTRA_WHITELIST_A + WORDS_IRREGULAR_AND_MISSING;


const WORDS_IRREGULAR_2 = `
children men women feet teeth geese mice data criteria criterion phenomena phenomenon theses thesis crises crisis indices matrices vertices appendices syllabi foci nuclei fungi cacti alumni alumnae wives lives leaves wolves shelves halves calves loaves thieves knives dying lying tying vying withstood overcame undertook overtook foresaw foretold withheld upheld
`;


const WORDS_MISSING_3 = `
production statistics statistic integration collaboration operation verification qualification specification identification modification simplification justification indication complication duplication exploration separation illustration penetration acceleration elaboration vibration navigation medication stimulation formulation circulation accumulation manipulation articulation congratulations isolation violation duration restoration aspiration expiration cooperation moderation
optimise optimised optimising organisation organisations behaviour behaviours favour favours honour honours labour labours neighbour neighbours centre centres metre metres litre litres fibre fibres licence licences defence defences offence offences practise practised realise realised realising recognise recognised recognising organise organised organising emphasise emphasised minimise minimised maximise maximised utilise utilised utilising customise customised centralise specialised specialise summarise summarised prioritise prioritised categorise categorised standardise standardised modernise digitise sanitise tokenise normalise serialise virtualise containerise parallelise synchronise finalise initialise familiarise characterise criticise apologise memorise memorised analyse analysed analysing programme programmes catalogue catalogues analogue analogues aluminium cheque cheques enrolment enrollment fulfilment fulfillment skilful skillful ageing aging likeable sizeable judgement judgment acknowledgement acknowledgment
`;


const WORDS_MISSING_4 = `
assistant offline online agentic transaction sub pre non mid anti pro setup setups signin signout upskilling reskilling crossfunctional
`;

/*
 * Calibration additions (2026-12-12): real-resume false positives.
 * "tech" was only in comments, never in a list; "mastery / recur /
 * streak" were missing bases (their inflections now validate
 * morphologically: recurring = recurr+ing, streaks = streak+s);
 * "sigma" is a university name that PDF extraction lowercases, so
 * Greek letter names join as ordinary vocabulary. The rest are
 * resume staples a general list misses (fresher, stipend, cgpa,
 * cohort, blog...) plus -ability nouns suffix rules cannot derive
 * (scalable -> scalability).
 */
const WORDS_MISSING_5 = `
tech mastery recur streak sigma alpha beta gamma delta epsilon zeta eta theta iota kappa lambda omicron rho tau upsilon phi chi psi omega
cohort blog demo concurrent generator coursework mentorship leadership ownership fellowship hackathon uptime downtime latency throughput bandwidth backlog standup standups kanban onboarding cgpa sgpa gpa btech mtech fresher freshers stipend skillset techstack frontend backend fullstack codebase workflow roadmap dashboard endpoint middleware runtime realtime localhost scalability reliability availability maintainability readability usability observability extensibility onsite offsite wfh payroll
`;

/*
 * Calibration additions (2026-12-29, Ponytail Batch B): live false
 * positives "micro -> minor", "rack -> race", "scroll -> scold" —
 * ordinary English/tech words the lists above simply lacked (rack
 * was HIGH confidence, so it also cost format points). The rest are
 * the same class: common resume/tech vocabulary and everyday words
 * a ~4k list misses, verified by running a tech-resume paragraph
 * through checkSpelling and adding every valid word it flagged.
 */
const WORDS_MISSING_6 = `
micro rack scroll refactor indexing querying pagination accordion modal tooltip sidebar
navbar breadcrumb carousel toggle slider checkbox textarea placeholder validator sanitizer
encoder decoder serializer deserializer parser interpreter scheduler handshake certificate
csrf xss injection throttling debouncing virtualization bundling transpiling linting
linter scaffolding bootstrapping provisioning alerting tracing visualization dropdown
ingress egress namespace namespaces pod pods cluster clusters replica replicas shard
shards partition partitions constraint constraints seeder seeders fixture fixtures mock
mocks stub stubs assertion assertions regression regressions flamegraph heapdump
profiling sortable filterable searchable clickable draggable resizable collapsible
expandable scrollable hoverable focusable editable deletable downloadable uploadable
printable shareable embeddable customizable configurable extensible pluggable modular
granular realtime offline online async sync frontend backend fullstack codebase
workflow dashboard analytics deployment scalable latency throughput debugging caching
authentication authorization middleware endpoint payload webhook onboarding mentorship
internship coursework semester syllabus curriculum pedagogy extracurricular cocurricular
hackathon bootcamp capstone viva dissertation thesis coursework transcript marksheet
grade grades grading graded grader graders rubric rubrics percentile percentiles
quartile quartiles median medians variance variances deviation deviations covariance
correlation correlations regression regressions classifier classifiers clustering
embeddings tokenization tokenizer stemmer stemmers lemmatizer lemmatizers stopwords
ngram ngrams bigram bigrams trigram trigrams perplexity hyperparameters overfitting
underfitting regularization dropout epoch epochs gradient gradients optimizer optimizers
backpropagation feedforward convolutional recurrent transformer transformers attention
finetuning pretraining inference inferences quantization pruning distillation augmentation
augmentations annotation annotations dataset datasets benchmark benchmarks leaderboard
ablation ablations testset trainset devset validation validations evaluator evaluators
scorer scorers rubric rubrics feedback feedbacks critique critiques reviewer reviewers
mentor mentors mentee mentees menteeship sponsorship sponsors sponsor sponsored
fellowship fellowships scholarship scholarships stipend stipends tuition tuitions
hostel hostels dormitory dormitories canteen canteens library libraries laboratory
laboratories workshop workshops seminar seminars symposium symposiums conference
conferences webinar webinars meetup meetups summit summits expo expos fair fairs
placement placements recruiter recruiters shortlist shortlisted shortlisting offer
offers joining joinings onboarding offboarding probation probations appraisal appraisals
increment increments promotion promotions designation designations hierarchy hierarchies
stakeholder stakeholders deliverable deliverables milestone milestones deadline deadlines
roadmap roadmaps backlog backlogs sprint sprints standup standups retrospective
retrospectives kanban scrum agile waterfall devops gitops mlops dataops secops
finops platform platforms infrastructure infrastructures architecture architectures
microservice microservices monolith monoliths serverless containerization orchestration
provisioning autoscaling loadbalancer loadbalancing sharding replication partitioning
denormalization normalization normalisation concurrency parallelism asynchronous
synchronous callback callbacks closure closures inheritance polymorphism encapsulation
abstraction superclass subclass constructor constructors destructor destructors getter
getters setter setters decorator decorators boilerplate scaffolding refactoring
monorepo monorepos submodule submodules bundler bundlers transpiler transpilers
polyfill polyfills minification hydration rendering rerendering rerenders mount
mounts unmount unmounts lifecycle lifecycles hook hooks stateful stateless props
prop drilling context contexts reducer reducers dispatch dispatches selector selectors
memoization memoised memoized virtualized virtualised paginated paginates sorted
sorts sorting filtered filtering searched searching uploaded uploading downloaded
downloading streamed streaming rendered rendering bundled bundling compiled compiling
deployed deploying shipped shipping launched launching released releasing versioned
versioning changelog changelogs rollback rollbacks hotfix hotfixes patch patches
patched patching upgrade upgrades upgraded upgrading downgrade downgrades migrated
migrating migration migrations seeded seeding fixtures mocked mocking stubbed stubbing
asserted asserting tested testing untested retested benchmarked benchmarking profiled
debugged traced tracing logged logging monitored monitoring alerted alerting notified
notifying emailed emailing messaged messaging chatted chatting called calling phoned
phoning visited visiting toured touring travelled traveled travelling traveling
commuted commuting relocated relocating shifted shifting moved moving settled settling
prevent prevention reload reloading sql nosql html css json xml yaml toml ini cfg env
dotenv gitignore readme changelog licence license licenses licensed licensing
fallback fallbacks rollback rollbacks setup setups login logins logout signin signup
`;

export const COMMON_WORDS = [
  WORDS_FUNCTION_AND_VERBS,
  WORDS_NOUNS,
  WORDS_ADJECTIVES_AND_MORE,
  WORDS_RESUME_AND_TECH_GENERAL,
  WORDS_IRREGULAR_AND_MISSING,
  WORDS_IRREGULAR_2,
  WORDS_MISSING_3,
  WORDS_MISSING_4,
  WORDS_MISSING_5,
  WORDS_MISSING_6,
]
  .join(" ")
  .trim()
  .split(/\s+/);
