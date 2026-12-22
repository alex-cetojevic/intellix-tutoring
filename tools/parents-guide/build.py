"""Builds the parents' guide (guides/*.pdf) and its cover pictures, in English and Italian.
Run: python3 tools/parents-guide/build.py <work folder>   (needs Google Chrome; covers need Pillow)
Facts come from the published articles: ib-grade-calculator, drop-ib-maths-hl-to-sl, ib-math-ia-criteria
and ib-math-ia-first-draft. If one of those changes, change it here too."""
import re
import pathlib, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
WORK = pathlib.Path(sys.argv[1]).resolve(); WORK.mkdir(parents=True, exist_ok=True)
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
F = (ROOT / 'fonts').as_uri()

CSS = f"""
@font-face {{ font-family: H; font-weight: 300; src: url({F}/newsreader-display-latin-300-normal.woff2); }}
@font-face {{ font-family: H; font-weight: 400; src: url({F}/newsreader-text-latin-400-normal.woff2); }}
@font-face {{ font-family: HX; font-weight: 300; src: url({F}/newsreader-display-latin-ext-300-normal.woff2); }}
@font-face {{ font-family: HX; font-weight: 400; src: url({F}/newsreader-text-latin-ext-400-normal.woff2); }}
@font-face {{ font-family: S; font-weight: 100 900; src: url({F}/hanken-grotesk-latin-wght-normal.woff2); }}
@font-face {{ font-family: SX; font-weight: 100 900; src: url({F}/hanken-grotesk-latin-ext-wght-normal.woff2); }}
@page {{ size: 210mm 297mm; margin: 0; }}
* {{ box-sizing: border-box; margin: 0; }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font: 400 11pt/1.6 S, SX, sans-serif; color: #4F3D39; }}
.p {{ position: relative; width: 210mm; height: 297mm; padding: 25mm 24mm 24mm; background: #FDFBF7; break-after: page; overflow: hidden; }}
.p:last-child {{ break-after: auto; }}
.run {{ display: flex; justify-content: space-between; padding-bottom: 3.5mm; margin-bottom: 15mm; border-bottom: .35mm solid #C9A978; font-size: 8.5pt; color: #6F5F59; }}
h1, h2, h3, .big {{ font-family: H, HX, serif; font-weight: 400; color: #261615; }}
h2 {{ font-weight: 300; font-size: 33pt; line-height: 1.1; letter-spacing: -.02em; max-width: 150mm; text-wrap: balance; }}
h3 {{ font-size: 15pt; line-height: 1.25; }}
.lead {{ margin-top: 6mm; font-size: 12.5pt; line-height: 1.6; max-width: 148mm; }}
strong {{ font-weight: 600; color: #261615; }}
.rows {{ margin-top: 10mm; border-bottom: .2mm solid #DDD3C3; }}
.rows > div {{ display: grid; grid-template-columns: 46mm 1fr; gap: 7mm; padding: 4.6mm 0; border-top: .2mm solid #DDD3C3; }}
.rows h3 {{ font-size: 13.5pt; }}
.note {{ margin-top: 9mm; padding: 6mm 7mm; background: #F1EADF; font-size: 10.5pt; }}
.note h3 {{ margin-bottom: 1.5mm; }}
.bar {{ display: flex; margin-top: 3mm; height: 13mm; color: #fff; font-size: 9.5pt; }}
.bar span {{ display: flex; align-items: center; padding-left: 3mm; background: #43151A; border-right: .5mm solid #FDFBF7; }}
.bar .ia {{ background: #C9A978; color: #261615; }}
.barlab {{ margin-top: 7mm; font-weight: 600; color: #261615; }}
table {{ width: 100%; margin-top: 4mm; border-collapse: collapse; }}
td {{ padding: 2.7mm 0; border-top: .2mm solid #DDD3C3; }} td:last-child {{ text-align: right; font-family: H; font-size: 14pt; color: #7B2D33; }}
ul {{ list-style: none; padding: 0; margin-top: 4mm; }}
li {{ position: relative; padding: 2.6mm 0 2.6mm 9mm; border-top: .2mm solid #DDD3C3; }}
li::before {{ content: ""; position: absolute; left: 0; top: 4.4mm; width: 3.6mm; height: 3.6mm; border: .3mm solid #7B2D33; }}
.two {{ display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; margin-top: 10mm; }}
.two li::before {{ width: 1.6mm; height: 1.6mm; top: 5.6mm; background: #C9A978; border: 0; }} .two li {{ padding-left: 6mm; }}
.dates {{ display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 10mm; margin-top: 4mm; }}
.dates div {{ margin-top: 8mm; padding-top: 1mm; border-top: .25mm solid #8A7A70; font-size: 9.5pt; line-height: 1.5; }}
.wine {{ background: #43151A; color: #EDE1DA; }} .wine h1, .wine h2, .wine h3, .wine strong {{ color: #fff; }}
.cover {{ display: flex; flex-direction: column; justify-content: space-between; padding: 26mm 24mm; }}
.lock {{ font-family: H; font-size: 19pt; color: #fff; }} .lock small {{ font: 600 7.5pt S; letter-spacing: .2em; margin-left: 3mm; padding-left: 3.5mm; border-left: .25mm solid #C9A978; }}
h1 {{ font-weight: 300; font-size: 66pt; line-height: 1.02; letter-spacing: -.028em; }}
.cover .sub {{ margin-top: 9mm; padding-top: 7mm; border-top: .35mm solid #C9A978; font-size: 15pt; line-height: 1.5; max-width: 125mm; }}
.wine .rows, .wine .rows > div {{ border-color: rgba(255,255,255,.2); }}
.wine a {{ color: #fff; text-decoration-color: #C9A978; text-underline-offset: 1mm; }}
.wine .run {{ color: #CDB8AF; }}
"""

def bar(parts):
    return '<div class="bar">' + ''.join(f'<span style="width:{w}%"{" class=ia" if n == "IA" else ""}>{n} &nbsp;{w}%</span>' for n, w in parts) + '</div>'
HL = [('Paper 1', 30), ('Paper 2', 30), ('Paper 3', 20), ('IA', 20)]
SL = [('Paper 1', 40), ('Paper 2', 40), ('IA', 20)]
rows = lambda r: '<div class="rows">' + ''.join(f'<div><h3>{a}</h3><p>{b}</p></div>' for a, b in r) + '</div>'
ul = lambda r: '<ul>' + ''.join(f'<li>{x}</li>' for x in r) + '</ul>'

def book(t):
    pages, n = [], 1
    def page(body, cls=''):
        nonlocal n; n += 1
        pages.append(f'<section class="p {cls}"><div class="run"><span>{t["run"]}</span><span>{n}</span></div>{body}</section>')
    pages.append(f'<section class="p wine cover"><p class="lock">Intellix<small>TUTORING</small></p><div><h1>{t["title"]}</h1><p class="sub">{t["sub"]}</p></div><p>{t["by"]}</p></section>')
    page(f'<h2>{t["h_intro"]}</h2><p class="lead">{t["intro"]}</p>{rows(t["three"])}<div class="note"><p>{t["scope"]}</p></div>')
    page(f'<h2>{t["h_grade"]}</h2><p class="lead">{t["grade"]}</p><p class="barlab">{t["hl"]}</p>{bar(HL)}<p class="barlab">{t["sl"]}</p>{bar(SL)}'
         f'<p class="barlab" style="margin-top:11mm">{t["t_seven"]}</p><table><tr><td>Maths AA HL</td><td>{t["to"].format(72, 73)}</td></tr><tr><td>Maths AA SL</td><td>{t["to"].format(73, 75)}</td></tr><tr><td>Maths AI HL</td><td>{t["to"].format(69, 74)}</td></tr><tr><td>Maths AI SL</td><td>{t["to"].format(71, 79)}</td></tr></table>'
         f'<p style="margin-top:5mm">{t["seven"]}</p>')
    page(f'<h2>{t["h_year"]}</h2>{rows(t["year"])}<div class="note"><h3>{t["h_dates"]}</h3><p>{t["dates"]}</p><div class="dates">' + ''.join(f'<div>{x}</div>' for x in t['four']) + '</div></div>')
    page(f'<h2>{t["h_test"]}</h2><p class="lead">{t["test"]}</p>{rows(t["marks"])}<div class="note"><h3>{t["h_read"]}</h3><p>{t["read"]}</p></div>')
    page(f'<h2>{t["h_level"]}</h2><p class="lead">{t["level"]}</p><div class="two"><div><h3>{t["h_stay"]}</h3>{ul(t["stay"])}</div><div><h3>{t["h_drop"]}</h3>{ul(t["drop"])}</div></div><div class="note"><h3>{t["h_four"]}</h3><p>{t["fourweeks"]}</p></div>')
    page(f'<h2>{t["h_ia"]}</h2><p class="lead">{t["ia"]}</p><h3 style="margin-top:10mm">{t["h_check"]}</h3>{ul(t["check"])}<div class="note"><h3>{t["h_help"]}</h3><p>{t["help"]}</p></div>')
    page(f'<h2>{t["h_next"]}</h2><p class="lead" style="color:#EDE1DA">{t["next"]}</p>{rows(t["ask"])}<p class="lead" style="color:#fff;margin-top:12mm">{t["offer"]}</p>'
         f'<p style="margin-top:7mm;font-size:12.5pt;line-height:2"><a href="{t["url"]}">{t["urltext"]}</a><br><a href="mailto:alex@intellixtutoring.com">alex@intellixtutoring.com</a><br><a href="https://wa.me/385953521299">WhatsApp +385 95 352 1299</a></p>', 'wine')
    return f'<!doctype html><html lang="{t["lang"]}"><meta charset="utf-8"><title>{t["doc"]}</title><style>{CSS}</style><body>{"".join(pages)}</body></html>'

EN = dict(lang='en', doc="IB Maths for Parents", run='IB Maths for Parents', title='IB Maths for Parents',
 sub="What to watch, what to ask and when to act. You don't need to know any maths.", by='Alex Ćetojević',
 h_intro="You don't need to do the maths. You need to know when it matters.",
 intro="I took the IB myself, with a 7 in Maths AA HL and 43 points out of 45. Now I teach it. The maths is your child's job. Yours is easier: know the few moments that decide the grade, and ask the right question before each one.",
 three=[('The dates', "Your school sets them, and some can't be moved. Page 4 has the four to ask for."), ('The marked tests', 'They show why marks are lost, and that matters more than the grade at the top. Page 5.'), ('The IA', "It's 20% of the grade, and it's written at home, before the exams. Page 7.")],
 scope='This guide covers Maths AA and AI, at SL and HL, for exams up to November 2028. The maths courses change for exams from 2029.',
 h_grade='How the grade is made.', grade='Every paper and the IA count for a fixed share of one total out of 100. That total becomes a grade from 1 to 7.',
 hl='Higher Level (HL)', sl='Standard Level (SL)', t_seven='Where a 7 started in May 2026, out of 100', to='{} to {}',
 seven='A 7 does not mean 90%. The IB sets new boundaries after every exam, so treat these as a guide. They also differ between time zones.',
 h_year='The two years, at a glance.',
 year=[('Year 1, autumn', 'Check the course and the level. Look at the maths requirements for any university course your child already has in mind.'), ('Year 1, summer', 'Close the gaps from the first year, before the second year builds on them. Think about an IA topic.'), ('Year 2, autumn', 'Most schools want any change of level decided now, often by October or November. At many schools, the first IA draft is due too.'), ('Year 2, winter', 'Mock exams at many schools, and the final IA. Use the mocks to find what to fix.'), ('Year 2, spring', 'Full past papers, under exam time. The exams are in May and the results come in July.')],
 h_dates='Four dates to ask for today', dates='Ask the IB coordinator, and write them here.', four=['Last day to change level', 'First IA draft', 'Final IA', 'Mock exams'],
 h_test='Read a marked test in five minutes.', test='Ask to see the last test. Then ask your child to put every lost mark into one of these four groups. You only need to count.',
 marks=[('Method', "The working was missing or wrong. Many marks are given for the method, so a right answer with no working can lose marks."), ('Arithmetic', 'The idea was right and the calculation slipped. This needs checking habits, not more theory.'), ('Notation', 'The maths was understood but written badly. This is often quick to fix.'), ("Didn't know how", "The topic was never properly learned. Write down which topic. It's usually one or two, not all of them.")],
 h_read='What the count tells you', read="If most marks fall in the first three groups, your child usually understands more than the grade shows. The fix is practice with full working. If most fall in the last group, go back to those topics first. More past papers won't help yet.",
 h_level='HL or SL? How to decide.', level="Changing level isn't a failure, and it isn't a shortcut. Both levels count the same towards the 45 points, so a 6 at SL is worth more than a 4 at HL. What changes is what universities see.",
 h_stay='Stay at HL if', stay=['a course they want asks for HL maths', "they're at a 5 and losing marks on method", 'they want to study something with a lot of maths'],
 h_drop='Consider SL if', drop=["they're at a 3 or 4, and real work isn't moving it", "none of their courses ask for HL maths", 'maths is pulling the other subjects down'],
 h_four='Not sure? Give it four weeks', fourweeks='Full working on every homework question, and one timed past paper section a week. If the timed scores go up, stay. If they stay flat after real work, change. Check the university pages first: some courses ask for AA HL by name. And if maths goes to SL, your child still needs three other HL subjects.',
 h_ia='The IA: 20% of the grade, before the exams.', ia="The IA is a maths exploration of about 12 to 20 pages, marked out of 20. The teacher can give feedback on one draft only. The next version handed in is the final one, so the draft should be complete.",
 h_check='Six things you can check without any maths', check=['The aim is on the first page, and the conclusion answers it.', 'Every graph has a title, labelled axes and units.', "It explains why this question and this method were chosen.", 'It names at least one specific limitation.', 'Every source is cited, including any AI tool.', "Your child can explain any page of it out loud."],
 h_help='What help is allowed', help="A teacher or tutor can say what's weak and what to improve. The writing, the maths and the choices must be your child's own.",
 h_next='Three questions to ask this week.', next="Ask them calmly, and listen for a specific answer.",
 ask=[('Your child', 'Which topic would you least like to see on the next test?'), ('The teacher', 'Are the marks going on understanding, or on method?'), ('The coordinator', 'What is the last day to change level, and when is the IA draft due?')],
 offer="If the answers worry you, send me the last marked test. In a free 20-minute call, I'll tell you what I see and whether I can help. If I'm not the right fit, I'll tell you that too.",
 url='https://intellixtutoring.com/contact/', urltext='intellixtutoring.com/contact')

IT = dict(lang='it', doc="La matematica IB per i genitori", run="La matematica IB per i genitori", title="La matematica IB per i genitori",
 sub='Cosa guardare, cosa chiedere e quando muoversi. Non serve sapere la matematica.', by='Alex Ćetojević',
 h_intro='Non devi fare tu la matematica. Devi sapere quando conta.',
 intro='Ho fatto anch’io l’IB, con un 7 in Maths AA HL e 43 punti su 45. Adesso lo insegno. La matematica spetta a tuo figlio o a tua figlia. Il tuo compito è più semplice: conoscere i pochi momenti che decidono il voto, e fare la domanda giusta prima di ognuno.',
 three=[('Le date', 'Le fissa la scuola, e alcune non si possono spostare. A pagina 4 trovi le quattro da chiedere.'), ('Le verifiche corrette', 'Mostrano perché si perdono i punti, e questo conta più del voto in cima al foglio. Pagina 5.'), ('L’IA', 'Vale il 20% del voto, e si scrive a casa, prima degli esami. Pagina 7.')],
 scope='Questa guida vale per Maths AA e AI, a SL e HL, per gli esami fino a novembre 2028. I corsi di matematica cambiano per gli esami dal 2029.',
 h_grade='Come si forma il voto.', grade='Ogni prova e l’IA valgono una quota fissa di un totale su 100. Quel totale diventa un voto da 1 a 7.',
 hl='Higher Level (HL)', sl='Standard Level (SL)', t_seven='Da dove partiva un 7 a maggio 2026, su 100', to='da {} a {}',
 seven='Un 7 non vuol dire 90%. L’IB fissa nuove soglie dopo ogni esame, quindi prendi questi numeri come un’indicazione. Cambiano anche tra un fuso orario e l’altro.',
 h_year='I due anni, in una pagina.',
 year=[('Primo anno, autunno', 'Controlla il corso e il livello. Guarda i requisiti di matematica delle università a cui tuo figlio o tua figlia sta già pensando.'), ('Primo anno, estate', 'Chiudere le lacune del primo anno, prima che il secondo ci costruisca sopra. Pensare a un argomento per l’IA.'), ('Secondo anno, autunno', 'Quasi tutte le scuole vogliono adesso la decisione sul livello, spesso entro ottobre o novembre. In molte scuole si consegna anche la prima bozza dell’IA.'), ('Secondo anno, inverno', 'In molte scuole ci sono le simulazioni (mock) e la consegna finale dell’IA. Le simulazioni servono a capire cosa sistemare.'), ('Secondo anno, primavera', 'Prove passate complete, con i tempi dell’esame. Gli esami sono a maggio e i risultati arrivano a luglio.')],
 h_dates='Quattro date da chiedere oggi', dates='Chiedile al coordinatore IB e scrivile qui.', four=['Ultimo giorno per cambiare livello', 'Prima bozza dell’IA', 'IA finale', 'Simulazioni (mock)'],
 h_test='Leggere una verifica corretta in cinque minuti.', test='Chiedi di vedere l’ultima verifica. Poi chiedi a tuo figlio o a tua figlia di mettere ogni punto perso in uno di questi quattro gruppi. Tu devi solo contare.',
 marks=[('Metodo', 'I passaggi mancavano o erano sbagliati. Molti punti si danno per il metodo, quindi un risultato giusto senza passaggi può perdere punti.'), ('Calcolo', 'L’idea era giusta, ma c’è stata una svista nei conti. Serve l’abitudine a controllare, non altra teoria.'), ('Notazione', 'La matematica era chiara, ma scritta male. Spesso si sistema in fretta.'), ('Non sapeva come fare', 'L’argomento non è mai stato imparato bene. Scrivi quale. Di solito sono uno o due, non tutti.')],
 h_read='Cosa ti dice il conteggio', read='Se quasi tutti i punti sono nei primi tre gruppi, di solito lo studente capisce più di quanto dica il voto. La soluzione è esercitarsi scrivendo tutti i passaggi. Se quasi tutti sono nell’ultimo, bisogna prima tornare su quegli argomenti. Altre prove passate, per ora, non servono.',
 h_level='HL o SL? Come decidere.', level='Cambiare livello non è un fallimento e non è una scorciatoia. I due livelli valgono lo stesso nei 45 punti, quindi un 6 a SL vale più di un 4 a HL. Cambia quello che vedono le università.',
 h_stay='Meglio restare a HL se', stay=['un corso che vuole fare richiede matematica HL', 'è a 5 e perde punti sul metodo', 'vuole studiare qualcosa con molta matematica'],
 h_drop='Meglio pensare a SL se', drop=['è a 3 o 4, e il voto non si muove nonostante il lavoro vero', 'nessuno dei suoi corsi richiede matematica HL', 'la matematica sta tirando giù le altre materie'],
 h_four='Non sei sicuro? Quattro settimane di prova', fourweeks='Tutti i passaggi in ogni esercizio dei compiti, e una sezione di una prova passata a tempo ogni settimana. Se i punteggi a tempo salgono, meglio restare. Se restano fermi nonostante il lavoro vero, meglio cambiare. Prima controlla le pagine delle università: alcuni corsi chiedono proprio AA HL. E se matematica scende a SL, servono comunque altre tre materie HL.',
 h_ia='L’IA: il 20% del voto, prima degli esami.', ia='L’IA è un’esplorazione matematica di circa 12-20 pagine, valutata su 20. L’insegnante può dare un riscontro su una sola bozza. La versione successiva è quella finale, quindi la bozza deve essere completa.',
 h_check='Sei cose che puoi controllare senza sapere la matematica', check=['Lo scopo è nella prima pagina, e la conclusione gli risponde.', 'Ogni grafico ha un titolo, assi etichettati e unità di misura.', 'Spiega perché ha scelto questa domanda e questo metodo.', 'Indica almeno un limite preciso.', 'Tutte le fonti sono citate, compresi gli strumenti di AI.', 'Lo studente sa spiegare a voce qualsiasi pagina.'],
 h_help='Quale aiuto è permesso', help='Un insegnante o un tutor può dire cosa è debole e cosa migliorare. Il testo, la matematica e le scelte devono essere dello studente.',
 h_next='Tre domande da fare questa settimana.', next='Falle con calma, e ascolta se la risposta è precisa.',
 ask=[('A tuo figlio o tua figlia', 'Quale argomento non vorresti proprio trovare nella prossima verifica?'), ('All’insegnante', 'I punti si perdono sulla comprensione o sul metodo?'), ('Al coordinatore', 'Qual è l’ultimo giorno per cambiare livello, e quando si consegna la bozza dell’IA?')],
 offer='Se le risposte ti preoccupano, mandami l’ultima verifica corretta. In una chiamata gratuita di 20 minuti ti dico cosa vedo e se posso aiutare. Se non sono la persona giusta, ti dico anche quello.',
 url='https://intellixtutoring.com/it/contact/', urltext='intellixtutoring.com/it/contact')

for t, name in ((EN, 'ib-maths-for-parents'), (IT, 'matematica-ib-per-genitori')):
    html = WORK / f'{name}.html'; html.write_text(re.sub(r"(?<=\w)'(?=\w)", '’', book(t)))
    subprocess.run([CHROME, '--headless=new', '--no-pdf-header-footer', f'--print-to-pdf={ROOT}/guides/{name}.pdf', html.as_uri()], check=True, capture_output=True, timeout=60)
    png = WORK / f'{name}.png'
    subprocess.run([CHROME, '--headless=new', '--window-size=794,1123', f'--screenshot={png}', html.as_uri()], check=True, capture_output=True, timeout=60)
    from PIL import Image
    Image.open(png).convert('RGB').crop((0, 0, 794, 1122)).resize((560, 791), Image.LANCZOS).save(ROOT / f'guides/{name}.webp', quality=86)
