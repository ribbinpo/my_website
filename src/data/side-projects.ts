import { text, type Localized } from "@/data/profile";

export type ProjectArtwork =
  | "agents"
  | "assets"
  | "cloud"
  | "network"
  | "website"
  | "payment"
  | "wallet"
  | "survey"
  | "note"
  | "store"
  | "savings";

export interface Project {
  id: string;
  artwork?: ProjectArtwork;
  name: string;
  company?: string;
  category: string;
  kind: Localized;
  summary: Localized;
  challenge?: Localized;
  contributions?: Localized[];
  outcome?: Localized;
  tags: Localized[];
  // Public repositories only: the dialog links to it. Leave it out for anything else.
  url?: string;
}
// Optional translations for category names. Unlisted categories use their name as-is.
export const PROJECT_CATEGORY_LABELS: Record<string, Localized> = {
  web: { en: "Web & AI", th: "เว็บและ AI" },
  blockchain: { en: "Blockchain & Mobile", th: "บล็อกเชนและมือถือ" },
  ai: { en: "AI & automation", th: "AI และระบบอัตโนมัติ" },
  devops: { en: "Cloud & DevOps", th: "คลาวด์และ DevOps" },
  desktop: { en: "Desktop", th: "เดสก์ท็อป" },
  business: { en: "Business systems", th: "ระบบสำหรับธุรกิจ" },
  mobile: { en: "Mobile", th: "มือถือ" },
};

// Edit, add, or reorder entries here. The carousel and dialogs render from this list.
// The earlier CV projects are kept below, commented out, until they are needed again.
export const SIDE_PROJECTS: readonly Project[] = [
  {
    id: "memotepad",
    artwork: "note",
    name: "Memotepad",
    category: "desktop",
    kind: text("macOS / Productivity", "macOS / เครื่องมือช่วยทำงาน"),
    summary: text(
      "A floating Markdown note for macOS. Summon it with a shortcut over any app, even fullscreen, jot a thought, and carry on without losing focus.",
      "โน้ต Markdown แบบลอยสำหรับ macOS กดปุ่มลัดเรียกขึ้นมาเหนือแอปใดก็ได้ แม้อยู่ในโหมดเต็มหน้าจอ จดสิ่งที่คิดไว้ แล้วทำงานต่อได้โดยไม่เสียสมาธิ",
    ),
    contributions: [
      text(
        "Built an always-on-top panel that opens with a global shortcut and doesn’t steal focus.",
        "พัฒนาหน้าต่างที่อยู่บนสุดเสมอ เปิดได้ด้วยปุ่มลัดจากทุกที่ และไม่แย่งโฟกัสจากแอปที่กำลังใช้",
      ),
      text(
        "Developed live Markdown editing with checklists, tables, and a command palette.",
        "พัฒนาระบบแก้ไข Markdown ที่แสดงผลทันที พร้อมเช็กลิสต์ ตาราง และเมนูคำสั่งด่วน",
      ),
      text(
        "Auto-saved notes as plain local .md files and added in-app updates.",
        "บันทึกโน้ตอัตโนมัติเป็นไฟล์ .md ธรรมดาในเครื่อง และรองรับการอัปเดตจากในแอป",
      ),
    ],
    tags: [text("Tauri", "Tauri"), text("Rust", "Rust"), text("React", "React")],
    url: "https://github.com/ribbinpo/memotepad",
  },
  {
    id: "sealion-pos",
    artwork: "store",
    name: "Sealion POS Ecosystem",
    category: "business",
    kind: text("Restaurant POS / Ecosystem", "POS ร้านอาหาร / ระบบครบวงจร"),
    summary: text(
      "A connected restaurant POS: customers scan a table QR code to order, the kitchen sees each ticket, cashiers handle bills and shifts, and managers follow sales, all on one API.",
      "ระบบ POS ที่เชื่อมทั้งร้านอาหารเข้าด้วยกัน ลูกค้าสแกน QR ที่โต๊ะเพื่อสั่งอาหาร ครัวเห็นทุกออร์เดอร์ แคชเชียร์จัดการบิลและกะ ผู้จัดการติดตามยอดขาย ทั้งหมดทำงานบน API เดียว",
    ),
    contributions: [
      text(
        "Built one Go API with a clean architecture and role-based access behind every app, using Gin and PostgreSQL.",
        "พัฒนา Go API กลางสำหรับทุกแอปด้วย Gin และ PostgreSQL ตามแนวทาง Clean architecture พร้อมกำหนดสิทธิ์ตามบทบาท",
      ),
      text(
        "Developed a QR ordering web app and a back office for menu, tables, staff, shifts, and sales reports with React.",
        "พัฒนาเว็บสั่งอาหารผ่าน QR และระบบหลังบ้านสำหรับเมนู โต๊ะ พนักงาน กะ และรายงานยอดขายด้วย React",
      ),
      text(
        "Built a counter app for tables, orders, split bills, and cash shifts, and a kitchen display with ticket timers and a new-order sound, with Flutter.",
        "พัฒนาแอปหน้าเคาน์เตอร์สำหรับโต๊ะ ออร์เดอร์ การแยกบิล และกะเงินสด พร้อมจอครัวที่จับเวลาแต่ละออร์เดอร์และมีเสียงแจ้งออร์เดอร์ใหม่ด้วย Flutter",
      ),
    ],
    tags: [
      text("Go / Gin", "Go / Gin"),
      text("React", "React"),
      text("Flutter", "Flutter"),
      text("PostgreSQL", "PostgreSQL"),
    ],
  },
  {
    id: "kan-ngoen",
    artwork: "savings",
    name: "Kan Ngoen",
    category: "mobile",
    kind: text("Mobile / Personal finance", "มือถือ / การเงินส่วนบุคคล"),
    summary: text(
      "A Thai personal-finance app in development. It helps people learn about money through short reads and work out real numbers with built-in calculators. Several calculators are still coming soon.",
      "แอปการเงินส่วนบุคคลสำหรับคนไทย ขณะนี้อยู่ระหว่างการพัฒนา ช่วยให้เรียนรู้เรื่องเงินผ่านบทความสั้น ๆ และคำนวณตัวเลขจริงด้วยเครื่องคำนวณในแอป โดยเครื่องคำนวณอีกหลายรายการจะตามมาเร็ว ๆ นี้",
    ),
    contributions: [
      text(
        "Built a step-by-step personal income tax estimate for PND 90 and 91, with deductions.",
        "พัฒนาระบบประมาณภาษีเงินได้บุคคลธรรมดา ภ.ง.ด. 90 และ 91 แบบทีละขั้นตอน พร้อมค่าลดหย่อน",
      ),
      text(
        "Created a separate home and tools for individuals and for business owners.",
        "แยกหน้าหลักและเครื่องมือสำหรับบุคคลทั่วไปและเจ้าของธุรกิจ",
      ),
      text(
        "Supported Thai and English, with light and dark themes.",
        "รองรับภาษาไทยและอังกฤษ พร้อมธีมสว่างและมืด",
      ),
    ],
    tags: [text("Flutter", "Flutter"), text("Riverpod", "Riverpod"), text("Dart", "Dart")],
  },
  {
    id: "ai-workflow-engine",
    artwork: "agents",
    name: "AI Workflow Engine",
    category: "ai",
    kind: text("LangChain / AI agents", "LangChain / AI Agent"),
    summary: text(
      "Production multi-agent orchestration pipeline built with LangChain and Langfuse observability, automating complex business operations with deterministic guardrails.",
      "ไปป์ไลน์ประสานงาน AI หลายเอเจนต์สำหรับใช้งานจริง พัฒนาด้วย LangChain และติดตามผลด้วย Langfuse ช่วยให้งานธุรกิจที่ซับซ้อนทำงานอัตโนมัติภายใต้ข้อกำกับที่คาดการณ์ได้",
    ),
    tags: [text("LangChain", "LangChain"), text("Langfuse", "Langfuse"), text("AI agents", "AI Agent")],
  },
  {
    id: "digital-asset-infra",
    artwork: "assets",
    name: "Digital Asset Infra",
    category: "blockchain",
    kind: text("Web3 / Smart contracts", "Web3 / สมาร์ตคอนแทรกต์"),
    summary: text(
      "End-to-end web and mobile asset platform integrating audited Solidity smart contracts, transaction pipelines, and clear user-facing signing flows.",
      "แพลตฟอร์มสินทรัพย์ดิจิทัลบนเว็บและมือถือแบบครบวงจร เชื่อมต่อสมาร์ตคอนแทรกต์ Solidity ที่ผ่านการตรวจสอบ ไปป์ไลน์ธุรกรรม และขั้นตอนการลงนามที่ผู้ใช้เข้าใจง่าย",
    ),
    tags: [text("Solidity", "Solidity"), text("Web3", "Web3"), text("Mobile", "มือถือ")],
  },
  {
    id: "cloud-observability",
    artwork: "cloud",
    name: "Cloud Observability",
    category: "devops",
    kind: text("DevOps / Kubernetes", "DevOps / Kubernetes"),
    summary: text(
      "Resilient microservices deployment stack on Kubernetes with automated CI/CD, Grafana telemetry dashboards, and domain-driven service boundaries.",
      "ระบบติดตั้งไมโครเซอร์วิสที่ทนทานบน Kubernetes พร้อม CI/CD อัตโนมัติ แดชบอร์ดข้อมูลระบบด้วย Grafana และขอบเขตบริการตามแนวคิด Domain-driven design",
    ),
    tags: [text("Kubernetes", "Kubernetes"), text("CI/CD", "CI/CD"), text("Grafana", "Grafana")],
  },
  // {
  //   id: "crm",
  //   artwork: "network",
  //   name: "CRM System",
  //   company: "Dragon e-tech",
  //   category: "web",
  //   kind: text("Customer intelligence", "ข้อมูลเชิงลึกลูกค้า"),
  //   summary: text(
  //     "Customer relationships, connected. Everyday operations, assisted by AI.",
  //     "เชื่อมโยงความสัมพันธ์กับลูกค้า พร้อม AI ช่วยงานประจำวัน",
  //   ),
  //   challenge: text(
  //     "Bring customer information and mall services together while reducing manual reporting and receipt entry.",
  //     "รวมข้อมูลลูกค้าและบริการของศูนย์การค้า พร้อมลดงานรายงานและกรอกใบเสร็จด้วยมือ",
  //   ),
  //   contributions: [
  //     text(
  //       "Centralized profiles, interaction history, and shopping behavior for segmentation and relationship management.",
  //       "รวมโปรไฟล์ ประวัติการติดต่อ และพฤติกรรมการซื้อ เพื่อแบ่งกลุ่มและดูแลความสัมพันธ์กับลูกค้า",
  //     ),
  //     text(
  //       "Integrated promotions, vouchers, notifications, bookings, surveys, and customer challenges.",
  //       "เชื่อมต่อโปรโมชัน คูปอง การแจ้งเตือน การจอง แบบสำรวจ และกิจกรรมสำหรับลูกค้า",
  //     ),
  //     text(
  //       "Built an AI chatbot for customer data analysis and automated receipt data extraction.",
  //       "พัฒนาแชตบอต AI เพื่อวิเคราะห์ข้อมูลลูกค้า และดึงข้อมูลจากใบเสร็จอัตโนมัติ",
  //     ),
  //   ],
  //   outcome: text(
  //     "Helped staff answer operational questions and reduced manual information lookup and data entry.",
  //     "ช่วยพนักงานตอบคำถามในการดำเนินงาน และลดการค้นหาข้อมูลและกรอกข้อมูลด้วยมือ",
  //   ),
  //   tags: [
  //     text("AI", "AI"),
  //     text("CRM", "CRM"),
  //     text("Automation", "ระบบอัตโนมัติ"),
  //   ],
  // },
  // {
  //   id: "sbm",
  //   artwork: "website",
  //   name: "SBM Website",
  //   company: "Dragon e-tech",
  //   category: "web",
  //   kind: text("Content & discovery", "เนื้อหาและการค้นพบ"),
  //   summary: text(
  //     "An independently managed web presence, built for discovery.",
  //     "เว็บไซต์ที่ทีมงานจัดการเองได้ พร้อมรองรับการค้นหา",
  //   ),
  //   challenge: text(
  //     "Enable staff to manage store information, promotions, and events without relying on IT support.",
  //     "ให้ทีมงานจัดการข้อมูลร้านค้า โปรโมชัน และกิจกรรมได้โดยไม่ต้องพึ่งฝ่ายไอที",
  //   ),
  //   contributions: [
  //     text(
  //       "Enabled CMS-based content management and implemented metadata, structured data, robots.txt, and sitemaps.",
  //       "พัฒนาการจัดการเนื้อหาผ่าน CMS พร้อมข้อมูลเมตา ข้อมูลแบบมีโครงสร้าง robots.txt และ sitemap",
  //     ),
  //     text(
  //       "Optimized page loading and image compression; integrated Google Analytics and Search Console.",
  //       "ปรับปรุงการโหลดหน้าและบีบอัดภาพ พร้อมเชื่อมต่อ Google Analytics และ Search Console",
  //     ),
  //     text(
  //       "Configured CI/CD pipelines for automated deployments.",
  //       "ตั้งค่ากระบวนการ CI/CD เพื่อติดตั้งระบบอัตโนมัติ",
  //     ),
  //   ],
  //   outcome: text(
  //     "Reduced reliance on IT for content updates and supported discoverability and search performance tracking.",
  //     "ลดการพึ่งพาฝ่ายไอทีในการอัปเดตเนื้อหา และรองรับการค้นพบเว็บไซต์และติดตามผลการค้นหา",
  //   ),
  //   tags: [text("CMS", "CMS"), text("SEO", "SEO"), text("CI/CD", "CI/CD")],
  // },
  // {
  //   id: "transcrypt",
  //   artwork: "payment",
  //   name: "Transcrypt V2",
  //   company: "Finstable",
  //   category: "blockchain",
  //   kind: text("Crypto payment gateway", "ระบบรับชำระด้วยคริปโท"),
  //   summary: text(
  //     "Fiat-priced orders. Crypto payments. One connected workflow.",
  //     "ตั้งราคาด้วยเงินทั่วไป รับชำระด้วยคริปโท ในกระบวนการเดียว",
  //   ),
  //   challenge: text(
  //     "Let merchants accept cryptocurrency while pricing orders in fiat and reviewing payment activity.",
  //     "ให้ร้านค้ารับคริปโทได้โดยตั้งราคาเป็นเงินทั่วไปและตรวจสอบประวัติการชำระเงินได้",
  //   ),
  //   contributions: [
  //     text(
  //       "Built QR-based payments using EIP-681 and converted fiat order amounts into cryptocurrency amounts.",
  //       "พัฒนาการชำระผ่าน QR ด้วย EIP-681 และแปลงยอดคำสั่งซื้อจากเงินทั่วไปเป็นคริปโท",
  //     ),
  //     text(
  //       "Built transaction reporting and integrated cryptocurrency payments into vending machines.",
  //       "พัฒนารายงานธุรกรรมและเชื่อมต่อการชำระด้วยคริปโทเข้ากับตู้จำหน่ายสินค้า",
  //     ),
  //     text(
  //       "Integrated Phcpay to enable conversion to fiat through the TradingPool dealer platform.",
  //       "เชื่อมต่อ Phcpay เพื่อแปลงคริปโทเป็นเงินทั่วไปผ่านแพลตฟอร์มตัวแทน TradingPool",
  //     ),
  //   ],
  //   outcome: text(
  //     "Simplified payment initiation for merchants and customers and supported automated purchases.",
  //     "ช่วยให้ร้านค้าและลูกค้าเริ่มชำระเงินได้ง่ายขึ้น และรองรับการซื้อสินค้าอัตโนมัติ",
  //   ),
  //   tags: [
  //     text("EIP-681", "EIP-681"),
  //     text("Payments", "การชำระเงิน"),
  //     text("Blockchain", "บล็อกเชน"),
  //   ],
  // },
  // {
  //   id: "wallet",
  //   artwork: "wallet",
  //   name: "Fin Wallet",
  //   company: "Finstable",
  //   category: "blockchain",
  //   kind: text("Multi-network mobile wallet", "กระเป๋ามือถือหลายเครือข่าย"),
  //   summary: text(
  //     "Digital assets across EVM networks, together in one app.",
  //     "รวมสินทรัพย์ดิจิทัลจากเครือข่าย EVM ไว้ในแอปเดียว",
  //   ),
  //   challenge: text(
  //     "Make managing cryptocurrencies across multiple EVM-compatible networks more straightforward.",
  //     "ทำให้การจัดการคริปโทบนหลายเครือข่ายที่รองรับ EVM ง่ายขึ้น",
  //   ),
  //   contributions: [
  //     text(
  //       "Developed a mobile wallet for storing, managing, and transferring cryptocurrencies.",
  //       "พัฒนากระเป๋ามือถือสำหรับเก็บ จัดการ และโอนคริปโท",
  //     ),
  //     text(
  //       "Brought multiple EVM-compatible networks into one mobile experience.",
  //       "รวมหลายเครือข่ายที่รองรับ EVM ให้ใช้งานผ่านแอปมือถือเดียว",
  //     ),
  //   ],
  //   outcome: text(
  //     "Simplified digital asset management through a single mobile application.",
  //     "ทำให้การจัดการสินทรัพย์ดิจิทัลง่ายขึ้นผ่านแอปมือถือเดียว",
  //   ),
  //   tags: [
  //     text("Mobile", "มือถือ"),
  //     text("EVM", "EVM"),
  //     text("Wallet", "กระเป๋าดิจิทัล"),
  //   ],
  // },
  // {
  //   id: "rabbit",
  //   artwork: "survey",
  //   name: "Rabbit Rewards",
  //   company: "Trienpont International",
  //   category: "web",
  //   kind: text("Survey back office", "ระบบหลังบ้านแบบสำรวจ"),
  //   summary: text(
  //     "A better feedback loop between customers and businesses.",
  //     "เชื่อมเสียงของลูกค้าเข้ากับการตัดสินใจของธุรกิจ",
  //   ),
  //   challenge: text(
  //     "Encourage customer feedback and let administrators manage surveys and reward points independently.",
  //     "ส่งเสริมให้ลูกค้าแสดงความคิดเห็น และให้ผู้ดูแลจัดการแบบสำรวจและคะแนนได้เอง",
  //   ),
  //   contributions: [
  //     text(
  //       "Built a survey platform with points redeemable for promotions.",
  //       "พัฒนาแพลตฟอร์มแบบสำรวจพร้อมคะแนนสำหรับแลกโปรโมชัน",
  //     ),
  //     text(
  //       "Enabled custom survey creation and reward management without developer support.",
  //       "รองรับการสร้างแบบสำรวจและจัดการรางวัลโดยไม่ต้องพึ่งนักพัฒนา",
  //     ),
  //     text(
  //       "Visualized survey responses to inform marketing decisions.",
  //       "แสดงผลข้อมูลคำตอบเพื่อสนับสนุนการตัดสินใจด้านการตลาด",
  //     ),
  //   ],
  //   outcome: text(
  //     "Helped administrators understand feedback and manage customer engagement independently.",
  //     "ช่วยผู้ดูแลเข้าใจความคิดเห็นและจัดการการมีส่วนร่วมของลูกค้าได้เอง",
  //   ),
  //   tags: [
  //     text("Surveys", "แบบสำรวจ"),
  //     text("Rewards", "รางวัล"),
  //     text("Data visualization", "การแสดงผลข้อมูล"),
  //   ],
  // },
];
