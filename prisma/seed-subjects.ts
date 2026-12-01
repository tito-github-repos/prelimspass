// prisma/seed-subjects.ts
//
// Seeds 12 subjects (6 normal + 6 PYQ) and 164 topics.
//  - Normal subjects : is_pyq = false (subject AND its topics)
//  - PYQ subjects    : name starts with "PYQ - ", is_pyq = true (subject AND its topics)
// Every PYQ subject gets its OWN topic records (topics are not shared with the
// normal subject).
//
// Safe to run more than once: subjects are upserted by name and only missing
// topics are created.

import type { PrismaClient } from "../src/generated/prisma";

const SUBJECTS: { name: string; topics: string[] }[] = [
  {
    name: "Science & Technology",
    topics: [
      "Electronics and IT",
      "Astrophysics and Space Technology",
      "Biotechnology",
      "Physics",
      "Chemistry",
      "Biology",
      "Diseases",
    ],
  },
  {
    name: "Indian Polity",
    topics: [
      "Political Theory",
      "Indian Political System",
      "Indian Constitution",
      "Fundamental Rights",
      "DPSPs and Fundamental Duties",
      "Ministers, Ministries and Secretariat",
      "President, Vice President and Governor",
      "Union and State Legislature",
      "Judiciary and Judicial System",
      "Elections, Election Commission and RPA",
      "Various Constitutional & Non-Constitutional Posts and Bodies",
      "Important Acts and Constitutional Amendments",
      "Panchayati Raj and Local Governance",
      "Post Independence History",
      "International Relations",
    ],
  },
  {
    name: "History",
    topics: [
      "Art & Culture - Art and Craft in India",
      "Art & Culture - Indian Culture and Heritage",
      "Ancient History - Politics and Society",
      "Ancient History - Architecture",
      "Ancient History - Literature",
      "Ancient History - Religion and Philosophy",
      "Medieval Indian History - Politics and Society",
      "Medieval Indian History - Advent of Europeans in India",
      "Medieval Indian History - Art, Architecture and Literature",
      "Medieval Indian History - Religion and Philosophy",
      "Modern Indian History - Establishment of British Rule",
      "Modern Indian History - The Revolt of 1857",
      "Modern Indian History - Events from 1857–1885",
      "Modern Indian History - From Establishment to Split of Congress",
      "Modern Indian History - Freedom Struggle Before Gandhi (1908–1917)",
      "Modern Indian History - Early Phase of Gandhian Struggle (1917–1925)",
      "Modern Indian History - Civil Dis. Mov. and Other Events (1926–1932)",
      "Modern Indian History - Events from 1933 to 1939",
      "Modern Indian History - Last Phase of British Rule (1940–1950)",
      "Modern Indian History - Literature",
      "Modern Indian History - Social Reforms and Reformers",
      "Modern Indian History - Revolutionaries and Revolutionary Activities",
      "Modern Indian History - Development of Modern Education System",
      "Modern Indian History - Tribal and Peasant Movements",
    ],
  },
  {
    name: "Geography",
    topics: [
      "Physical Geography - Geomorphology",
      "Physical Geography - Climatology",
      "Physical Geography - Oceanography",
      "Indian Geography - Map Based Questions",
      "Indian Geography - Mountains, Glaciers etc.",
      "Indian Geography - Rocks, Soil, Minerals etc.",
      "Indian Geography - Rivers, Lakes, Lagoons",
      "Indian Geography - Location, Climate and Forests",
      "Indian Geography - Agriculture",
      "Indian Geography - Roads, Railway and Ports",
      "Indian Geography - Industries and Major Projects",
      "World Geography - Features and Natural Resources",
      "World Geography - Map Based Questions",
    ],
  },
  {
    name: "Environment",
    topics: [
      "Environment Ecology",
      "Biodiversity in India",
      "Environment Pollution and Remedies",
      "Climate Change and Remedies",
      "Indian Initiatives for Environment Protection",
      "Global Initiatives for Environment Protection",
      "Agriculture and Environment",
      "Renewable and Alternate Energy Sources",
    ],
  },
  {
    name: "Indian Economy",
    topics: [
      "Macro Economy",
      "Govt. Budgeting and Govt. Accounts",
      "Indian Taxation System",
      "RBI Functions - Money Supply, Monetary Policy",
      "RBI and Indian Banking and Finance System",
      "Capital Market, Money Market and FDI",
      "Corporates and Industries",
      "International Trade",
      "International Economic Organisations",
      "Population and Demography",
      "Poverty, Development, Health and Education",
      "Employment and Skill Development",
      "Agriculture",
      "Economic Institutions, Laws and Policies",
      "Five Year Plans",
    ],
  },
];

const PYQ_PREFIX = "PYQ - ";

export async function seedSubjects(prisma: PrismaClient) {
  let topicTotal = 0;

  // false = normal subjects, true = PYQ subjects
  for (const isPyq of [false, true]) {
    for (const s of SUBJECTS) {
      const subjectName = isPyq ? `${PYQ_PREFIX}${s.name}` : s.name;

      const subject = await prisma.subjects.upsert({
        where: { subject_name: subjectName },
        update: { is_pyq: isPyq },
        create: { subject_name: subjectName, is_pyq: isPyq },
      });

      // create only the topics that don't exist yet for THIS subject
      const existing = await prisma.topics.findMany({
        where: { subject_id: subject.subject_id },
        select: { topic_name: true },
      });
      const have = new Set(existing.map((t) => t.topic_name));
      const missing = s.topics.filter((name) => !have.has(name));

      if (missing.length > 0) {
        await prisma.topics.createMany({
          data: missing.map((topic_name) => ({
            subject_id: subject.subject_id,
            topic_name,
            is_pyq: isPyq,
          })),
        });
      }

      // keep the topic flag in sync with the subject flag
      await prisma.topics.updateMany({
        where: { subject_id: subject.subject_id },
        data: { is_pyq: isPyq },
      });

      topicTotal += s.topics.length;
    }
  }

  console.log(
    `✅ Subjects seeded: ${SUBJECTS.length * 2} subjects, ${topicTotal} topics`,
  );
}