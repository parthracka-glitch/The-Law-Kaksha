"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/features/landing/components/Footer";
import { Button } from "@/components/ui/Button";
import { FloatingWhatsAppSupport } from "@/components/FloatingWhatsAppSupport";
import { inferCaseCategory } from "@/features/case-studies/data/caseStudies";
import { apiRequest } from "@/lib/api";
import {
  ArrowLeft,
  ArrowRight,
  Scale,
  Check,
  GraduationCap,
  ChevronRight,
  Home,
  Lightbulb,
  Star,
} from "lucide-react";

export interface CaseStudyDetail {
  id: string;
  slug: string;
  title: string;
  subject: string;
  summary: string;
  badge?: string;
  marks?: string;
  precedent?: string;
  facts?: string;
  issue?: string;
  ruling?: string;
  model_answer?: string;
  key_takeaways?: string[];
  content?: string;

  // CA Foundation View
  ca_step1_provisions?: string;
  ca_step2_facts?: string;
  ca_step3_precedent?: string;
  ca_step4_conclusion?: string;
  ca_marking_scheme?: string;

  // CSEET View
  cseet_core_doctrine?: string;
  cseet_exam_traps?: string;
  cseet_practice_mcq?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

const FALLBACK_DETAILS: Record<string, CaseStudyDetail> = {
  "salomon-v-salomon-co-ltd": {
    id: "cs-salomon",
    slug: "salomon-v-salomon-co-ltd",
    title: "Salomon v. Salomon & Co. Ltd [1897] AC 22",
    subject: "The Companies Act, 2013",
    summary:
      "The foundational English House of Lords decision establishing that an incorporated company has an independent corporate legal personality distinct from its members and shareholders.",
    badge: "FOUNDATIONAL",
    marks: "6 Marks • High Yield",
    precedent: "House of Lords [1897] AC 22",
    facts:
      "Aron Salomon ran a prosperous leather and boot manufacturing business as a sole proprietor. He formed a company, Salomon & Co. Ltd., consisting of himself, his wife, daughter, and four sons. Salomon took 20,001 shares and £10,000 in secured debentures creating a floating charge over the company's assets. Each family member took 1 share. During a trade depression, the company went into liquidation. Unsecured creditors claimed that Salomon and the company were one and the same entity and that debentures held by him should be subordinated.",
    issue:
      "Whether an incorporated company possesses an independent corporate identity distinct from its subscribers and dominant shareholder, and whether a majority shareholder holding valid debentures can claim priority over unsecured creditors.",
    ruling:
      "The House of Lords unanimously reversed the Court of Appeal, holding that once a company is legally incorporated in compliance with statutory formalities, it is an independent legal entity entirely separate from its shareholders and directors. Salomon as a secured debenture holder was entitled to priority payment over ordinary unsecured creditors.",
    model_answer:
      "1. STATUTORY PROVISIONS:\nUnder Section 9 of the Companies Act, 2013, upon registration and issuance of the Certificate of Incorporation, a company becomes a body corporate with perpetual succession, power to acquire, hold, and dispose of property, to enter into contracts, and to sue and be sued in its own name.\n\n2. FACTS APPLICATION:\nHere, Salomon & Co. Ltd. was duly incorporated in accordance with legal formalities. The mere fact that Aron Salomon held 20,001 out of 20,007 shares does not make the business his personal agency. The company is at law an independent legal persona.\n\n3. LANDMARK PRECEDENT (Salomon v. Salomon & Co. Ltd.):\nThe House of Lords affirmed that the motive of incorporation is irrelevant if statutory requirements are fulfilled. The corporate veil shields members from company liabilities, and debentures held by a shareholder are legally valid and enforceable against the company's assets.\n\n4. DEFINITIVE CONCLUSION:\nSalomon is a legitimate secured creditor. His debenture claims (£10,000) take statutory precedence over unsecured third-party creditors in the liquidation waterfall.",
    key_takeaways: [
      "A company is at law a different person altogether from its subscribers.",
      "The motives of those promoting the company are irrelevant if statutory incorporation is valid.",
      "Debentures held by a majority shareholder maintain statutory priority over general unsecured claims.",
      "The corporate veil can only be lifted in statutory exceptions (fraud, tax evasion, sham company).",
    ],
    // CA Foundation Point of View
    ca_step1_provisions:
      "According to Section 9 of the Companies Act, 2013, from the date of incorporation mentioned in the certificate of incorporation, the subscribers to the memorandum and all other persons who may from time to time become members of the company shall be a body corporate by the name contained in the memorandum, capable of exercising all functions of an incorporated company under this Act and having perpetual succession with power to acquire, hold and dispose of property, and to contract and to sue and be sued in its own name.",
    ca_step2_facts:
      "In the given case, Salomon incorporated a company strictly complying with the Companies Act requirement of 7 members. Salomon took 20,001 shares and £10,000 debentures, while 6 family members took 1 share each. When the company suffered losses and went into liquidation, unsecured trade creditors claimed that the company was a mere sham and Salomon should be personally liable.",
    ca_step3_precedent:
      "In Salomon v. Salomon & Co. Ltd. [1897] AC 22, the House of Lords held that the company has a separate legal existence. Lord Macnaghten observed: 'The company is at law a different person altogether from the subscribers to the memorandum; and, though it may be that after incorporation the business is precisely the same as it was before, and the same persons are managers, and the same hands receive the profits, the company is not in law the agent of the subscribers or trustee for them.'",
    ca_step4_conclusion:
      "CONCLUSION:\n(i) Salomon is not personally liable for the debts of Salomon & Co. Ltd.\n(ii) As a holder of valid mortgage debentures, Salomon is entitled to be paid £10,000 in priority out of the realized assets before any disbursement to unsecured creditors.",
    ca_marking_scheme:
      "ICAI Marking Framework (Total 6 Marks):\n• Step 1 (Quoting Section 9 & Independent Entity): 2 Marks\n• Step 2 (Facts Application & Analysis of Salomon's Holding): 1.5 Marks\n• Step 3 (Citing Salomon v. Salomon precedent & Lord Macnaghten's ratio): 1.5 Marks\n• Step 4 (Definitive Conclusion regarding secured priority): 1 Mark",
    // CSEET Point of View
    cseet_core_doctrine:
      "DOCTRINE OF SEPARATE LEGAL ENTITY: Incorporation gives birth to a new legal person distinct from its members. Shareholders are neither owners of the company's property nor personally liable for its debts. Even if one member holds 99% of share capital, the company remains an independent juristic entity.",
    cseet_exam_traps:
      "ICSI Exam Traps:\n1. Trap: 'Can an employee who is also the 99% owner claim workmen's compensation from the company?' -> YES! As established in Lee v. Lee's Air Farming Ltd., a person can function simultaneously in dual capacities as director and employee of his own company.\n2. Trap: 'Does a sole shareholder hold an insurable interest in the timber owned by the company?' -> NO! In Macaura v. Northern Assurance Co. Ltd., shareholders hold no legal or equitable interest in company assets.",
    cseet_practice_mcq: {
      question:
        "Under Company Law (Salomon v. Salomon & Co. Ltd.), what is the legal relationship between an incorporated company and its majority shareholder?",
      options: [
        "The company is considered a trustee holding property on behalf of its majority shareholder.",
        "The company is an independent legal entity, entirely distinct from its members and shareholders.",
        "The majority shareholder is personally liable as an undisclosed principal for all company debts.",
        "The company acts as the personal commercial agent of the dominant director.",
      ],
      correctIndex: 1,
      explanation:
        "Correct Answer: B. The House of Lords held that once incorporated, a company is at law a distinct legal entity (persona ficta) and is neither the agent nor trustee of its subscribers.",
    },
  },

  "mohoribibee-v-dharmodas-ghose": {
    id: "cs-mohoribibee",
    slug: "mohoribibee-v-dharmodas-ghose",
    title: "Mohoribibee v. Dharmodas Ghose (1903) 30 IA 114",
    subject: "The Indian Contract Act, 1872",
    summary:
      "Landmark Privy Council ruling establishing that an agreement entered into by a minor is void ab initio under Section 11, and no restitution can be claimed.",
    badge: "ICAI FAVORITE",
    marks: "6 Marks Model Case",
    precedent: "Privy Council (1903) 30 IA 114 : ILR 30 Cal 539",
    facts:
      "Dharmodas Ghose, a minor, mortgaged his immovable property in favour of Brahmo Dutt, a moneylender, to secure a loan of ₹20,000. At the time of the transaction, the moneylender's attorney knew that Dharmodas was a minor. Later, Dharmodas through his mother brought an action for declaration that the mortgage was void and cancelled. The moneylender contended that the minor had fraudulently represented his age and claimed refund of the advanced money under Section 64/65 of the Indian Contract Act.",
    issue:
      "Whether a mortgage executed by a minor is void or voidable, and whether the moneylender is entitled to restitution of money advanced under Section 64 or 65.",
    ruling:
      "The Privy Council, speaking through Sir Lord Davey, held that Section 11 of the Indian Contract Act makes it imperative that an agreement made by an incompetent person (such as a minor) is void ab initio (void from the very beginning). Therefore, the mortgage was entirely null and void. Furthermore, Section 64 and Section 65 apply only to agreements between competent parties or voidable contracts that are later rescinded; neither section applies to agreements that were void ab initio.",
    model_answer:
      "1. APPLICABLE PROVISIONS:\nUnder Section 10 and Section 11 of the Indian Contract Act, 1872, every person is competent to contract who is of the age of majority according to the law to which he is subject, of sound mind, and not disqualified by law.\n\n2. LEGAL PRINCIPLE (RATIO DECIDENDI):\nAs affirmed in the locus classicus Mohoribibee v. Dharmodas Ghose (1903), a contract entered into by a minor is absolute void ab initio. The rule of estoppel (Section 115, Evidence Act) does not apply against a minor. There can be no ratification of an agreement upon attaining majority because a void transaction cannot be validated retrospectively.\n\n3. RESTITUTION DOCTRINE:\nUnder the Specific Relief Act, 1963 (Section 33), if a minor has received any benefit, the Court may require him to restore the benefit only if the goods/property are traceable in his hands and justice so requires, but money cannot be ordered to be refunded if spent.",
    key_takeaways: [
      "A minor's agreement is void ab initio — not merely voidable.",
      "The doctrine of estoppel cannot be invoked against a minor under Section 115.",
      "A minor cannot ratify a contract entered during minority after attaining majority.",
      "Sections 64 and 65 of ICA 1872 do not apply to void ab initio contracts.",
    ],
    // CA Foundation Point of View
    ca_step1_provisions:
      "According to Section 10 of the Indian Contract Act, 1872, all agreements are contracts if they are made by the free consent of parties competent to contract, for a lawful consideration and with a lawful object. Section 11 further specifies that every person is competent to contract who is of the age of majority according to the law to which he is subject, and who is of sound mind and is not disqualified from contracting by any law.",
    ca_step2_facts:
      "In the present case, Dharmodas Ghose was a minor when he executed the mortgage in favour of Brahmo Dutt. Although ₹20,000 was stated in the deed, only ₹8,000 was actually paid. The attorney of Brahmo Dutt was fully aware of Dharmodas's minority at the time of execution. Dharmodas subsequently instituted proceedings through his guardian to cancel the mortgage.",
    ca_step3_precedent:
      "The Privy Council in Mohoribibee v. Dharmodas Ghose (1903) 30 IA 114 authoritatively laid down that the Indian Contract Act requires parties to be competent, and an agreement with a minor is void ab initio. The doctrine of estoppel cannot be applied to defeat a positive statutory prohibition. Sections 64 and 65 apply only where a contract exists and is subsequently avoided or discovered to be void; they have no application to an agreement void ab initio.",
    ca_step4_conclusion:
      "CONCLUSION:\n(i) The mortgage deed executed by the minor Dharmodas Ghose is void ab initio and of no legal effect.\n(ii) The moneylender cannot recover the advanced money under Section 64 or 65 of the Indian Contract Act.",
    ca_marking_scheme:
      "ICAI Marking Framework (Total 6 Marks):\n• Step 1 (Section 10 & 11 Competency to Contract): 2 Marks\n• Step 2 (Facts Application & Attorney's Knowledge): 1.5 Marks\n• Step 3 (Citing Mohoribibee ratio & Section 64/65 exclusion): 1.5 Marks\n• Step 4 (Definitive Verdict on Void Ab Initio & No Refund): 1 Mark",
    // CSEET Point of View
    cseet_core_doctrine:
      "MINORS' CAPACITY TO CONTRACT: In India, a minor's agreement is completely void ab initio (void from inception). A minor can always plead his minority as a complete defence. Rule of estoppel does not apply against a minor, nor can an agreement made during minority be ratified after turning 18.",
    cseet_exam_traps:
      "ICSI Exam Traps:\n1. Trap: 'Can a minor be a beneficiary or promisee in a contract?' -> YES! Law protects minors from liabilities, not from receiving benefits (e.g. promissory note executed in favour of a minor is enforceable).\n2. Trap: 'Can a minor's property be attached for necessaries supplied?' -> YES, but only his estate/property is liable under Section 68; the minor is NEVER personally liable.",
    cseet_practice_mcq: {
      question:
        "Under the Indian Contract Act, 1872 (Mohoribibee v. Dharmodas Ghose), what is the legal status of an agreement entered into with a minor?",
      options: [
        "It is voidable at the option of the minor upon attaining majority.",
        "It is valid if supported by adequate consideration and signed in good faith.",
        "It is void ab initio (completely void from the very beginning).",
        "It is enforceable as an equitable contract under the doctrine of restitution.",
      ],
      correctIndex: 2,
      explanation:
        "Correct Answer: C. In Mohoribibee v. Dharmodas Ghose, the Privy Council settled that an agreement with a minor is void ab initio, and the moneylender cannot enforce it or claim restitution under Section 64/65.",
    },
  },

  "carlill-v-carbolic-smoke-ball-co": {
    id: "cs-carlill",
    slug: "carlill-v-carbolic-smoke-ball-co",
    title: "Carlill v. Carbolic Smoke Ball Co. [1893] 1 QB 256",
    subject: "The Indian Contract Act, 1872",
    summary:
      "Landmark Court of Appeal decision establishing that an offer made to the public at large (General Offer) can be accepted through performance of conditions without prior notification.",
    badge: "LANDMARK PRECEDENT",
    marks: "6 Marks Case Problem",
    precedent: "Court of Appeal [1893] 1 QB 256",
    facts:
      "The Carbolic Smoke Ball Co. advertised in several newspapers that it would pay £100 reward to anyone who contracted influenza, cold, or any disease caused by taking cold, after using their ball three times daily for two weeks according to printed directions. To prove their sincerity, they deposited £1,000 with the Alliance Bank, Regent Street. Mrs. Carlill bought and used the smoke ball as directed from November 1891 to January 1892, but contracted influenza. The company refused payment, contending that the ad was a mere sales puff, no contract could be made with the whole world, and Mrs. Carlill never communicated her acceptance.",
    issue:
      "Whether an advertisement addressed to the world constitutes a binding offer and whether acceptance of a general offer requires express advance notification before performance.",
    ruling:
      "The Court of Appeal held that the advertisement was a binding General Offer. Deposit of £1,000 proved sincerity and intention to create legal relations. Under the law of contracts (Section 8 of Indian Contract Act), performance of the conditions of an offer constitutes valid acceptance without requiring advance communication.",
    model_answer:
      "1. STATUTORY PROVISION:\nSection 8 of the Indian Contract Act, 1872 provides that performance of the conditions of a proposal constitutes acceptance of the proposal.\n\n2. GENERAL OFFER DOCTRINE:\nAn offer made to the public at large (General Offer) can be accepted by any person who performs the stipulated conditions with knowledge of the offer (Carlill v. Carbolic Smoke Ball Co.).\n\n3. CONCLUSION:\nMrs. Carlill performed all terms as prescribed; a completed contract came into existence, and the company was legally bound to pay the £100 reward.",
    key_takeaways: [
      "A general offer made to the world can be accepted by any member of the public.",
      "Performance of conditions is sufficient acceptance without advance notice (Section 8).",
      "Depositing funds in a bank proves intention to create legal relations (not a mere puff).",
    ],
    // CA Foundation Point of View
    ca_step1_provisions:
      "According to Section 2(a) and Section 8 of the Indian Contract Act, 1872, an offer may be made to a specific person or to the public at large (General Offer). Section 8 states: 'Performance of the conditions of a proposal, or the acceptance of any consideration for a reciprocal promise which may be offered with a proposal, is an acceptance of the proposal.' Communication of acceptance is dispensed with when the offeror by his offer indicates that performance of the condition will suffice.",
    ca_step2_facts:
      "The Carbolic Smoke Ball Co. advertised a £100 reward for anyone who contracted influenza after using their ball as directed, and deposited £1,000 in a bank as proof of sincerity. Mrs. Carlill purchased the ball, used it strictly as instructed, and contracted influenza.",
    ca_step3_precedent:
      "In Carlill v. Carbolic Smoke Ball Co. [1893] 1 QB 256, Bowen L.J. and Lindley L.J. rejected the company's defence, holding: (i) An offer can be made to the entire world, and matures into a contract with anyone who comes forward and performs the condition; (ii) The deposit of £1,000 was conclusive evidence of intention to create legal relations; (iii) In unilateral contracts, notification of acceptance is not required before performing the condition.",
    ca_step4_conclusion:
      "CONCLUSION:\nA binding contract was created between Mrs. Carlill and the Carbolic Smoke Ball Co. upon her performance of the condition. Mrs. Carlill is entitled to recover the £100 reward.",
    ca_marking_scheme:
      "ICAI Marking Framework (Total 6 Marks):\n• Step 1 (Section 8 & General Offer Principle): 2 Marks\n• Step 2 (Facts Analysis & Deposit of £1,000 Sincerity): 1.5 Marks\n• Step 3 (Citing Carlill v Carbolic Smoke Ball ratio): 1.5 Marks\n• Step 4 (Definitive Finding of Breach & Reward Recovery): 1 Mark",
    // CSEET Point of View
    cseet_core_doctrine:
      "GENERAL OFFER & PERFORMANCE AS ACCEPTANCE: Unlike a specific offer which can only be accepted by the person to whom it is made, a General Offer is made to the world at large. Any person possessing knowledge of the offer can accept it merely by performing the specified condition (Section 8), without giving notice of acceptance.",
    cseet_exam_traps:
      "ICSI Exam Traps:\n1. Trap: 'Can a person who had NO knowledge of the reward claim it after performing the act?' -> NO! In Lalman Shukla v. Gauri Dutt, performance without knowledge of the offer does NOT create a contract.\n2. Trap: 'Is an invitation to offer the same as a general offer?' -> NO! Display of goods in a shop or tender notices are invitations to offer, not offers.",
    cseet_practice_mcq: {
      question:
        "Under Contract Law (Carlill v. Carbolic Smoke Ball Co.), how does an offeree accept a General Offer made to the public at large?",
      options: [
        "By sending an express written acceptance by registered post within 14 days.",
        "By performing the conditions stipulated in the offer without advance communication (Section 8).",
        "By obtaining prior confirmation from the offeror's bank.",
        "By executing a formal bilateral deed attested by witnesses.",
      ],
      correctIndex: 1,
      explanation:
        "Correct Answer: B. Under Section 8 and the rule in Carlill v. Carbolic Smoke Ball Co., performing the conditions of a general offer is valid acceptance without requiring advance communication.",
    },
  },
  "kesavananda-bharati-v-state-of-kerala": {
    id: "cs-kesavananda",
    slug: "kesavananda-bharati-v-state-of-kerala",
    title: "Kesavananda Bharati v. State of Kerala [1973] 4 SCC 225",
    subject: "Constitutional Law",
    summary:
      "The landmark 13-judge Supreme Court Constitution Bench decision that established the Basic Structure Doctrine of the Indian Constitution.",
    badge: "JUDICIAL INTERPRETATION",
    marks: "10 Marks • Constitutional Landmark",
    precedent: "Supreme Court of India (1973) 4 SCC 225",
    facts:
      "Swami Kesavananda Bharati, head of the Edneer Mutt in Kerala, challenged Kerala Land Reforms legislation restricting management of religious property. During the pendency of the petition, Parliament enacted the 24th, 25th, and 29th Constitutional Amendments asserting unlimited power under Article 368 to amend any part of the Constitution, including Fundamental Rights.",
    issue:
      "Whether Parliament's amending power under Article 368 of the Constitution of India is absolute and unlimited, or whether there are implied limitations protecting the fundamental identity of the Constitution.",
    ruling:
      "By a historic 7:6 majority, the Supreme Court held that while Parliament can amend any provision of the Constitution under Article 368, it cannot alter, abrogate, or destroy the 'Basic Structure' or essential features of the Constitution.",
    model_answer:
      "1. CONSTITUTIONAL PROVISION:\nArticle 368 empowers Parliament to amend the Constitution by way of addition, variation, or repeal.\n\n2. ISSUE & RATIO DECIDENDI:\nOverruling Golaknath (1967) in part, the 13-judge bench distinguished 'amendment' from 'abrogation', holding that 'amend' does not mean destroying the foundational framework.\n\n3. BASIC STRUCTURE ELEMENTS:\nSupremacy of the Constitution, secularism, federalism, judicial review, separation of powers, and democratic republic form part of the unamendable Basic Structure.\n\n4. CONCLUSION:\nParliament's constituent power under Article 368 is wide but subject to judicial review whenever an amendment damages the Basic Structure.",
    key_takeaways: [
      "Parliament can amend Fundamental Rights under Article 368, but cannot destroy the Basic Structure.",
      "Judicial review is an integral part of the Basic Structure Doctrine.",
      "The 13-judge bench ruling remains the largest bench ever constituted by the Supreme Court of India.",
    ],
    ca_step1_provisions:
      "Article 368 of the Constitution of India governs the power and procedure of Parliament to amend the Constitution.",
    ca_step2_facts:
      "The petitioner challenged Kerala land reforms and subsequent Constitutional Amendments (24th, 25th, 29th) that sought to insulate laws from judicial review.",
    ca_step3_precedent:
      "In Kesavananda Bharati v. State of Kerala (1973) 4 SCC 225, the 13-judge bench propounded the Basic Structure Doctrine by a 7:6 majority.",
    ca_step4_conclusion:
      "The Basic Structure of the Constitution is inviolable and any constitutional amendment violating it is liable to be struck down.",
    ca_marking_scheme:
      "Evaluation Key: Cite Article 368, Golaknath distinction, 7:6 majority ratio, and illustrative Basic Structure features.",
    cseet_core_doctrine:
      "BASIC STRUCTURE DOCTRINE: Parliament's power to amend the Constitution under Article 368 is not unlimited — it cannot destroy the core identity (Basic Structure) of the Constitution.",
    cseet_exam_traps:
      "Exam Tip: Basic Structure is NOT exhaustively defined in the text of the Constitution; it is a judicially evolved doctrine developed case by case.",
    cseet_practice_mcq: {
      question:
        "Which landmark Supreme Court judgment established the 'Basic Structure Doctrine' of the Indian Constitution?",
      options: [
        "A.K. Gopalan v. State of Madras",
        "Kesavananda Bharati v. State of Kerala",
        "Maneka Gandhi v. Union of India",
        "Shankari Prasad v. Union of India",
      ],
      correctIndex: 1,
      explanation:
        "Correct Answer: B. In Kesavananda Bharati v. State of Kerala (1973), a 13-judge bench established that Parliament cannot alter the Basic Structure of the Constitution.",
    },
  },
  "state-of-maharashtra-v-som-nath-thapa": {
    id: "cs-somnath-thapa",
    slug: "state-of-maharashtra-v-som-nath-thapa",
    title: "State of Maharashtra v. Som Nath Thapa [1998] 5 SCC 766",
    subject: "Criminal Law",
    summary:
      "A significant Supreme Court judgment concerning the scope of criminal conspiracy, mens rea, and framing of charges under criminal law.",
    badge: "CRIMINAL LAW",
    marks: "8 Marks • Criminal Procedure",
    precedent: "Supreme Court of India (1998) 5 SCC 766",
    facts:
      "Following the 1993 Mumbai serial bomb blasts, charges were framed against several accused, including customs and police officials, under TADA and IPC Section 120B for criminal conspiracy in facilitating the smuggling of RDX and arms. The High Court quashed certain charges, prompting the State of Maharashtra to appeal.",
    issue:
      "What is the threshold of knowledge and prima facie suspicion required to establish criminal conspiracy and frame charges at the stage of trial?",
    ruling:
      "The Supreme Court clarified that at the stage of framing charges, the Court only needs to examine whether there is a strong suspicion (prima facie ground) that the accused committed the offence. For criminal conspiracy, knowledge of the illegal act and agreement to facilitate it suffice even if the conspirator does not know every minute detail.",
    model_answer:
      "1. STATUTORY FRAMEWORK:\nSection 120A & 120B of the IPC (now Section 61 BNS) define criminal conspiracy as an agreement between two or more persons to do an illegal act or a legal act by illegal means.\n\n2. PRIMA FACIE CHARGE STAGE:\nAt the charge-framing stage, probative value of materials is not weighed like a final conviction; existence of strong prima facie grounds is sufficient.\n\n3. KNOWLEDGE & PARTICIPATION:\nTo establish conspiracy, it is enough that the accused knew the unlawful object and intentionally aided or agreed to its execution.\n\n4. CONCLUSION:\nThe Supreme Court restored the test of prima facie suspicion for framing conspiracy charges.",
    key_takeaways: [
      "At the charge-framing stage, strong suspicion backed by material is sufficient to proceed to trial.",
      "Criminal conspiracy requires meeting of minds to achieve an illegal object.",
      "Every conspirator need not know all co-conspirators or every step of the plan.",
    ],
    ca_step1_provisions:
      "Criminal conspiracy is defined under Section 120A IPC (Section 61 of Bharatiya Nyaya Sanhita), and charge framing is governed by CrPC / BNSS provisions.",
    ca_step2_facts:
      "The State challenged the discharge of officials accused of facilitating arms smuggling in the 1993 blasts conspiracy.",
    ca_step3_precedent:
      "In State of Maharashtra v. Som Nath Thapa, the Supreme Court laid down the standard for framing charges in criminal conspiracy cases.",
    ca_step4_conclusion:
      "If the court finds prima facie grounds to presume the accused committed the offence, charges must be framed.",
    ca_marking_scheme:
      "Evaluation Key: Distinguish charge-framing threshold from final proof beyond reasonable doubt.",
    cseet_core_doctrine:
      "CRIMINAL CONSPIRACY & CHARGE FRAMING: An agreement to commit an illegal act constitutes conspiracy, and prima facie strong suspicion suffices at the charge-framing stage.",
    cseet_exam_traps:
      "Exam Tip: Do not confuse the threshold for framing charges (prima facie suspicion) with the threshold for conviction (proof beyond reasonable doubt).",
    cseet_practice_mcq: {
      question:
        "In State of Maharashtra v. Som Nath Thapa, what standard did the Supreme Court affirm for framing criminal charges?",
      options: [
        "Proof beyond all reasonable doubt",
        "Strong prima facie suspicion grounded in material on record",
        "Confession of all co-accused",
        "Preponderance of civil probabilities",
      ],
      correctIndex: 1,
      explanation:
        "Correct Answer: B. At the stage of framing charges, the Court only assesses whether there is strong prima facie suspicion based on the material on record.",
    },
  },
};

export default function CaseStudyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "salomon-v-salomon-co-ltd";
  const [caseData, setCaseData] = useState<CaseStudyDetail>(
    FALLBACK_DETAILS[slug] || FALLBACK_DETAILS["salomon-v-salomon-co-ltd"]
  );

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const res = await apiRequest<{ caseStudy?: CaseStudyDetail; data?: CaseStudyDetail } & CaseStudyDetail>(
          `/api/case-studies/${slug}`
        );
        if (res.success && res.data) {
          const raw = res.data;
          const found =
            raw.caseStudy ||
            raw.data ||
            (raw.title ? (raw as CaseStudyDetail) : null);

          if (found && isMounted) {
            setCaseData((prev) => ({
              ...prev,
              ...found,
              id: found.id || prev.id || slug,
              slug: found.slug || prev.slug || slug,
              title: found.title || prev.title,
              subject:
                found.subject ||
                (found as unknown as { act_name?: string }).act_name ||
                prev.subject,
              summary: found.summary || prev.summary,
              badge: found.badge || prev.badge,
              marks: found.marks || prev.marks,
              precedent: found.precedent || prev.precedent,
              facts: found.facts || prev.facts,
              issue: found.issue || prev.issue,
              ruling: found.ruling || prev.ruling,
              model_answer:
                found.model_answer ||
                (found as unknown as { content?: string }).content ||
                prev.model_answer,
              key_takeaways:
                Array.isArray(found.key_takeaways) && found.key_takeaways.length > 0
                  ? found.key_takeaways
                  : prev.key_takeaways,
            }));
          }
        }
      } catch {
        // Fallback remains
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const categoryName = inferCaseCategory(caseData.subject, caseData.title);

  const step1Text =
    caseData.ca_step1_provisions ||
    caseData.issue ||
    `Statutory framework and legal provisions under ${caseData.subject}.`;
  const step2Text =
    caseData.ca_step2_facts ||
    caseData.facts ||
    caseData.summary;
  const step3Text =
    caseData.ca_step3_precedent ||
    caseData.ruling ||
    caseData.cseet_core_doctrine ||
    caseData.summary;
  const step4Text =
    caseData.ca_step4_conclusion ||
    caseData.model_answer ||
    caseData.ruling ||
    caseData.summary;

  const takeawaysList =
    Array.isArray(caseData.key_takeaways) && caseData.key_takeaways.length > 0
      ? caseData.key_takeaways.slice(0, 4)
      : [
          caseData.summary,
          `Core precedent established in ${caseData.precedent || caseData.title}.`,
        ];

  const principlesList = [
    categoryName,
    caseData.subject,
    caseData.badge || "Landmark Precedent",
    "Judicial Ratio Decidendi",
  ].filter(Boolean);

  const examPrepItems = [
    caseData.marks || "High-Yield Exam Case",
    caseData.ca_marking_scheme
      ? caseData.ca_marking_scheme.split("\n")[0]
      : "4-Step ICAI Answer Structure",
    caseData.cseet_exam_traps
      ? "Common Exam Traps & Exceptions"
      : "Direct Statutory Application",
    "Short & Long Theory Questions",
  ];

  const steps = [
    { num: 1, title: "Step 1: Relevant Statutory Provisions", body: step1Text },
    { num: 2, title: "Step 2: Relevant Facts of the Case", body: step2Text },
    { num: 3, title: "Step 3: Judicial Precedent / Application", body: step3Text },
    { num: 4, title: "Step 4: Conclusion", body: step4Text },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#9ECFFD] via-[#E5F2FF] to-[#F6FAFF] text-[#102347] flex flex-col antialiased selection:bg-[#D8EDFF] selection:text-[#102347]">
      <Navbar />

      <main className="flex-1 w-full max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
        {/* Single Back Button + Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined" && window.history.length > 1) {
                router.back();
              } else {
                router.push("/case-studies");
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 hover:bg-white border border-white text-[13px] font-bold text-[#102347] shadow-2xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#1E56A0]" />
            <span>Back</span>
          </button>

          <nav
            aria-label="Breadcrumb"
            className="inline-flex items-center flex-wrap gap-1.5 text-[12.5px] font-semibold text-[#3E5773]"
          >
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#102347]">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#7B95B0]" />
            <Link href="/case-studies" className="hover:text-[#102347]">
              Case Studies
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#7B95B0]" />
            <span className="text-[#3E5773]">{categoryName}</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#7B95B0]" />
            <span className="font-bold text-[#102347] truncate max-w-[180px] sm:max-w-[260px]">
              {caseData.title.split("[")[0].trim()}
            </span>
          </nav>
        </div>

        {/* Introduction Card */}
        <section className="relative overflow-hidden bg-white rounded-[26px] border border-[#DCEBFB] shadow-[0_18px_44px_-14px_rgba(16,35,71,0.12)] p-6 sm:p-8 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6">
            <div className="md:col-span-8">
              <div className="flex flex-wrap items-center gap-2 mb-3.5">
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#E2EEFF] text-[#1E56A0]">
                  {caseData.subject}
                </span>
                {caseData.badge && (
                  <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#EDF5FF] text-[#102347]">
                    {caseData.badge}
                  </span>
                )}
                {caseData.marks && (
                  <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#FFF3D6] text-[#9A6700]">
                    {caseData.marks}
                  </span>
                )}
              </div>

              <h1 className="font-heading text-[clamp(1.65rem,3.4vw,2.35rem)] font-extrabold text-[#102347] leading-[1.15] tracking-[-0.02em]">
                {caseData.title}
              </h1>

              {caseData.precedent && (
                <div className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F9FF] border border-[#DCEBFB] text-[12.5px] font-bold text-[#3E5773]">
                  <Scale className="w-4 h-4 text-[#D99B26] shrink-0" />
                  <span>Landmark Precedent Citation: {caseData.precedent}</span>
                </div>
              )}
            </div>

            <div className="hidden md:flex md:col-span-4 justify-end">
              <Image
                src="/images/hero/cta-gavel-books.jpg"
                alt="Judge gavel and law books"
                width={320}
                height={240}
                className="w-48 h-auto object-contain mix-blend-multiply drop-shadow-[0_10px_20px_rgba(16,35,71,0.12)]"
              />
            </div>
          </div>

          {/* Core Legal Ratio Decidendi Highlight Box */}
          <div className="mt-6 p-4 sm:p-5 rounded-[18px] bg-[#E8F3FF] border border-[#CFE4FB]">
            <span className="block font-heading text-[11.5px] font-extrabold uppercase tracking-wider text-[#1E56A0] mb-1.5">
              Core Legal Ratio Decidendi
            </span>
            <p className="text-[14.5px] sm:text-[15.5px] text-[#102347] leading-[1.6] font-semibold">
              {caseData.summary}
            </p>
          </div>
        </section>

        {/* Four Clearly Separated Numbered Reading Sections */}
        <div className="space-y-4 mb-6">
          {steps.map((step) => (
            <section
              key={step.num}
              className="bg-white rounded-[22px] border border-[#DCEBFB] shadow-[0_10px_28px_-12px_rgba(16,35,71,0.09)] p-5 sm:p-7 flex items-start gap-4 sm:gap-5"
            >
              <div
                aria-hidden="true"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1E56A0] text-white font-heading font-extrabold text-sm sm:text-base flex items-center justify-center shrink-0 mt-0.5 shadow-xs"
              >
                {step.num}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-[17px] sm:text-[19px] font-extrabold text-[#102347] leading-snug">
                  {step.title}
                </h2>
                <p className="mt-2 text-[14.5px] sm:text-[15.5px] text-[#3E5773] leading-[1.7] font-medium whitespace-pre-line">
                  {step.body}
                </p>
              </div>
            </section>
          ))}
        </div>

        {/* Three Compact Learning Cards */}
        <section aria-label="Learning Highlights" className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-8">
          <div className="rounded-[22px] bg-[#E8F3FF] border border-[#CFE4FB] p-5 shadow-2xs">
            <h3 className="font-heading text-[15.5px] font-extrabold text-[#102347] flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-[#D99B26] shrink-0" />
              <span>Key Legal Principles</span>
            </h3>
            <ul className="space-y-2">
              {principlesList.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13px] text-[#284261] font-semibold">
                  <Check className="w-4 h-4 text-[#1E56A0] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[22px] bg-[#FFF7DF] border border-[#F5E4AF] p-5 shadow-2xs">
            <h3 className="font-heading text-[15.5px] font-extrabold text-[#102347] flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 text-[#D99B26] fill-[#D99B26] shrink-0" />
              <span>Important Takeaways</span>
            </h3>
            <ul className="space-y-2">
              {takeawaysList.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2 text-[13px] text-[#4D3B12] font-semibold leading-snug">
                  <Check className="w-4 h-4 text-[#1D6B37] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[22px] bg-[#E8F3FF] border border-[#CFE4FB] p-5 shadow-2xs">
            <h3 className="font-heading text-[15.5px] font-extrabold text-[#102347] flex items-center gap-2 mb-3">
              <GraduationCap className="w-4 h-4 text-[#102347] shrink-0" />
              <span>Exam Preparation</span>
            </h3>
            <ul className="space-y-2">
              {examPrepItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13px] text-[#284261] font-semibold leading-snug">
                  <Check className="w-4 h-4 text-[#1E56A0] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Promotional CTA Banner: Keep Learning. Keep Growing. */}
        <section className="relative overflow-hidden rounded-[26px] sm:rounded-[30px] bg-gradient-to-r from-[#DCEEFF] via-[#E8F4FF] to-[#D6EBFF] border border-white shadow-[0_18px_42px_-14px_rgba(16,35,71,0.12)] px-6 py-8 sm:px-10 sm:py-10">
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6">
            <div className="md:col-span-8 text-center md:text-left flex flex-col items-center md:items-start">
              <h2 className="font-heading font-extrabold text-[clamp(1.6rem,3vw,2.15rem)] leading-[1.15] text-[#102347]">
                Keep Learning. Keep Growing.
              </h2>
              <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] text-[#3E5773] leading-relaxed font-medium max-w-[460px]">
                Explore more landmark judgments and strengthen your legal understanding with The Law Kaksha.
              </p>
              <div className="mt-5">
                <Button href="/case-studies" variant="primary" size="lg">
                  <span>Explore More Case Studies</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="hidden md:flex md:col-span-4 justify-end">
              <Image
                src="/images/hero/cta-gavel-books.jpg"
                alt="3D wooden judge gavel, law books, and golden balance scale"
                width={320}
                height={240}
                className="w-52 h-auto rounded-2xl object-contain mix-blend-multiply drop-shadow-[0_12px_22px_rgba(16,35,71,0.14)]"
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsAppSupport />
    </div>
  );
}
