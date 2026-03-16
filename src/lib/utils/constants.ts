export interface NavItem {
  href: string;
  label: string;
  icon: string;
  children?: { href: string; label: string; icon: string }[];
}

export const EMPLOYEE_NAV_ITEMS: NavItem[] = [
  { href: "/home", label: "หน้าหลัก", icon: "home" },
  { href: "/knowledge", label: "คลังความรู้", icon: "library_books" },
  {
    href: "/tracks",
    label: "การฝึกอบรมของฉัน",
    icon: "route",
    children: [
      { href: "/tracks", label: "หลักสูตร", icon: "route" },
      { href: "/meetings", label: "การประชุม", icon: "groups" },
      { href: "/timeline", label: "ไทม์ไลน์", icon: "timeline" },
    ],
  },
  { href: "/modules", label: "บทเรียน", icon: "play_circle" },
];

export const MANAGER_NAV_ITEMS: NavItem[] = [
  { href: "/home", label: "หน้าหลัก", icon: "home" },
  { href: "/manager", label: "แดชบอร์ด", icon: "dashboard" },
  { href: "/manager/assignments", label: "มอบหมายงาน", icon: "assignment" },
  { href: "/manager/templates", label: "เทมเพลตออนบอร์ด", icon: "assignment_ind" },
  {
    href: "/manager/modules",
    label: "บทเรียน",
    icon: "book_open",
    children: [
      { href: "/manager/modules", label: "บทเรียนของฉัน", icon: "list" },
      { href: "/manager/modules/create", label: "สร้างบทเรียนใหม่", icon: "add_circle" },
      { href: "/manager/quiz-results", label: "ผลแบบทดสอบ", icon: "checklist" },
    ],
  },
  { href: "/manager/reports", label: "รายงาน", icon: "analytics" },
  { href: "/knowledge", label: "คลังความรู้", icon: "library_books" },
];

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { href: "/home", label: "หน้าหลัก", icon: "home" },
  { href: "/admin", label: "แดชบอร์ด", icon: "dashboard" },
  { href: "/admin/content", label: "จัดการเนื้อหา", icon: "library_books" },
  { href: "/admin/templates", label: "เทมเพลตออนบอร์ด", icon: "assignment_ind" },
  { href: "/admin/knowledge", label: "อนุมัติบทความ", icon: "fact_check" },
  { href: "/knowledge", label: "คลังความรู้", icon: "auto_stories" },
];
