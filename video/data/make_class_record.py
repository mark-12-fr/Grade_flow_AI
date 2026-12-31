"""
Builds the two workbooks the film uses. Nobody in them is real, and it should show at a glance: the class comes from the novels,
epics and folk tales Filipinos read at school, the 412 learners of the whole school are named after nature, and LRNs start with zeros.

  class_record.xlsx   one messy class record (16 learners, 18 subjects, 864 grade cells, exactly one left blank)
  school_list.xlsx    one school-wide list (six strands), for the "whole school" moment

Rules the film depends on (checked at the end):
  - 91 appears exactly once in the class record: Maria Clara Santos, MIL, first quarter, cell F21
  - exactly one grade cell is blank: Placido Penitente, CPAR, second quarter
  - Maria Clara's general average is 90 (with honors); had her 91 been typed as 19 it would be 88
"""
import random
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.drawing.image import Image
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

HERE = Path(__file__).parent
SCHOOL = "Bagong Umaga High School"
PRINCIPAL = "Dr. Liwayway Sinag"
half_up = lambda a, b: int((a + b) / 2 + 0.5)

SUBJECTS = [  # the short headers a teacher really types, and the semester
    ("MIL", 1), ("Intro to Philo", 1), ("CPAR", 1), ("Phys Sci", 1), ("PE & Health 1", 1),
    ("Research 2", 1), ("Pagsulat sa Filipino", 1), ("Creative Writing", 1), ("DIASS", 1),
    ("PE & Health 2", 2), ("Entrep", 2), ("III", 2), ("Empowerment Tech", 2),
    ("Creative Nonfiction", 2), ("PPG", 2), ("Trends", 2), ("CSC", 2), ("Culminating Activity", 2),
]
MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"]
DAYS = [10, 22, 23, 21, 22, 20, 14, 20, 19, 21, 12]
CLASS = [  # name, sex, the level the grades sit around
    ("Albanya, Laura", "F", 84),  # Florante at Laura
    ("Briseo, Florante", "M", 80),  # Florante at Laura
    ("Bumbaran, Bantugan", "M", 82),  # Darangen, the epic of the Maranao
    ("Cristales, Maria Blanca", "F", 87),  # Ibong Adarna
    ("Dela Cruz, Juan", "M", 79),  # everybody
    ("Donggon, Labaw", "M", 83),  # Hinilawod, the epic of Panay
    ("Gomez, Paulita", "F", 94),  # El filibusterismo
    ("Ibarra, Crisostomo", "M", 81),  # Noli me tangere
    ("Kannoyan, Ines", "F", 86),  # Biag ni Lam-ang
    ("Magayon, Daraga", "F", 92),  # the legend of Mayon
    ("Makiling, Maria", "F", 85),  # the legend of Mount Makiling
    ("Penitente, Placido", "M", 86),  # El filibusterismo, where the class register is unkind to him too
    ("Persia, Flerida", "F", 88),  # Florante at Laura
    ("Santos, Maria Clara", "F", 90),  # Noli me tangere
    ("Sileno, Adolfo", "M", 78),  # Florante at Laura
    ("Tawalisi, Urduja", "F", 82),  # the legend of Princess Urduja
]
MARIA = [(91, 93), (88, 90), (90, 93), (85, 87), (92, 94), (88, 89), (90, 90), (93, 95), (88, 90),
         (93, 95), (89, 90), (87, 89), (92, 94), (89, 90), (86, 88), (88, 90), (90, 90), (92, 93)]
BLANK = ("Penitente, Placido", "CPAR", 1)  # the one empty seat: second quarter


def class_grades(rng):
    """Grades for every learner; 91 is kept for one cell only."""
    out = {}
    for name, _, base in CLASS:
        if name.startswith("Santos"):
            out[name] = [(a, b, half_up(a, b)) for a, b in MARIA]
            continue
        while True:
            rows = []
            for _ in SUBJECTS:
                while True:
                    lift = rng.choice([-4, -3, -2, -1, 0, 0, 1, 2, 3])
                    a = max(75, min(98, base + lift + rng.randint(-2, 2)))
                    b = max(75, min(98, base + lift + rng.randint(-1, 4)))
                    f = half_up(a, b)
                    if 91 not in (a, b, f):
                        break
                rows.append((a, b, f))
            avg = sum(r[2] for r in rows) / len(rows)
            sems = [sum(r[2] for r in rows[:9]) / 9, sum(r[2] for r in rows[9:]) / 9]
            if all(int(x + 0.5) != 91 for x in (avg, *sems)) and abs(avg - base) < 1.2:
                break
        out[name] = rows
    i = [s for s, _ in SUBJECTS].index("CPAR")
    out["Penitente, Placido"][i] = (85, 89, 87)
    return out


def build_class(path):
    rng = random.Random(91)
    grades = class_grades(rng)
    wb = Workbook(); ws = wb.active; ws.title = "Grade 12 HUMSS"
    ws["A1"] = f"{SCHOOL} - Senior High School Department"
    ws["A2"] = "CLASS RECORD  S.Y. 2026-2027"
    ws["A3"] = "Strand: HUMSS    Grade 12    Section: HUMSS12-A"
    ws["A4"] = f"Adviser: Ms. Luz D. Liwanag        Principal: {PRINCIPAL}"
    h1, h2 = ["No.", "Learner's Name", "LRN", "Sex", "Birthdate"], [""] * 5
    for name, sem in SUBJECTS:
        h1 += [name, "", ""]; h2 += (["Q1", "Q2", "Sem 1 Final"] if sem == 1 else ["Q3", "Q4", "Sem 2 Final"])
    for m in MONTHS:
        h1 += [m, ""]; h2 += ["School Days", "Days Present"]
    for c, v in enumerate(h1, 1): ws.cell(6, c, v or None)
    for c, v in enumerate(h2, 1): ws.cell(7, c, v or None)
    for i, (name, sex, _) in enumerate(CLASS, 1):
        born = f"200{rng.choice([8, 9])}-{rng.randint(1, 12):02d}-{rng.randint(1, 28):02d}"
        row = [i, name, f"{i:012d}", sex, born]
        for a, b, f in grades[name]: row += [a, b, f]
        for d in DAYS: row += [d, d - rng.choice([0, 0, 0, 0, 1, 1, 2])]
        for c, v in enumerate(row, 1): ws.cell(7 + i, c, v)
    r = 8 + [n for n, *_ in CLASS].index(BLANK[0]); c = 6 + [s for s, _ in SUBJECTS].index(BLANK[1]) * 3 + BLANK[2]
    ws.cell(r, c).value = None
    bold = Font(bold=True)
    for row in (1, 2, 6, 7):
        for cell in ws[row]: cell.font = bold
    ws.column_dimensions["B"].width = 26; ws.column_dimensions["C"].width = 15; ws.column_dimensions["E"].width = 12
    for k in range(6, 6 + 54 + 22): ws.column_dimensions[get_column_letter(k)].width = 7
    crest = HERE / "crest.png"
    if crest.exists():  # the app uses the first picture in the workbook as the school's logo on the SF9
        img = Image(str(crest)); img.width = img.height = 64; ws.add_image(img, "CD1")
    wb.save(path)
    # --- the promises the film makes about this sheet ---
    cells = [(ws.cell(rr, cc).value, rr, cc) for rr in range(8, 24) for cc in range(6, 60)]
    assert len(cells) == 864 and sum(v is None for v, *_ in cells) == 1
    assert [(get_column_letter(cc) + str(rr)) for v, rr, cc in cells if v == 91] == ["F21"]
    finals = [f for *_, f in grades["Santos, Maria Clara"]]
    assert int(sum(finals) / 18 + 0.5) == 90 and int((sum(finals) - finals[0] + half_up(19, 93)) / 18 + 0.5) == 88
    print("wrote", path, "| 863 grades, 1 blank at", get_column_letter(c) + str(r), "| the only 91 is at F21")


FIRST = "Aaron Abigail Adrian Aira Alden Alyssa Andrea Angelo Anton Ariana Bernadette Bianca Bryan Camille Carla Cedric Celine Christian Clarisse Daniel Danica Darren Diana Edgar Elaine Eliza Emman Erika Ethan Faith Francis Gabriel Gian Glenda Hannah Harold Ian Inigo Irene Ivan Jacob Janelle Jared Jessa Joaquin Joshua Joy Julia Justin Karen Karl Katrina Kevin Kristine Lance Lara Leah Lester Liza Lorenzo Luis Mara Marco Marian Mateo Mica Miguel Mikaela Nadine Neil Nicole Noel Patricia Paula Ralph Raymond Regine Rhea Rico Rina Ronald Rose Ruth Samuel Sarah Sean Sofia Stephen Theresa Tristan Vanessa Victor Vince Wendy Xander Yna Zoe".split()
LAST = "Agila Agos Alapaap Alitaptap Alon Amihan Anahaw Araw Bagwis Bahaghari Banaba Batis Bayabas Baybayin Bituin Bukal Bukid Bulaklak Bulalakaw Bundok Buwan Dagat Dahon Dalampasigan Dalandan Dapithapon Gubat Gumamela Habagat Hamog Hangin Ilangilang Ilog Isla Kabibe Kalachuchi Kamagong Kapis Kawayan Kidlat Lambak Langit Lawa Luntian Mangga Maya Molave Mutya Narra Niyog Parola Pawikan Perlas Rosal Sampaguita Santan Silahis Takipsilim Tala Talisay Talon Tamaraw Ulan Ulap Walingwaling Yakal".split()  # eagle, current, cloud, firefly, wave...
STRANDS = {  # strand text in the list -> (sections, its own subject columns on top of the shared ones)
    "Accountancy, Business and Management": (["ABM12-A", "ABM12-B", "ABM12-C"], [
        "Physical Science", "Business Finance", "Fundamentals of Accountancy, Business and Management 2",
        "Entrepreneurship", "Applied Economics", "Business Ethics and Social Responsibility", "Principles of Marketing", "Business Enterprise Simulation"]),
    "General Academic Strand": (["GAS12-A", "GAS12-B"], ["English for Academic and Professional Purposes", "Trends, Networks and Critical Thinking in the 21st Century Culture"]),
    "Humanities and Social Sciences": (["HUMSS12-A", "HUMSS12-B", "HUMSS12-C", "HUMSS12-D"], [
        "Physical Science", "Creative Writing", "Disciplines and Ideas in the Applied Social Sciences", "Entrepreneurship",
        "Creative Nonfiction", "Philippine Politics and Governance", "Trends, Networks and Critical Thinking in the 21st Century Culture",
        "Community Engagement, Solidarity and Citizenship", "Culminating Activity"]),
    "Science, Technology, Engineering and Mathematics": (["STEM12-A", "STEM12-B", "STEM12-C"], [
        "Disaster Readiness and Risk Reduction", "General Physics 1", "General Biology 1", "Entrepreneurship", "General Physics 2", "General Biology 2", "General Chemistry 2",
        "Research in Science, Technology, Engineering and Mathematics"]),
    "Health": (["HEALTH12-A"], [
        "Disaster Readiness and Risk Reduction", "General Physics 1", "General Biology 1", "Safety and First Aid", "Entrepreneurship", "General Physics 2", "General Biology 2",
        "General Chemistry 2", "Research in Science, Technology, Engineering and Mathematics", "Culminating Activity"]),
}
SHARED = ["Media and Information Literacy", "Introduction to the Philosophy of the Human Person", "Contemporary Philippine Arts from the Regions",
          "Physical Education and Health 1", "Practical Research 2", "Pagsulat sa Filipino sa Piling Larangan", "Physical Education and Health 2",
          "Inquiries, Investigations and Immersion", "Empowerment Technologies"]
ADVISERS = ["Ms. Liza Bituin", "Mr. Ramon Narra", "Ms. Tessa Sampaguita", "Mr. Jun Kawayan", "Ms. Carmela Perlas", "Ms. Luz D. Liwanag", "Mr. Allan Molave",
            "Ms. Grace Bahaghari", "Mr. Paul Habagat", "Ms. Nina Alon", "Mr. Dante Bundok", "Ms. Fe Ulap", "Ms. Joan Tala"]


def build_school(path):
    rng = random.Random(412)
    names, seen = [], set()
    columns = list(SHARED)
    for _, own in STRANDS.values():
        for s in own:
            if s not in columns: columns.append(s)
    columns += ["Organization and Management", "Safety and First Aid 2", "Oral Communication", "Statistics and Probability", "Earth and Life Science"]
    wb = Workbook(); ws = wb.active; ws.title = "SHS LIST"
    lead = ["NO.", "LRN", "NAME", "AGE", "GENDER", "BIRTHDATE", "SECTION", "STRAND", "ADVISER"]
    months = ["JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER", "JANUARY", "FEBRUARY", "MARCH", "APRIL"]
    ws.cell(1, 1, f"{SCHOOL.upper()} - GRADE 12 MASTER LIST - S.Y. 2026-2027")
    for c, v in enumerate(lead + months, 1): ws.cell(4, c, v)
    at = len(lead) + len(months) + 1
    for k, s in enumerate(columns):
        ws.cell(2, at + 3 * k, "Grade 12"); ws.cell(3, at + 3 * k, f"SHS {101 + k} - {s}")
        for j, q in enumerate(["Q1", "Q2", "FINAL"]): ws.cell(4, at + 3 * k + j, q)
    r, n, adv = 5, 0, iter(ADVISERS)
    sizes = {"ABM12-A": 33, "ABM12-B": 32, "ABM12-C": 31, "GAS12-A": 30, "GAS12-B": 29, "HUMSS12-A": 34, "HUMSS12-B": 33, "HUMSS12-C": 32, "HUMSS12-D": 31,
             "STEM12-A": 35, "STEM12-B": 34, "STEM12-C": 33, "HEALTH12-A": 25}
    for strand, (sections, own) in STRANDS.items():
        for section in sections:
            adviser = next(adv); people = []
            while len(people) < sizes[section]:
                nm = f"{rng.choice(LAST)}, {rng.choice(FIRST)} {rng.choice('ABCDEFGLMNPRST')}."
                if nm not in seen: seen.add(nm); people.append(nm)
            for nm in sorted(people):
                n += 1; base = rng.randint(78, 94)
                row = [n, f"{100000 + n:012d}", nm, rng.choice([17, 17, 18]), rng.choice(["Male", "Female"]), f"200{rng.choice([8, 9])}-{rng.randint(1, 12):02d}-{rng.randint(1, 28):02d}", section, strand, adviser]
                row += [rng.choice([0, 0, 0, 0, 1, 1, 2]) for _ in months]
                for s in columns:
                    if s in SHARED or s in own:
                        a, b = [max(75, min(99, base + rng.randint(-4, 4))) for _ in range(2)]
                        row += [a, b, half_up(a, b)]
                    else: row += [None, None, None]
                for c, v in enumerate(row, 1): ws.cell(r, c, v)
                r += 1
    # Schools keep a report card in the same workbook; GradeFlow reads the principal's name there.
    card = wb.create_sheet("SF9"); card["J18"] = PRINCIPAL; card["J19"] = "Principal"
    wb.save(path)
    print("wrote", path, "|", n, "learners,", len(sizes), "sections,", len(STRANDS), "strands")


if __name__ == "__main__":
    build_class(HERE / "class_record.xlsx")
    build_school(HERE / "school_list.xlsx")
