import sept9VaccineImg from '../assets/images/sept9_vaccine_structure_1796377410905.jpg';
import tnbcGlycoImg from '../assets/images/tnbc_glycobiology_mesh_1796377414471.jpg';

export type ArchiveCategory =
  | 'All'
  | 'Oncology'
  | 'Wet-Lab'
  | 'Bioinformatics'
  | 'Publications & Notes'
  | 'Certifications';

export type CredentialGroup =
  | 'All'
  | 'Societies & Peer Review'
  | 'Coursera'
  | 'NPTEL'
  | 'Workshops';

export interface ArchiveItem {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  category: Exclude<ArchiveCategory, 'All'>;
  tags: Exclude<ArchiveCategory, 'All'>[];
  statusLabel: string;
  statusTone: 'emerald' | 'cyan' | 'neutral';
  year: string;
  venue: string;
  doi?: string;
  externalUrl?: string;
  externalLabel?: string;
  credentialId?: string;
  image?: string;
  summary: string;
  abstract: string[];
  methods: string[];
  outcomes: string[];
  featured?: boolean;
}

export interface ResearchPillar {
  number: string;
  title: string;
  proficiency: number;
  proficiencyLabel: string;
  description: string;
  linkedWorkIds: string[];
}

export interface TimelineEntry {
  period: string;
  role: string;
  institution: string;
  location: string;
  focus: string;
  highlights: string[];
  current?: boolean;
}

export interface LeadershipEntry {
  period: string;
  role: string;
  organization: string;
  description: string;
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  group: Exclude<CredentialGroup, 'All'>;
  year: string;
  credentialId?: string;
  verifyUrl?: string;
  image?: string;
  pdfUrl?: string;
  badgeCode?: string;
  summary: string;
  details: string[];
}

const img = (filename: string) => `./images/${filename}`;
const certPdf = (filename: string) => `./certificates/${filename}`;

export const PROFILE = {
  name: 'Harkirat Singh',
  role: 'Ph.D. Research Scholar — Oncology & Medical Biotechnology',
  subrole: 'Wet-Lab & Computational Biology',
  affiliation: 'Center of Medical Biotechnology, Amity University, Noida',
  alumni: 'Alumnus, Bennett University, Greater Noida',
  location: 'Noida, UP / Karnal, Haryana, India',
  availability: 'Open to Oncology Collaborations, Conferences & Academic Exchange',
  email: 'Harkiratsingh1709@gmail.com',
  phone: '+91-8307211896',
  orcid: 'https://orcid.org/0009-0005-2365-4642',
  orcidId: '0009-0005-2365-4642',
  linkedin: 'https://www.linkedin.com/in/harkirat-singh-6b9894206',
  github: 'https://github.com/Harkirat-singhh',
  cvPath: './CV.pdf',
  heroImage: './assets/aistudio/3D_model_-_Harry_68424286.png',
  statement:
    'Investigating aberrant tumor glycobiology in Triple-Negative Breast Cancer (TNBC), immunoinformatics-guided multi-epitope vaccine engineering, and translational wet-lab to in silico oncology pipelines.',
};

export const HERO_METRICS = [
  { value: 3, suffix: '+', label: 'Years Active Research', detail: 'Amity, NDRI & Bennett' },
  { value: 10, suffix: '+', label: 'Field Trips & Lab Visits', detail: 'National Institutes & BSL Sites' },
  { value: 2, suffix: '+', label: 'Industry & National Lab Stints', detail: 'NDRI Karnal & Patanjali' },
  { value: 1, suffix: '', label: 'Peer-Reviewed Publication', detail: 'BMC Immunology · Mar 2026' },
];

export const CORE_METHODS = [
  'Animal Cell Culture',
  'qRT-PCR',
  'SDS-PAGE',
  'R / Bioconductor',
  'Python',
  'Homology Modeling',
  'Immunoinformatics',
  'Molecular Docking',
  'SQL',
  'BSL-III Protocols',
];

export const ARCHIVE_ITEMS: ArchiveItem[] = [
  {
    id: 'sept9-bmc-immunology',
    index: '01',
    title:
      'In silico design and immunoinformatics evaluation of a multi-epitope vaccine targeting SEPT9 for gastrointestinal adenocarcinomas',
    shortTitle: 'SEPT9 Multi-Epitope Vaccine (BMC Immunology)',
    category: 'Oncology',
    tags: ['Oncology', 'Bioinformatics', 'Publications & Notes'],
    statusLabel: 'Peer-Reviewed',
    statusTone: 'emerald',
    year: 'Mar 2026',
    venue: 'BMC Immunology · Springer Nature',
    doi: 'https://doi.org/10.1186/s12865-026-00831-x',
    externalUrl: 'https://doi.org/10.1186/s12865-026-00831-x',
    externalLabel: 'Read Article at Springer Nature (DOI)',
    image: sept9VaccineImg,
    featured: true,
    summary:
      'Peer-reviewed immunoinformatics pipeline engineering a chimeric multi-epitope therapeutic vaccine candidate targeting Septin-9 (SEPT9) dysregulation in gastrointestinal adenocarcinomas.',
    abstract: [
      'Gastrointestinal adenocarcinomas remain a leading cause of global cancer mortality, frequently exhibiting epigenetic silencing and isoform-specific dysregulation of Septin-9 (SEPT9). This study presents a rational reverse-vaccinology and immunoinformatics framework to design a stable, non-allergenic, multi-epitope subunit vaccine construct directed against conserved antigenic domains of human SEPT9.',
      'Cytotoxic T-lymphocyte (CTL), helper T-lymphocyte (HTL), and linear B-cell epitopes were screened for broad HLA population coverage, IFN-γ induction, antigenicity, and absence of human off-target toxicity. Selected epitopes were assembled with GPGPG, AAY, and KK linkers alongside an N-terminal toll-like receptor adjuvant to enhance innate dendritic priming.',
      'Tertiary structure modeling, Ramachandran validation, molecular docking against TLR4/MHC complexes, molecular dynamics stability profiling, and in silico immune simulations confirmed robust binding affinity, favorable physicochemical stability, and sustained adaptive immune memory responses suitable for downstream wet-lab expression and preclinical validation.',
    ],
    methods: [
      'Reverse Vaccinology & Epitope Mapping (CTL / HTL / B-cell)',
      'HLA Population Coverage & Antigenicity Filtering',
      '3D Structure Refinement & Ramachandran Validation',
      'TLR4 / MHC Molecular Docking & Immune Simulation',
    ],
    outcomes: [
      'Published in BMC Immunology (Springer Nature, March 2026)',
      'DOI: 10.1186/s12865-026-00831-x',
      'Validated high-affinity docking and codon-optimized expression design for E. coli K12',
    ],
  },
  {
    id: 'tnbc-aberrant-glycosylation',
    index: '02',
    title: 'Aberrant Glycosylation Pathways in Triple-Negative Breast Cancer (TNBC)',
    shortTitle: 'Aberrant Glycosylation in TNBC',
    category: 'Oncology',
    tags: ['Oncology', 'Wet-Lab', 'Bioinformatics'],
    statusLabel: 'Doctoral Research',
    statusTone: 'cyan',
    year: '2025 – Present',
    venue: 'Center of Medical Biotechnology · Amity University, Noida',
    image: tnbcGlycoImg,
    featured: true,
    summary:
      'Doctoral research dissecting altered cell-surface glycosylation signatures in Triple-Negative Breast Cancer to uncover actionable diagnostic biomarkers and glyco-therapeutic targets.',
    abstract: [
      'Triple-Negative Breast Cancer (TNBC) lacks estrogen receptor (ER), progesterone receptor (PR), and HER2 amplification, rendering standard hormone and HER2-directed therapies ineffective. Altered protein glycosylation—including hypersialylation, truncated O-glycans, and aberrant N-glycan branching—acts as a central driver of TNBC epithelial-mesenchymal transition, metastatic extravasation, and immune checkpoint evasion.',
      'This doctoral investigation integrates transcriptomic co-expression mining of glycosyltransferase gene families with mammalian TNBC cell culture assays to map functional glycosylation shifts across aggressive tumor phenotypes.',
      'By pairing R/Bioconductor differential expression workflows with wet-lab qRT-PCR, lectin-binding profiling, and protein electrophoresis, the program aims to stratify candidate glyco-biomarkers capable of guiding targeted therapeutic intervention in basal-like breast tumors.',
    ],
    methods: [
      'Mammalian TNBC Cell Culture & Viability Assays',
      'Glycosyltransferase Transcriptomic Profiling (R / Bioconductor)',
      'qRT-PCR & SDS-PAGE Glycoprotein Characterization',
      'Biomarker Stratification & Pathway Enrichment',
    ],
    outcomes: [
      'Active Ph.D. thesis program at Center of Medical Biotechnology, Amity University',
      'Integrated wet-lab and computational glycobiology pipeline for TNBC target prioritization',
    ],
  },
  {
    id: 'pancreatic-cancer-phytochemical',
    index: '03',
    title: 'In Silico Phytochemical Screening & SDS-PAGE Validation for Pancreatic Cancer',
    shortTitle: 'Pancreatic Cancer Phytochemical Screening',
    category: 'Oncology',
    tags: ['Oncology', 'Wet-Lab', 'Bioinformatics'],
    statusLabel: 'In Silico & Wet-Lab',
    statusTone: 'emerald',
    year: 'Jan – May 2023',
    venue: 'Department of Biotechnology · Bennett University',
    image: img('port2.jpg'),
    featured: true,
    summary:
      'Translational screening of bioactive phytochemicals against pancreatic ductal adenocarcinoma targets coupled with wet-lab SDS-PAGE protein profile validation.',
    abstract: [
      'Pancreatic ductal adenocarcinoma (PDAC) carries one of the poorest five-year survival rates among solid malignancies due to late diagnosis and rapid chemoresistance. Natural phytochemicals offer multi-target molecular scaffolds with favorable safety profiles for adjuvant sensitization.',
      'A curated library of bioactive phytochemical ligands was evaluated through ADMET pharmacokinetics, drug-likeness filtering, and molecular docking against key pancreatic cancer signaling regulators. Lead compounds demonstrating strong binding energies and stable hydrogen-bond geometry were prioritized.',
      'Parallel wet-lab validation employed cellular protein extraction and SDS-PAGE electrophoretic separation to examine molecular weight integrity and protein banding shifts following treatment workflows.',
    ],
    methods: [
      'Phytochemical Library Curation & ADMET Filtering',
      'Structure-Based Molecular Docking',
      'Protein Extraction & Quantification',
      'SDS-PAGE Electrophoretic Profiling',
    ],
    outcomes: [
      'Identified high-affinity phytochemical lead scaffolds for pancreatic oncology targets',
      'Bridged computational ligand screening with wet-lab electrophoretic characterization',
    ],
  },
  {
    id: 'dgat1-ndri',
    index: '04',
    title: 'DGAT1 Gene Characterization for Dairy Production',
    shortTitle: 'DGAT1 Gene Characterization (NDRI)',
    category: 'Wet-Lab',
    tags: ['Wet-Lab', 'Bioinformatics'],
    statusLabel: 'National Lab',
    statusTone: 'cyan',
    year: 'Jan – Jul 2024',
    venue: 'Animal Biotechnology Lab · NDRI, Karnal',
    image: img('port4.jpg'),
    featured: true,
    summary:
      'Molecular characterization of Diacylglycerol O-Acyltransferase 1 (DGAT1) allelic variants and expression dynamics governing milk lipid biosynthesis at the National Dairy Research Institute.',
    abstract: [
      'Conducted during a six-month research internship at the Animal Biotechnology Lab, National Dairy Research Institute (NDRI), Karnal, this project focused on the molecular characterization of the DGAT1 gene—a critical rate-limiting enzyme catalyzing the terminal step of triglyceride synthesis in mammary epithelial cells.',
      'Work combined genomic DNA/RNA isolation, primer optimization, PCR amplification, sequence variation screening, and structural bioinformatics annotation to evaluate how functional polymorphisms influence milk fat composition and yield traits in indigenous dairy breeds.',
    ],
    methods: [
      'Genomic DNA / RNA Isolation & Purity Assessment',
      'PCR Amplification & Agarose Gel Electrophoresis',
      'Allelic Variant Annotation & Sequence Analysis',
      'Mammary Lipid Pathway Bioinformatics',
    ],
    outcomes: [
      'Completed 6-month national research lab stint at NDRI, Karnal',
      'Mapped structural and functional features of DGAT1 relevant to dairy biotechnology',
    ],
  },
  {
    id: 'recombinant-oxacillinase',
    index: '05',
    title: 'Recombinant Oxacillinase Characterization in E. coli Against Acinetobacter baumannii',
    shortTitle: 'Recombinant Oxacillinase vs. A. baumannii',
    category: 'Wet-Lab',
    tags: ['Wet-Lab'],
    statusLabel: 'Wet-Lab',
    statusTone: 'neutral',
    year: 'Aug – Dec 2023',
    venue: 'Bennett University · Greater Noida',
    image: img('port5.jpg'),
    summary:
      'Cloning, heterologous expression in E. coli, and biochemical profiling of carbapenem-hydrolyzing oxacillinases driving multidrug resistance in Acinetobacter baumannii.',
    abstract: [
      'Carbapenem-resistant Acinetobacter baumannii (CRAB) is designated a critical-priority nosocomial pathogen largely mediated by OXA-type beta-lactamases (oxacillinases). Understanding the expression kinetics and folding stability of recombinant oxacillinases is foundational to screening next-generation beta-lactamase inhibitors.',
      'This undergraduate research investigation engineered heterologous expression workflows in Escherichia coli host strains, optimizing IPTG induction conditions, cell lysis, and SDS-PAGE verification of soluble vs. inclusion-body enzyme fractions to assess resistance-conferring activity.',
    ],
    methods: [
      'Bacterial Transformation & Competent E. coli Handling',
      'IPTG-Induced Recombinant Protein Expression',
      'SDS-PAGE Solubility & Band Verification',
      'Antimicrobial Susceptibility Profiling',
    ],
    outcomes: [
      'Established reproducible recombinant expression protocol for oxacillinase characterization',
      'Supported antimicrobial resistance mechanistic analysis against multidrug-resistant pathogens',
    ],
  },
  {
    id: 'triglyceride-synthesis-note',
    index: '06',
    title: 'Biochemical Elegance Unveiled: Metabolic Pathway of Triglyceride Synthesis',
    shortTitle: 'Triglyceride Synthesis Metabolic Pathway',
    category: 'Publications & Notes',
    tags: ['Publications & Notes', 'Bioinformatics'],
    statusLabel: 'Research Note',
    statusTone: 'neutral',
    year: '2024',
    venue: 'Technical Monograph · Biochemical Pathways',
    externalUrl:
      'https://harkiratsingh1709.wixsite.com/harkirat-singh/post/biochemical-elegance-unraveled-understanding-the-metabolic-pathway-of-triglyceride-synthesis',
    externalLabel: 'Read Original Article',
    image: img('blog1.jpg'),
    summary:
      'An enzymatic breakdown of the Kennedy (glycerol-3-phosphate) pathway—from GPAT and AGPAT acylation to Lipin-1 dephosphorylation and DGAT1-catalyzed triacylglycerol assembly.',
    abstract: [
      'Triacylglycerol (TAG) biosynthesis orchestrates cellular energy storage, lipid droplet biogenesis, and membrane homeostasis across mammalian tissues—and is increasingly recognized as a metabolic vulnerability in lipid-addicted solid tumors.',
      'This technical note walks systematically through the sequential acylation steps of the glycerol-3-phosphate pathway, highlighting catalytic checkpoints (GPAT, AGPAT, PAP/Lipin, and DGAT1/DGAT2), transcriptional control via SREBP-1c, and physiological implications in both metabolic biology and mammary lipid secretion.',
    ],
    methods: [
      'Metabolic Pathway Reconstruction',
      'Enzyme Kinetics & Catalytic Checkpoint Review',
      'Transcriptional Regulation Mapping (SREBP / PPAR)',
    ],
    outcomes: [
      'Published scientific explainer bridging lipid biochemistry and DGAT1 research',
    ],
  },
  {
    id: 'homology-modeling-note',
    index: '07',
    title: 'Architectural Insights: Revitalizing Protein Structures through Homology Modeling',
    shortTitle: 'Protein Structure Homology Modeling',
    category: 'Bioinformatics',
    tags: ['Bioinformatics', 'Publications & Notes'],
    statusLabel: 'In Silico',
    statusTone: 'cyan',
    year: '2024',
    venue: 'Computational Biology Note',
    image: img('blog2.jpg'),
    summary:
      'Methodological monograph on template selection, sequence-structure alignment, loop refinement, and stereochemical quality assessment in comparative protein modeling.',
    abstract: [
      'When experimental X-ray crystallography or cryo-EM coordinates are unavailable for emerging oncogenic or microbial targets, comparative homology modeling provides an atomic-resolution structural foundation for docking and mutagenesis studies.',
      'This technical article details the end-to-end structural bioinformatics workflow: BLAST/HHpred template identification, target-template alignment refinement, backbone and side-chain coordinate generation, energy minimization, and rigorous model verification using Ramachandran plots, ERRAT, and ProSA Z-scores.',
    ],
    methods: [
      'Template Homology Search (PDB / HHpred)',
      'Comparative 3D Coordinate Modeling',
      'Ramachandran & Stereochemical Quality Audits',
      'Energy Minimization & Structural Alignment',
    ],
    outcomes: [
      'Core computational reference supporting downstream docking and vaccine folding studies',
    ],
  },
  {
    id: 'dgat1-dairy-article',
    index: '08',
    title: 'Unlocking the Secrets of DGAT1: A Catalyst for Optimizing Milk Production',
    shortTitle: 'DGAT1 in Dairy Animals',
    category: 'Publications & Notes',
    tags: ['Publications & Notes', 'Wet-Lab'],
    statusLabel: 'Research Note',
    statusTone: 'neutral',
    year: '2024',
    venue: 'Animal Biotechnology Note · NDRI Context',
    image: img('blog3.jpg'),
    summary:
      'Translational perspective on the K232A polymorphism and genetic selection markers in DGAT1 for improving milk quality and lipid yield in dairy cattle and buffalo.',
    abstract: [
      'Diacylglycerol O-acyltransferase 1 (DGAT1) represents one of the strongest quantitative trait loci (QTL) governing dairy composition worldwide. Specifically, the lysine-to-alanine substitution (K232A) markedly shifts milk fat percentage versus milk volume.',
      'Drawing from wet-lab internship observations at NDRI, this note examines how molecular genotyping of DGAT1 alleles complements selective breeding programs, nutritional biochemistry, and sustainable dairy genetics.',
    ],
    methods: [
      'Quantitative Trait Locus (QTL) Literature Synthesis',
      'K232A Polymorphism Functional Review',
      'Marker-Assisted Selection Framework',
    ],
    outcomes: [
      'Companion scientific write-up to NDRI Animal Biotechnology Lab internship work',
    ],
  },
  {
    id: 'gene-therapy-article',
    index: '09',
    title: 'Breaking Boundaries: From Barrier to Gene Therapy Revolution',
    shortTitle: 'Gene Therapy Revolution',
    category: 'Publications & Notes',
    tags: ['Publications & Notes', 'Oncology'],
    statusLabel: 'Published Essay',
    statusTone: 'emerald',
    year: '2024',
    venue: 'Medium · Molecular Medicine Essay',
    externalUrl:
      'https://medium.com/@harkiratsingh1709/breaking-boundaries-from-barrier-to-gene-therapy-revolution-e52726dd28ff',
    externalLabel: 'Read Essay on Medium',
    image: img('port1.jpg'),
    summary:
      'Exploring clinical translation in gene therapy—from viral vector delivery bottlenecks and immunogenicity hurdles to CRISPR precision editing and CAR-T oncology breakthroughs.',
    abstract: [
      'Modern gene therapy has transitioned from conceptual promise to clinically approved interventions for monogenic disorders and hematologic malignancies. Yet safe, tissue-specific delivery across physiological barriers remains the central engineering challenge.',
      'This published essay examines the evolution of AAV and lentiviral vectors, non-viral lipid nanoparticle systems, immune evasion mechanisms, and the clinical trajectory of somatic genome editing in oncology and rare genetic disease.',
    ],
    methods: [
      'Viral & Non-Viral Vector Comparative Review',
      'CRISPR & CAR-T Clinical Translation Analysis',
      'Immunogenicity & Delivery Barrier Assessment',
    ],
    outcomes: [
      'Published science communication monograph on Medium',
    ],
  },
  {
    id: 'gut-microbiome-dysbiosis',
    index: '10',
    title: 'Harmony Restored: Unraveling the Intricacies of Gut Microbiome Dysbiosis',
    shortTitle: 'Gut Microbiome Dysbiosis',
    category: 'Publications & Notes',
    tags: ['Publications & Notes'],
    statusLabel: 'Published Essay',
    statusTone: 'neutral',
    year: '2024',
    venue: 'Medium · Microbiome & Immunology',
    externalUrl:
      'https://medium.com/@harkiratsingh1709/harmony-restored-unraveling-the-intricacies-of-gut-microbiome-dysbiosis-14af2098bfed',
    externalLabel: 'Read Essay on Medium',
    image: img('port6.jpg'),
    summary:
      'Investigating microbial community imbalance, mucosal immunity, short-chain fatty acid signaling, and host-microbe interactions in chronic inflammatory and gastrointestinal disease.',
    abstract: [
      'The human gastrointestinal tract harbors a dense ecological consortium whose metabolic outputs continuously calibrate epithelial barrier integrity and systemic immune tone. Perturbations in microbial diversity—termed dysbiosis—disrupt this equilibrium and correlate with inflammatory bowel pathology and colorectal carcinogenesis.',
      'This essay reviews mechanistic links between antibiotic exposure, microbial metabolite depletion, mucosal immune activation, and emerging microbiome-restoration interventions.',
    ],
    methods: [
      'Host-Microbe Immunological Axis Review',
      'Metabolite Signaling Synthesis (SCFAs)',
    ],
    outcomes: [
      'Published review article on Medium',
    ],
  },
  {
    id: 'lentivirus-vectors',
    index: '11',
    title: 'Reimagining Lentivirus: Genomic Architects of Cellular Transformation',
    shortTitle: 'Lentiviral Vector Engineering',
    category: 'Wet-Lab',
    tags: ['Wet-Lab', 'Publications & Notes'],
    statusLabel: 'Research Note',
    statusTone: 'neutral',
    year: '2024',
    venue: 'Molecular Engineering Note',
    image: img('port3.jpg'),
    summary:
      'Structural overview of third-generation self-inactivating (SIN) lentiviral vectors enabling stable transgene integration in dividing and non-dividing mammalian cells.',
    abstract: [
      'Lentiviral vectors have become indispensable tools in molecular oncology, enabling stable shRNA knockdown, CRISPR library screens, and chimeric antigen receptor (CAR) engineering across primary mammalian cell lines.',
      'This technical note details split-plasmid packaging architecture, VSV-G pseudotyping tropism, biosafety enhancements in third-generation SIN constructs, and practical transduction optimization considerations.',
    ],
    methods: [
      'Third-Generation Split-Packaging Architecture',
      'Transduction & Biosafety Design (BSL-II/III)',
    ],
    outcomes: [
      'Technical reference supporting mammalian cell engineering and oncology assays',
    ],
  },
  {
    id: 'bsl3-certification-archive',
    index: '12',
    title: 'BSL-III Biosafety & High-Containment Laboratory Protocols',
    shortTitle: 'BSL-III Biosafety Training',
    category: 'Certifications',
    tags: ['Certifications', 'Wet-Lab'],
    statusLabel: 'Verified Training',
    statusTone: 'emerald',
    year: '2024',
    venue: 'High-Containment Biosafety Workshop',
    image: img('BSLIII_Workshop.png'),
    summary:
      'Formal hands-on workshop certification covering Biosafety Level III containment architecture, negative-pressure airflow protocols, PPE donning/doffing, and infectious agent risk mitigation.',
    abstract: [
      'Comprehensive technical training in Biosafety Level III operational standards required for handling risk-group pathogens, aerosol-generating procedures, directional airflow engineering controls, autoclave decontamination validation, and emergency spill containment.',
    ],
    methods: [
      'Negative-Pressure Containment & HEPA Filtration',
      'Biological Safety Cabinet (Class II/III) Operations',
      'Risk Assessment & Biohazard Decontamination',
    ],
    outcomes: [
      'Certified in BSL-III laboratory safety and high-containment wet-lab workflows',
    ],
  },
];

export const RESEARCH_PILLARS: ResearchPillar[] = [
  {
    number: '01',
    title: 'Tumor Glycobiology & Molecular Oncology',
    proficiency: 95,
    proficiencyLabel: 'Primary Doctoral Focus',
    description:
      'Investigating aberrant glycosylation pathways in Triple-Negative Breast Cancer (TNBC), identifying glyco-biomarkers of tumor aggressiveness, and evaluating translational therapeutic targets.',
    linkedWorkIds: ['tnbc-aberrant-glycosylation', 'pancreatic-cancer-phytochemical'],
  },
  {
    number: '02',
    title: 'Animal Cell Culture & Wet-Lab Assays',
    proficiency: 90,
    proficiencyLabel: '90% Proficiency',
    description:
      'Mammalian cell line maintenance, aseptic culture workflows, SDS-PAGE protein characterization, qRT-PCR gene expression profiling, recombinant protein expression, and BSL-level experimental protocols.',
    linkedWorkIds: ['tnbc-aberrant-glycosylation', 'bsl3-certification-archive'],
  },
  {
    number: '03',
    title: 'Cancer Immunology & Vaccine Design',
    proficiency: 87,
    proficiencyLabel: '87% Proficiency',
    description:
      'Reverse vaccinology, immunoinformatics, multi-epitope therapeutic vaccine engineering (SEPT9 for gastrointestinal adenocarcinomas), TLR/MHC docking, and mechanisms of tumor immune evasion.',
    linkedWorkIds: ['sept9-bmc-immunology', 'gene-therapy-article'],
  },
  {
    number: '04',
    title: 'Bioinformatics & Genomic Data Science',
    proficiency: 85,
    proficiencyLabel: '85% Proficiency',
    description:
      'In silico phytochemical screening, comparative homology modeling, transcriptomic analysis pipelines in R/Bioconductor and Python, and structure-based molecular docking.',
    linkedWorkIds: ['sept9-bmc-immunology', 'homology-modeling-note', 'pancreatic-cancer-phytochemical'],
  },
  {
    number: '05',
    title: 'Microbiology & Antimicrobial Resistance',
    proficiency: 80,
    proficiencyLabel: '80% Proficiency',
    description:
      'Recombinant oxacillinase cloning and expression profiling in E. coli targeting carbapenem-resistant Acinetobacter baumannii, alongside host-microbiome dysbiosis analysis.',
    linkedWorkIds: ['recombinant-oxacillinase', 'gut-microbiome-dysbiosis'],
  },
  {
    number: '06',
    title: 'Proteomics (78%) & Human Genetics (70%)',
    proficiency: 78,
    proficiencyLabel: '78% / 70% Proficiency',
    description:
      'Functional gene characterization (DGAT1 in mammary lipid metabolism), structural proteomics, electrophoretic profiling, and translational human molecular genetics.',
    linkedWorkIds: ['dgat1-ndri', 'triglyceride-synthesis-note'],
  },
];

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    period: '2025 → Present',
    role: 'Ph.D. Research Scholar in Biotechnology',
    institution: 'Center of Medical Biotechnology, Amity University',
    location: 'Noida, UP, India',
    focus: 'Oncology & Medical Biotechnology · Tumor Glycobiology in TNBC',
    current: true,
    highlights: [
      'Investigating aberrant glycosylation signatures and glycosyltransferase dysregulation in Triple-Negative Breast Cancer.',
      'Published peer-reviewed multi-epitope SEPT9 gastrointestinal adenocarcinoma vaccine study in BMC Immunology (March 2026).',
    ],
  },
  {
    period: 'Jan 2024 – Jul 2024',
    role: 'Research Intern',
    institution: 'Animal Biotechnology Lab, National Dairy Research Institute (NDRI)',
    location: 'Karnal, Haryana, India',
    focus: 'Molecular Genetics · DGAT1 Gene Characterization',
    highlights: [
      'Characterized DGAT1 allelic variants and molecular pathways governing milk lipid synthesis in dairy animals.',
      'Executed nucleic acid isolation, PCR optimization, electrophoresis, and bioinformatics sequence annotation.',
    ],
  },
  {
    period: 'Aug 2023 – Dec 2023',
    role: 'Undergraduate Researcher',
    institution: 'Bennett University',
    location: 'Greater Noida, UP, India',
    focus: 'Antimicrobial Resistance · Recombinant Oxacillinase',
    highlights: [
      'Expressed and characterized recombinant oxacillinase in E. coli targeting multidrug-resistant Acinetobacter baumannii.',
      'Optimized induction conditions and SDS-PAGE solubility assays for beta-lactamase profiling.',
    ],
  },
  {
    period: 'Jun 2023 – Aug 2023',
    role: 'New Product Development Intern',
    institution: 'Patanjali Research & Product Development',
    location: 'Haridwar, India',
    focus: 'Formulation Science & Bioactive Quality Validation',
    highlights: [
      'Contributed to bench-to-product formulation evaluation, stability benchmarking, and quality documentation.',
      'Bridged phytochemical sourcing with industrial bio-formulation standards.',
    ],
  },
  {
    period: 'Jan 2023 – May 2023',
    role: 'Oncology Research Project Lead',
    institution: 'Bennett University',
    location: 'Greater Noida, UP, India',
    focus: 'Pancreatic Cancer · In Silico Phytochemical Screening & SDS-PAGE',
    highlights: [
      'Screened bioactive phytochemical candidates via molecular docking and ADMET pharmacokinetics against pancreatic cancer targets.',
      'Performed parallel wet-lab protein profiling via SDS-PAGE validation.',
    ],
  },
  {
    period: '2021',
    role: 'SPARK 2021 Grand Finalist & Nanotechnology Trainee',
    institution: 'Regional Centre for Biotechnology (RCB)',
    location: 'Faridabad, Haryana, India',
    focus: 'Biotech Innovation & Nanobiotechnology',
    highlights: [
      'Selected as Grand Finalist at SPARK 2021 hosted by RCB Faridabad.',
      'Completed foundational laboratory training in applied nanotechnology and translational biotech design.',
    ],
  },
];

export const LEADERSHIP_ROLES: LeadershipEntry[] = [
  {
    period: 'Aug 2023 – Present',
    role: 'Head of Risk Management',
    organization: 'Student Council',
    description:
      'Led institutional risk assessment, operational compliance, and contingency protocols across large-scale campus academic and cultural initiatives.',
  },
  {
    period: 'Jul 2022 – Oct 2023',
    role: 'Head of Event Management',
    organization: 'Rivaaz Cultural Club',
    description:
      'Directed cross-functional student teams, vendor logistics, budgeting, and multi-stage scheduling for flagship university cultural events.',
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'cred-aacr',
    title: 'Associate / Student Member — American Association for Cancer Research (AACR)',
    issuer: 'American Association for Cancer Research (AACR)',
    group: 'Societies & Peer Review',
    year: '2025 – Present',
    badgeCode: 'AACR',
    // Drop PDF into public/certificates/AACR_Membership.pdf and uncomment:
    // pdfUrl: certPdf('AACR_Membership.pdf'),
    summary:
      'Active scientific society membership supporting translational oncology research, cancer biology symposia, and global oncology research exchange.',
    details: [
      'Focus Area: Molecular Oncology, Tumor Glycobiology & Cancer Immunology',
      'Engages with peer-reviewed oncology literature, annual conference proceedings, and early-career investigator networks.',
    ],
  },
  {
    id: 'cred-asm',
    title: 'Global Outreach Student Member — American Society for Microbiology (ASM)',
    issuer: 'American Society for Microbiology (ASM)',
    group: 'Societies & Peer Review',
    year: '2024',
    badgeCode: 'ASM',
    image: img('ASM_GOS_Membership.png'),
    pdfUrl: certPdf('ASM_GOS_Membership.pdf'),
    summary:
      'Verified ASM Global Outreach Student Membership supporting antimicrobial resistance and microbial biotechnology scholarship.',
    details: [
      'Society: American Society for Microbiology (Global Outreach Program)',
      'Aligned with recombinant oxacillinase research against Acinetobacter baumannii.',
    ],
  },
  {
    id: 'cred-rms',
    title: 'Member — Royal Microscopical Society (RMS)',
    issuer: 'Royal Microscopical Society, UK',
    group: 'Societies & Peer Review',
    year: '2024 – Present',
    badgeCode: 'RMS · UK',
    // Drop PDF into public/certificates/RMS_Membership.pdf and uncomment:
    // pdfUrl: certPdf('RMS_Membership.pdf'),
    summary:
      'International society affiliation dedicated to cellular imaging, fluorescence microscopy, and biological instrumentation.',
    details: [
      'Focus Area: Cellular Imaging & Optical Microscopy in Medical Biotechnology',
      'Supports fluorescence and histochemical visualization workflows in cancer cell biology.',
    ],
  },
  {
    id: 'cred-ijnrd',
    title: 'Peer Reviewer Certificate — IJNRD (Member ID 112137)',
    issuer: 'International Journal of Novel Research and Development',
    group: 'Societies & Peer Review',
    year: '2024',
    credentialId: '112137',
    badgeCode: 'IJNRD',
    image: img('Reviewe_Member_Certificate_112137-1.png'),
    pdfUrl: certPdf('Reviewe_Member_Certificate_112137.pdf'),
    summary:
      'Appointed peer-review member evaluating manuscript methodology, biological rigor, and experimental reporting clarity.',
    details: [
      'Reviewer Credential ID: 112137',
      'Reviews submissions across biotechnology, microbiology, and applied life sciences.',
    ],
  },
  {
    id: 'cred-cancer-bio',
    title: 'Introduction to the Biology of Cancer',
    issuer: 'Johns Hopkins University · Coursera',
    group: 'Coursera',
    year: '2024',
    badgeCode: 'JHU · ONCOLOGY',
    summary:
      'Specialization coursework covering hallmarks of cancer, oncogenes, tumor suppressor pathways, metastasis, and molecular oncology therapeutics.',
    details: [
      'Core Modules: Oncogenic Signaling, DNA Repair Defects, Metastatic Cascade, Targeted Therapies',
      'Directly informs doctoral work on Triple-Negative Breast Cancer molecular biology.',
    ],
  },
  {
    id: 'cred-stem-cells',
    title: 'The Science of Stem Cells',
    issuer: 'American Museum of Natural History · Coursera',
    group: 'Coursera',
    year: '2024',
    credentialId: 'XAA395QHPV42',
    verifyUrl: 'https://coursera.org/verify/XAA395QHPV42',
    image: img('Coursera_The_Science_of_Stem_Cells_XAA395QHPV42.jpg'),
    pdfUrl: certPdf('Coursera_The_Science_of_Stem_Cells_XAA395QHPV42.pdf'),
    summary:
      'Verified certificate covering pluripotency, lineage differentiation, cancer stem cell paradigms, and regenerative medicine applications.',
    details: [
      'Verification Code: XAA395QHPV42',
      'Covered embryonic, induced pluripotent (iPSC), and adult tissue stem cell niches.',
    ],
  },
  {
    id: 'cred-genomic-tech',
    title: 'Introduction to Genomic Technologies',
    issuer: 'Johns Hopkins University · Coursera',
    group: 'Coursera',
    year: '2024',
    credentialId: 'VKFXCNDM7WQC',
    verifyUrl: 'https://coursera.org/verify/VKFXCNDM7WQC',
    image: img('Introduction_to_Genomic_Technologies_VKFXCNDM7WQC.png'),
    summary:
      'Foundations of next-generation sequencing (NGS), RNA-seq expression quantification, and modern high-throughput genomic assay design.',
    details: [
      'Verification Code: VKFXCNDM7WQC',
      'Part of the Genomic Data Science Specialization (Johns Hopkins University).',
    ],
  },
  {
    id: 'cred-python-genomics',
    title: 'Python for Genomic Data Science',
    issuer: 'Johns Hopkins University · Coursera',
    group: 'Coursera',
    year: '2024',
    credentialId: 'YGKQSQC5TN6Q',
    verifyUrl: 'https://coursera.org/verify/YGKQSQC5TN6Q',
    image: img('Python_for_Genomic_Data_Science_YGKQSQC5TN6Q.png'),
    pdfUrl: certPdf('Python_for_Genomic_Data_Science_YGKQSQC5TN6Q.pdf'),
    summary:
      'Computational bioinformatics workflows using Python and Biopython for FASTA/FASTQ parsing, sequence alignment, and genomic pipelines.',
    details: [
      'Verification Code: YGKQSQC5TN6Q',
      'Applied Python scripting to biological sequence processing and motif discovery.',
    ],
  },
  {
    id: 'cred-psychology',
    title: 'Introduction to Psychology',
    issuer: 'Yale University · Coursera',
    group: 'Coursera',
    year: '2023',
    credentialId: 'ALF2BNHZKHC6',
    verifyUrl: 'https://coursera.org/verify/ALF2BNHZKHC6',
    image: img('Introduction_to_psychology_ALF2BNHZKHC6.png'),
    summary:
      'Interdisciplinary coursework exploring cognitive neuroscience, perception, behavioral science, and neurobiological foundations.',
    details: ['Verification Code: ALF2BNHZKHC6', 'Offered by Yale University via Coursera.'],
  },
  {
    id: 'cred-forensic',
    title: 'Introduction to Forensic Science',
    issuer: 'Nanyang Technological University · Coursera',
    group: 'Coursera',
    year: '2023',
    credentialId: 'LS6L3LL7G5KU',
    verifyUrl: 'https://coursera.org/verify/LS6L3LL7G5KU',
    image: img('Introduction_to_Forensic_Science_LS6L3LL7G5KU.jpg'),
    summary:
      'Analytical methods in DNA fingerprinting, toxicology, serology, and trace biological evidence verification.',
    details: ['Verification Code: LS6L3LL7G5KU', 'Offered by NTU Singapore via Coursera.'],
  },
  {
    id: 'cred-nutrition',
    title: 'Maternal, Infant & Young Child Nutrition',
    issuer: 'NPTEL / SWAYAM',
    group: 'NPTEL',
    year: '2023',
    image: img('Maternal_Infant_Young_Child_Nutrition.jpg'),
    pdfUrl: certPdf('Maternal_Infant_Young_Child_Nutrition.pdf'),
    summary:
      'National certification examining developmental nutrition, micronutrient biochemistry, and maternal-fetal metabolic health.',
    details: [
      'Platform: NPTEL / SWAYAM National MOOC',
      'Focus on developmental physiology and clinical nutritional biochemistry.',
    ],
  },
  {
    id: 'cred-env-science',
    title: 'Environmental Science',
    issuer: 'NPTEL / SWAYAM',
    group: 'NPTEL',
    year: '2023',
    image: img('Environmental_Science_swayam.png'),
    pdfUrl: certPdf('Environmental_Science_swayam.pdf'),
    summary:
      'Verified SWAYAM coursework spanning environmental toxicology, bioremediation principles, and ecological sustainability.',
    details: [
      'Platform: NPTEL / SWAYAM',
      'Covers environmental pollutants, ecotoxicology, and microbial bioremediation.',
    ],
  },
  {
    id: 'cred-bsl3',
    title: 'BSL-III Biosafety & High-Containment Workshop',
    issuer: 'Biosafety & Biocontainment Training Program',
    group: 'Workshops',
    year: '2024',
    image: img('BSLIII_Workshop.png'),
    pdfUrl: certPdf('BSLIII_Workshop.pdf'),
    summary:
      'Hands-on high-containment workshop covering Biosafety Level III facility engineering, PPE protocols, and biological hazard management.',
    details: [
      'Competencies: Biosafety Cabinets, Negative-Pressure Containment, Aerosol Mitigation',
      'Essential compliance training for advanced pathogen and medical biotechnology labs.',
    ],
  },
  {
    id: 'cred-spark',
    title: 'SPARK 2021 Grand Finalist — RCB Faridabad',
    issuer: 'Regional Centre for Biotechnology (RCB), Faridabad',
    group: 'Workshops',
    year: '2021',
    image: img('SPARK_2021.jpg'),
    pdfUrl: certPdf('SPARK_2021.pdf'),
    summary:
      'National biotech innovation recognition at Regional Centre for Biotechnology, Faridabad alongside nanotechnology laboratory training.',
    details: [
      'Host Institute: Regional Centre for Biotechnology (UNESCO Category II Centre)',
      'Recognized among top national teams for translational biotechnology concept design.',
    ],
  },
  {
    id: 'cred-sql',
    title: 'Introduction to SQL (ID 3350970)',
    issuer: 'Data & Query Engineering Workshop',
    group: 'Workshops',
    year: '2023',
    credentialId: '3350970',
    image: img('Introduction_to_SQL_3350970.png'),
    pdfUrl: certPdf('Introduction_to_SQL_3350970.pdf'),
    summary:
      'Relational database querying, schema joins, and structured biological dataset management using SQL.',
    details: ['Credential ID: 3350970', 'Applied to querying genomic and clinical cohort tables.'],
  },
  {
    id: 'cred-php',
    title: 'Introduction to PHP',
    issuer: 'Web & Bioinformatics Scripting Workshop',
    group: 'Workshops',
    year: '2023',
    image: img('Introduction_to_PHP.png'),
    pdfUrl: certPdf('Introduction_to_PHP.pdf'),
    summary:
      'Server-side scripting fundamentals supporting bioinformatics web portals and scientific data delivery.',
    details: ['Covers server-side request routing, dynamic HTML rendering, and data parsing.'],
  },
];
